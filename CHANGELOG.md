# Changelog

## v0.5.0 — 2026-12-28

### Added

- Oldest-first sort: the feed sort menu now offers Newest first, Oldest first and Most liked.
- Edit posts: use the pencil button on a post to edit it inline (280-character limit with live count, Save/Cancel), and edited posts show an "(edited)" marker. Edits are kept in `localStorage` with the rest of the feed.

### Notes

- Storage is still per-browser only; posts, bookmarks and edits are not yet shared between users or devices.

## v0.4.0 — 2026-12-20

### Added

- Bookmarks: save any post with the bookmark button and use the "Saved only" toggle to see just your saved posts. Bookmarks are kept in `localStorage` with the rest of the feed, and older saved posts without a bookmark flag still load fine.
- Composer shortcuts: press Ctrl+Enter (or Cmd+Enter) to post, clear the draft with one tap, and see a red warning with the remaining count when you are within 20 characters of the 280-character limit.

### Notes

- Storage is still per-browser only; posts and bookmarks are not yet shared between users or devices.

## v0.3.0 — 2026-12-11

### Added

- Persistent feed: posts and likes are saved to `localStorage` and restored on reload (with a brief loading state, and corrupt/unavailable storage handled gracefully), instead of resetting on every refresh.
- Feed search and sort: search by post text or author, sort by newest first or most liked, with a "Showing X of Y posts" count and a no-results state with a clear-search button.

### Notes

- Storage is per-browser only; posts are not yet shared between users or devices. A database + API remains the planned next step.

## v0.2.0 — 2026-12-02

### Added

- Post feed on the home page: signed-in users can compose posts (280-character limit with live count), like/unlike posts, and delete their own posts; signed-out visitors see a sign-in prompt and an empty state is shown when there are no posts yet.
- Dark / light mode: `ThemeProvider` and `ThemeToggle` (`src/components/theme-provider.tsx`) built on `next-themes`, following the system preference by default.
- Sticky header with the Socially brand, theme toggle and Clerk sign-in / user menu; layout metadata updated to "Socially".

### Notes

- Posts are kept in client-side state for now and reset on page reload; persistence is a planned next step.
