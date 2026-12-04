# GitHub Random Repository Finder

A small Next.js app that picks a random GitHub repository based on a programming
language and a minimum star count.

## Features

- Filter repositories by programming language
- Filter by minimum stars (`10+`, `100+`, `1,000+`, `10,000+`)
- Pick from a valid random results page, including for narrow filters
- Show a clear error when the GitHub API cannot be reached

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## GitHub token

A token is optional for local development, but strongly recommended. Without a
token, GitHub limits the Search API to 10 requests per minute per IP address.

1. Create a token at [github.com/settings/tokens](https://github.com/settings/tokens).
   No scopes are required for searching public repositories.
2. Create `.env.local`:

```bash
GITHUB_TOKEN=ghp_your_token_here
```

3. Restart the dev server.

You can use `.env.example` as a template. The API route only sends the
`Authorization` header when `GITHUB_TOKEN` is set, so the app also works without
a token (subject to the lower rate limit).

## Deployment

When deploying to Vercel, add `GITHUB_TOKEN` under **Project Settings →
Environment Variables** and redeploy. If the token is missing or invalid, the
API returns a `401 Bad credentials` error and the UI displays the failure.

## Scripts

```bash
npm run dev    # start the development server
npm run build  # create a production build
npm run start  # start the production server
npm run lint   # run ESLint
```
