import { X, Heart, UserRound, LoaderCircle, ChevronRight } from "lucide-react";
import { UserContext } from "../Context/use.context";
import { useContext } from "react";
import { Link } from "react-router";
import axios from "axios";
import { useInfiniteQuery } from "@tanstack/react-query";

const LIKES_LIMIT = 7;

export default function PostLikesModal({ post, setIsLikeModalOpen }) {
  const { token, userInfo } = useContext(UserContext);
  const {
    data,
    isPending,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["getPostLikes", post._id ?? post.id, token],
    enabled: Boolean(token && (post._id ?? post.id)),
    initialPageParam: 1,
    refetchOnMount: false,
    queryFn: async ({ pageParam }) => {
      const config = {
        url: `https://route-posts.routemisr.com/posts/${post._id ?? post.id}/likes?page=${pageParam}&limit=${LIKES_LIMIT}`,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "GET",
      };
      const { data } = await axios.request(config);
      if (!data.success) throw new Error(data.message || "Could not load likes");
      return data.data.likes ?? [];
    },
    getNextPageParam: (lastPage, pages) => {
      const loadedLikes = pages.reduce((total, page) => total + page.length, 0);
      const likesCount = Number(post.likesCount);
      if (post.likesCount != null && Number.isFinite(likesCount)) {
        return loadedLikes < likesCount ? pages.length + 1 : undefined;
      }
      return lastPage.length === LIKES_LIMIT ? pages.length + 1 : undefined;
    },
  });
  const postLikes = data?.pages.flat() ?? [];

  function onClose(event) {
    if (event.target === event.currentTarget) {
      setIsLikeModalOpen(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16161a]/40 dark:bg-black/60 px-3 py-4 sm:px-4 sm:py-6 backdrop-blur-xs"
      onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-likes-title"
        className="flex max-h-[min(92dvh,720px)] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#121212] shadow-[0_8px_24px_rgba(22,22,26,0.06),0_24px_64px_-16px_rgba(22,22,26,0.18)] dark:shadow-none">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-[#eeeeec] dark:border-[#262626] bg-gradient-to-b from-white to-[#fcfcfb] dark:from-[#121212] dark:to-[#161618] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f5f1f2] dark:bg-[#22181c] text-[#16161a] dark:text-[#f5f5f5]">
              <Heart size={18} />
            </span>

            <div className="min-w-0">
              <h2
                id="post-likes-title"
                className="text-base font-semibold tracking-tight text-[#16161a] dark:text-[#f5f5f5] sm:text-lg">
                Likes
              </h2>

              <p className="mt-0.5 text-xs text-[#707078] dark:text-[#a1a1aa] sm:text-[13px]">
                People who liked this post
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsLikeModalOpen(false)}
            aria-label="Close likes"
            className="mr-0.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-[#929298] dark:text-[#71717a] dark:text-[#71717a] transition-colors duration-200 hover:bg-[#f2f2f1] dark:hover:bg-[#1e1e24] hover:text-[#16161a] dark:hover:text-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16161a]">
            <X className="size-[18px]" />
          </button>
        </header>

        {/* Users */}
        <div className="max-h-[min(60dvh,480px)] min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2 sm:px-4 sm:py-3">
          {isPending ? (
            <div
              className="flex min-h-44 flex-col items-center justify-center gap-4 px-4"
              role="status"
              aria-label="Loading likes">
              <LoaderCircle className="size-5 animate-spin text-[#707078]" />
              <div className="w-full max-w-sm space-y-3">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="flex items-center gap-3 py-1">
                    <span className="size-11 shrink-0 animate-pulse rounded-full bg-[#f0f0ef]" />
                    <span className="flex-1 space-y-2">
                      <span className="block h-3 w-2/5 animate-pulse rounded-full bg-[#f0f0ef]" />
                      <span className="block h-2.5 w-1/4 animate-pulse rounded-full bg-[#f5f5f4]" />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : isError ? (
            <p className="flex min-h-44 items-center justify-center px-6 text-center text-sm text-[#c0393f]" role="alert">
              Could not load likes. Please close and reopen this list to try again.
            </p>
          ) : postLikes.length === 0 ? (
            <div className="flex min-h-52 flex-col items-center justify-center px-6 py-8 text-center">
              <span className="mb-3 grid size-12 place-items-center rounded-full bg-[#f5f1f2] text-[#707078]">
                <Heart className="size-5" />
              </span>
              <p className="text-sm font-semibold text-[#16161a] dark:text-[#f5f5f5]">
                No likes yet
              </p>
              <p className="mt-1 max-w-56 text-xs leading-5 text-[#929298] dark:text-[#71717a]">
                When people like this post, they&apos;ll appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {postLikes.map((user) => (
                <Link
                  key={user._id}
                  to={
                    (user._id ?? user.id) === (userInfo?._id ?? userInfo?.id)
                      ? "/my-profile"
                      : `/profile/${user._id ?? user.id}`
                  }
                  className="group flex items-center gap-3 rounded-xl px-2.5 py-3 transition-colors duration-200 hover:bg-[#f8f8f7] dark:hover:bg-[#18181b] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#16161a] sm:px-3">
                  {user.photo ? (
                    <img loading="lazy"
                      src={user.photo}
                      alt={user.name}
                      className="size-11 shrink-0 rounded-full border border-[#eeeeec] dark:border-[#262626] bg-[#f2f2f1] dark:bg-[#18181b] object-cover ring-2 ring-transparent transition group-hover:ring-[#eeeeec]"
                    />
                  ) : (
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[#eeeeec] dark:border-[#262626] bg-[#f5f5f4] dark:bg-[#18181b] text-[#777780] dark:text-[#a1a1aa]">
                      <UserRound size={19} />
                    </span>
                  )}

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[#16161a] dark:text-[#f5f5f5] transition-colors group-hover:text-[#4d4d55]">
                      {user.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-[#929298] dark:text-[#71717a]">
                      @{user.username}
                    </span>
                  </span>

                  <ChevronRight className="size-4 shrink-0 text-[#c4c4c2] dark:text-[#52525b] transition duration-200 group-hover:translate-x-0.5 group-hover:text-[#707078] dark:group-hover:text-[#a1a1aa]" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {hasNextPage && (
          <footer className="border-t border-[#eeeeec] dark:border-[#262626] bg-[#fcfcfb] dark:bg-[#161618] px-4 py-3 text-center sm:px-6">
            <button
              type="button"
              disabled={isFetchingNextPage}
              onClick={() => fetchNextPage()}
              className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold text-[#424249] dark:text-[#f5f5f5] transition-colors hover:bg-[#f2f2f1] dark:hover:bg-[#222226] disabled:cursor-wait disabled:opacity-60">
              {isFetchingNextPage && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {isFetchingNextPage ? "Loading…" : "Show more"}
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
