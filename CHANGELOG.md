# Changelog

## v0.2.0 — 2026-12-02

### Added

- Post feed on the home page: signed-in users can compose posts (280-character limit with live count), like/unlike posts, and delete their own posts; signed-out visitors see a sign-in prompt and an empty state is shown when there are no posts yet.
- Dark / light mode: `ThemeProvider` and `ThemeToggle` (`src/components/theme-provider.tsx`) built on `next-themes`, following the system preference by default.
- Sticky header with the Socially brand, theme toggle and Clerk sign-in / user menu; layout metadata updated to "Socially".

### Notes

- Posts are kept in client-side state for now and reset on page reload; persistence is a planned next step.
