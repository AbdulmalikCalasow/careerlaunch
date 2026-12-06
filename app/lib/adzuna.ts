export const JOBS_PER_PAGE = 10;
const MAX_PAGES = 50;

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  created: string;
  salaryMin: number | null;
  salaryMax: number | null;
};

type SearchOptions = {
  what?: string;
  where?: string;
  page?: number;
};

type SearchResult = {
  jobs: Job[];
  total: number;
  totalPages: number;
  page: number;
  error?: string;
};

// Build a clean "Place, State" label from Adzuna's area list.
// Example area: ["US", "Virginia", "Arlington County"].
function formatLocation(location: Record<string, any> | undefined): string {
  const area: string[] = Array.isArray(location?.area) ? location.area : [];

  // Drop the country (first item) and keep the rest.
  const parts = area.slice(1);

  // No area data: fall back to Adzuna's own label.
  if (parts.length === 0) return location?.display_name ?? "";

  // One item means only a state.
  if (parts.length === 1) return parts[0];

  // Most specific place first, then the state.
  return `${parts[parts.length - 1]}, ${parts[0]}`;
}

// Search Adzuna for US jobs. Runs on the server only.
export async function searchJobs({
  what = "",
  where = "",
  page = 1,
}: SearchOptions = {}): Promise<SearchResult> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  const currentPage = Math.min(Math.max(1, Math.floor(page) || 1), MAX_PAGES);
  const empty = { jobs: [], total: 0, totalPages: 1, page: currentPage };

  if (!appId || !appKey) {
    return { ...empty, error: "Job search is not configured." };
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: String(JOBS_PER_PAGE),
  });
  if (what.trim()) params.set("what", what.trim().slice(0, 100));
  if (where.trim()) params.set("where", where.trim().slice(0, 100));

  try {
    const response = await fetch(
      `https://api.adzuna.com/v1/api/jobs/us/search/${currentPage}?${params.toString()}`,
      { next: { revalidate: 300 } }
    );

    if (!response.ok) {
      return { ...empty, error: "Job search is unavailable. Try again soon." };
    }

    const data = await response.json();
    const total: number = data.count ?? 0;
    const totalPages = Math.min(
      MAX_PAGES,
      Math.max(1, Math.ceil(total / JOBS_PER_PAGE))
    );

    const jobs: Job[] = (data.results ?? []).map(
      (job: Record<string, any>) => ({
        id: String(job.id),
        title: job.title ?? "Untitled",
        company: job.company?.display_name ?? "Unknown company",
        location: formatLocation(job.location),
        description: job.description ?? "",
        url: job.redirect_url ?? "",
        created: job.created ?? "",
        salaryMin: job.salary_min ?? null,
        salaryMax: job.salary_max ?? null,
      })
    );

    return { jobs, total, totalPages, page: currentPage };
  } catch {
    return { ...empty, error: "Job search is unavailable. Try again soon." };
  }
}