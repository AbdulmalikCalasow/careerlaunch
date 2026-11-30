import { NextResponse } from "next/server";
import { getUserId } from "../../lib/session";

// Temporary route: confirms the Adzuna keys work. Delete after testing.
export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) {
    return NextResponse.json(
      { error: "Missing ADZUNA_APP_ID or ADZUNA_APP_KEY" },
      { status: 500 }
    );
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: "5",
    what: "web developer",
    where: "Seattle",
  });

  const response = await fetch(
    `https://api.adzuna.com/v1/api/jobs/us/search/1?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    return NextResponse.json(
      { error: "Adzuna request failed", status: response.status },
      { status: 502 }
    );
  }

  const data = await response.json();

  return NextResponse.json({
    count: data.count,
    results: (data.results ?? []).map((job: any) => ({
      id: job.id,
      title: job.title,
      company: job.company?.display_name,
      location: job.location?.display_name,
      url: job.redirect_url,
    })),
  });
}