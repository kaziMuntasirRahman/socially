"use client";

import { useEffect, useState } from "react";
import { SignedIn, SignedOut, SignInButton, useUser } from "@clerk/nextjs";
import { Heart, Trash2 } from "lucide-react";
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
};

export default function Home() {
  const { user } = useUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState("");
  const [loaded, setLoaded] = useState(false);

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

  function deletePost(id: number) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }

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
            className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {draft.length}/{MAX_LENGTH}
            </span>
            <Button size="sm" disabled={!draft.trim()} onClick={handlePost}>
              Post
            </Button>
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
        <ul className="space-y-4">
          {posts.map((post) => (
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
              <p className="mt-2 whitespace-pre-wrap text-sm">{post.content}</p>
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
    </div>
  );
}
