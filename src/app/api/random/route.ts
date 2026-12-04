// app/api/random/route.ts
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const language = url.searchParams.get("language") || "";
    const stars = url.searchParams.get("stars") || "0";
    const maxStars = url.searchParams.get("maxStars") || "";
    const perPage = 30;

    const parsedMinStars = Number.parseInt(stars, 10);
    const minStars =
      Number.isFinite(parsedMinStars) && parsedMinStars > 0 ? parsedMinStars : 0;
    const parsedMaxStars = Number.parseInt(maxStars, 10);
    const hasMaxStars =
      Number.isFinite(parsedMaxStars) && parsedMaxStars > 0;

    // GitHub expects a range qualifier for a max star value. Two separate
    // "stars:" qualifiers do not work the way you would expect.
    const starQualifier = hasMaxStars
      ? `stars:${minStars}..${parsedMaxStars}`
      : `stars:>=${minStars}`;

    // build query qualifiers
    const qualifiers = [
      language ? `language:${language}` : "",
      starQualifier
    ].filter(Boolean).join(" ");

    // naive random page (improve per strategy B)
    const page = Math.floor(Math.random() * 10) + 1;

    const searchUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(qualifiers)}&per_page=${perPage}&page=${page}`;

    const res = await fetch(searchUrl, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `GitHub API error: ${res.status}`, details: text }, { status: res.status });
    }

    const data = await res.json();
    const items = data.items ?? [];
    if (items.length === 0) return NextResponse.json({ error: "No results" }, { status: 404 });

    const chosen = items[Math.floor(Math.random() * items.length)];
    return NextResponse.json({ repo: chosen });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
