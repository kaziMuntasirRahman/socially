"use client";

import { useEffect, useState } from "react";
import { SignedIn, SignedOut, SignInButton, useUser } from "@clerk/nextjs";
import { Bookmark, Heart, Pencil, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_LENGTH = 280;
const STORAGE_KEY = "socially-posts";

type Post = {
  id: number;
  author: string;
  content: string;
  createdAt: Date;
  likes: number;
  liked: boolean;
  bookmarked?: boolean;
  editedAt?: string;
};

export default function Home() {
  const { user } = useUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "liked">("newest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");

  // Restore posts saved in this browser, so the feed survives a reload.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<
          Omit<Post, "createdAt"> & { createdAt: string }
        >;
        if (Array.isArray(parsed)) {
          setPosts(
            parsed
              .filter(
                (post) =>
                  post &&
                  typeof post.id === "number" &&
                  typeof post.author === "string" &&
                  typeof post.content === "string"
              )
              .map((post) => ({
                ...post,
                likes: typeof post.likes === "number" ? post.likes : 0,
                liked: Boolean(post.liked),
                bookmarked: Boolean(post.bookmarked),
                createdAt: new Date(post.createdAt),
              }))
          );
        }
      }
    } catch {
      // Ignore corrupt saved data and start with an empty feed.
    }
    setLoaded(true);
  }, []);

  // Save posts after the initial load, so we never overwrite them with [].
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Storage may be unavailable (e.g. private mode); the feed still works.
    }
  }, [posts, loaded]);

  const author = user?.fullName ?? user?.username ?? "You";

  function handlePost() {
    const content = draft.trim();
    if (!content) return;
    setPosts((prev) => [
      {
        id: Date.now(),
        author,
        content,
        createdAt: new Date(),
        likes: 0,
        liked: false,
        bookmarked: false,
      },
      ...prev,
    ]);
    setDraft("");
  }

  function toggleLike(id: number) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
          : post
      )
    );
  }

  function toggleBookmark(id: number) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, bookmarked: !post.bookmarked } : post
      )
    );
  }

  function deletePost(id: number) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function startEdit(post: Post) {
    setEditingId(post.id);
    setEditDraft(post.content);
  }

  function saveEdit(id: number) {
    const content = editDraft.trim();
    if (!content) return;
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? { ...post, content, editedAt: new Date().toISOString() }
          : post
      )
    );
    setEditingId(null);
  }

  const visiblePosts = posts
    .filter((post) => {
      const term = query.trim().toLowerCase();
      return (
        (!savedOnly || post.bookmarked) &&
        (!term ||
        post.content.toLowerCase().includes(term) ||
        post.author.toLowerCase().includes(term))
      );
    })
    .sort((a, b) => {
      if (sortBy === "liked")
        return b.likes - a.likes || b.createdAt.getTime() - a.createdAt.getTime();
      if (sortBy === "oldest")
        return a.createdAt.getTime() - b.createdAt.getTime();
      return b.createdAt.getTime() - a.createdAt.getTime();
    });

  return (
    <div className="space-y-6">
      <SignedOut>
        <div className="rounded-lg border p-6 text-center">
          <h1 className="text-xl font-semibold">Welcome to Socially</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to share posts and like what your friends are saying.
          </p>
          <SignInButton mode="modal">
            <Button className="mt-4">Sign In</Button>
          </SignInButton>
        </div>
      </SignedOut>

      <SignedIn>
        <div className="rounded-lg border p-4">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, MAX_LENGTH))}
            placeholder="What&apos;s happening?"
            rows={3}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") handlePost();
            }}
            className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <div className="mt-2 flex items-center justify-between">
            <span
              className={
                MAX_LENGTH - draft.length <= 20
                  ? "text-xs font-medium text-red-500"
                  : "text-xs text-muted-foreground"
              }
            >
              {draft.length}/{MAX_LENGTH}
              {MAX_LENGTH - draft.length <= 20 &&
                ` (${MAX_LENGTH - draft.length} left)`}
            </span>
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-muted-foreground sm:inline">
                Ctrl+Enter to post
              </span>
              {draft && (
                <Button variant="ghost" size="sm" onClick={() => setDraft("")}>
                  Clear
                </Button>
              )}
              <Button size="sm" disabled={!draft.trim()} onClick={handlePost}>
                Post
              </Button>
            </div>
          </div>
        </div>
      </SignedIn>

      {!loaded ? (
        <div className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
          Loading your feed&hellip;
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
          No posts yet &mdash; be the first to share something!
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex min-w-48 flex-1 items-center gap-2 rounded-md border px-3 py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search posts or authors"
                aria-label="Search posts or authors"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "newest" | "oldest" | "liked")}
              aria-label="Sort posts"
              className="rounded-md border bg-transparent px-2 py-2 text-sm"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="liked">Most liked</option>
            </select>
            <Button
              variant={savedOnly ? "default" : "outline"}
              size="sm"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly((value) => !value)}
            >
              <Bookmark className={savedOnly ? "fill-current" : ""} />
              Saved only
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Showing {visiblePosts.length} of {posts.length}{" "}
            {posts.length === 1 ? "post" : "posts"}
          </p>
          {visiblePosts.length === 0 ? (
            <div className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
              <p>{savedOnly && !query.trim() ? "No saved posts yet — tap the bookmark on a post to save it." : <>No posts match &ldquo;{query.trim()}&rdquo;.</>}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => { setQuery(""); setSavedOnly(false); }}>
                Clear filters
              </Button>
            </div>
          ) : (
        <ul className="space-y-4">
          {visiblePosts.map((post) => (
            <li key={post.id} className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{post.author}</span>
                <span className="text-xs text-muted-foreground">
                  {post.createdAt.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              {editingId === post.id ? (
                <div className="mt-2">
                  <textarea
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value.slice(0, MAX_LENGTH))}
                    rows={3}
                    aria-label="Edit post"
                    className="w-full resize-none rounded-md border bg-transparent p-2 text-sm outline-none"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {editDraft.length}/{MAX_LENGTH}
                    </span>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                      <Button size="sm" disabled={!editDraft.trim()} onClick={() => saveEdit(post.id)}>
                        Save
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-2 whitespace-pre-wrap text-sm">
                  {post.content}
                  {post.editedAt && (
                    <span className="ml-2 text-xs text-muted-foreground">(edited)</span>
                  )}
                </p>
              )}
              <div className="mt-3 flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={post.liked ? "Unlike post" : "Like post"}
                  onClick={() => toggleLike(post.id)}
                >
                  <Heart className={post.liked ? "fill-red-500 text-red-500" : ""} />
                  {post.likes > 0 && <span>{post.likes}</span>}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={post.bookmarked ? "Remove bookmark" : "Bookmark post"}
                  aria-pressed={Boolean(post.bookmarked)}
                  onClick={() => toggleBookmark(post.id)}
                >
                  <Bookmark className={post.bookmarked ? "fill-current" : ""} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Edit post"
                  onClick={() => startEdit(post)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Delete post"
                  onClick={() => deletePost(post.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
          )}
        </>
      )}
    </div>
  );
}
