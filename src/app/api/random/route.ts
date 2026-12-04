// app/api/random/route.ts
import { NextResponse } from "next/server";

const GITHUB_API_URL = "https://api.github.com/search/repositories";
const PER_PAGE = 100;
const MAX_PAGES = 10; // GitHub search exposes at most 1,000 results

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "github-random-repo",
  };

  // Only send Authorization when a token is configured. Sending
  // "Bearer undefined" makes GitHub reject the request with 401.
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

async function searchRepositories(qualifiers: string, page: number) {
  const searchUrl = `${GITHUB_API_URL}?q=${encodeURIComponent(qualifiers)}&per_page=${PER_PAGE}&page=${page}`;

  return fetch(searchUrl, { headers: githubHeaders(), cache: "no-store" });
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const language = url.searchParams.get("language")?.trim() || "";
    const parsedStars = Number.parseInt(url.searchParams.get("stars") ?? "0", 10);
    const stars = Number.isFinite(parsedStars) && parsedStars > 0 ? parsedStars : 0;

    // build query qualifiers
    const qualifiers = [
      language ? `language:${language}` : "",
      `stars:>=${stars}`,
    ]
      .filter(Boolean)
      .join(" ");

    // Fetch the first page so we know how many results exist, then choose a
    // random page that actually contains results.
    const firstRes = await searchRepositories(qualifiers, 1);

    if (!firstRes.ok) {
      const details = await firstRes.text();
      return NextResponse.json(
        { error: `GitHub API error: ${firstRes.status}`, details },
        { status: firstRes.status }
      );
    }

    const firstPage = await firstRes.json();
    const totalCount = firstPage.total_count ?? 0;

    if (totalCount === 0) {
      return NextResponse.json({ error: "No results" }, { status: 404 });
    }

    const totalPages = Math.min(MAX_PAGES, Math.ceil(totalCount / PER_PAGE));
    const page = totalPages > 1 ? Math.floor(Math.random() * totalPages) + 1 : 1;

    let items = firstPage.items ?? [];

    if (page !== 1) {
      const pageRes = await searchRepositories(qualifiers, page);

      if (!pageRes.ok) {
        const details = await pageRes.text();
        return NextResponse.json(
          { error: `GitHub API error: ${pageRes.status}`, details },
          { status: pageRes.status }
        );
      }

      const pageData = await pageRes.json();
      items = pageData.items ?? [];
    }

    // Defensive fallback in case GitHub returns an empty page unexpectedly.
    if (items.length === 0) items = firstPage.items ?? [];
    if (items.length === 0) {
      return NextResponse.json({ error: "No results" }, { status: 404 });
    }

    const chosen = items[Math.floor(Math.random() * items.length)];
    return NextResponse.json({ repo: chosen });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
