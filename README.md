# Socially

A simple social app built with [Next.js](https://nextjs.org) (App Router), [Clerk](https://clerk.com) authentication, Tailwind CSS and shadcn/ui components.

## Features

- **Post feed** — signed-in users can write posts (up to 280 characters, with a live character count), like/unlike posts and delete their own posts. Signed-out visitors see a sign-in prompt, and an empty state is shown until the first post is shared.
- **Persistent feed** — posts (with likes) are saved in the browser's `localStorage`, so the feed survives a page reload on the same device.
- **Search & sort** — search the feed by post text or author, sort by newest first or most liked, with a live result count and a clear-search empty state when nothing matches.
- **Dark / light mode** — a theme toggle in the header switches between light and dark mode, following the system preference by default (powered by `next-themes`).
- **Header** — sticky header with the Socially brand, theme toggle and sign-in / user menu.
- **Authentication** — sign-in and user menu via Clerk.

> Posts are kept in the browser's `localStorage` for now, so they persist across reloads on the same device but are not shared between users or devices. Persisting posts server-side (database + API) is a planned next step.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `src/app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
