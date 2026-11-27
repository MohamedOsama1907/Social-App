import {
  Check,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  UserPlus,
  X,
} from "lucide-react";
import { UserContext } from "../Context/use.context";
import { useContext, useState } from "react";
import axios from "axios";
import { followUser, isUserFollowing } from "../UserServices/UserServices";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function FollowingSuggestions() {
  const [currentPage, setCurrentPage] = useState(1);
  const { token, userInfo } = useContext(UserContext);
  const queryClient = useQueryClient();

  function handleNextPage() {
    setCurrentPage((page) => page + 1);
  }
  function handlePreviousPage() {
    if (currentPage > 1) {
      setCurrentPage((page) => page - 1);
    }
  }
  const {
    data: suggestionData,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["getFollowingSuggestions", currentPage, token],
    enabled: Boolean(token),
    refetchOnMount: false,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const config = {
        url: `https://route-posts.routemisr.com/users/suggestions?page=${currentPage}&limit=5`,
        headers: { Authorization: `Bearer ${token}` },
        method: "GET",
      };
      const { data } = await axios.request(config);
      if (!data.success) {
        throw new Error(data.message || "Could not load suggestions");
      }
      return data.data.suggestions ?? [];
    },
  });

  const followSuggestionMutation = useMutation({
    mutationFn: (personId) => followUser(token, personId),
    onSuccess: (data, personId) => {
      if (!data.success) return;
      const isFollowing = Boolean(data.data.following ?? data.data.isFollowing);
      queryClient.setQueryData(
        ["getFollowingSuggestions", currentPage, token],
        (previous) => previous?.map((person) =>
          String(person._id ?? person.id) === String(personId)
            ? { ...person, isFollowing }
            : person,
        ),
      );
    },
  });
  function handleFollowUser(person) {
    followSuggestionMutation.mutate(person._id ?? person.id);
  }
  function handleDismissSuggestion(personId) {
    const suggestions = suggestionData ?? [];
    queryClient.setQueryData(
      ["getFollowingSuggestions", currentPage, token],
      (previous) => previous?.filter(
        (person) => String(person._id ?? person.id) !== String(personId),
      ),
    );
    if (suggestions.length <= 1) {
      handleNextPage();
    }
  }
  return (
    <section
      aria-labelledby="following-suggestions-title"
      className="w-full overflow-hidden rounded-2xl border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#121212] shadow-[0_8px_24px_rgba(22,22,26,0.06)] dark:shadow-none transition-colors duration-150">
      <header className="border-b border-[#eeeeec] dark:border-[#262626] px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center gap-2">
          <span
            className="h-4 w-1 rounded-full bg-[#16161a] dark:bg-[#3b82f6] dark:bg-[#3b82f6]"
            aria-hidden="true"
          />
          <h2
            id="following-suggestions-title"
            className="text-[15px] font-semibold text-[#16161a] dark:text-[#f5f5f5] sm:text-base">
            People you may know
          </h2>
        </div>
        <p className="mt-1.5 pl-3 text-xs leading-5 text-[#707078] dark:text-[#a1a1aa] sm:text-[13px]">
          Find familiar faces from your community.
        </p>
      </header>

      <ul className="divide-y divide-[#eeeeec] dark:divide-[#262626] px-4 sm:px-5">
        {isPending ? (
          <li className="flex items-center justify-center gap-2 px-2 py-4">
            <LoaderCircle className="animate-spin" />
            <p>loading suggestions ...</p>
          </li>
        ) : isError ? (
          <li className="flex flex-col items-center gap-2 px-2 py-4 text-center">
            <p className="text-sm text-[#c0393f] dark:text-[#f87171]">{error.message}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="cursor-pointer text-xs font-semibold text-[#16161a] dark:text-[#3b82f6] underline underline-offset-2">
              Try again
            </button>
          </li>
        ) : suggestionData?.length ? (
          suggestionData.map((person) => {
            const personId = person._id ?? person.id;
            const isFollowing = Boolean(
              person.isFollowing ?? isUserFollowing(userInfo, personId),
            );

            return (
              <li
                key={person._id}
                className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 py-3 sm:gap-3.5 sm:py-3.5">
                <Link
                  to={
                    person._id === (userInfo?._id ?? userInfo?.id)
                      ? "/my-profile"
                      : `/profile/${person._id}`
                  }
                  aria-label={`View ${person.name}'s profile`}
                  className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16161a]/30 focus-visible:ring-offset-2">
                  <img loading="lazy"
                    src={
                      person.photo ||
                      "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                    }
                    alt=""
                    className="size-10 rounded-full border border-[#16161a]/8 dark:border-white/10 bg-[#f2f2f1] dark:bg-[#18181b] object-cover sm:size-11"
                  />
                </Link>

                <div className="min-w-0">
                  <Link
                    to={
                      person._id === (userInfo?._id ?? userInfo?.id)
                        ? "/my-profile"
                        : `/profile/${person._id}`
                    }
                    className="block min-w-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16161a]/30">
                    <p className="truncate text-[13px] font-semibold text-[#16161a] dark:text-[#f5f5f5] transition-colors hover:text-[#4b4b52] dark:hover:text-[#a1a1aa] sm:text-sm">
                      {person.name}
                    </p>
                    <p className="truncate text-xs text-[#707078] dark:text-[#a1a1aa] transition-colors hover:text-[#16161a] dark:hover:text-[#f5f5f5]">
                      @{person.username}
                    </p>
                  </Link>
                  <p className="mt-1 truncate text-[10px] text-[#929298] dark:text-[#71717a] sm:text-[11px]">
                    {person.mutualFollowersCount > 0
                      ? `${person.mutualFollowersCount} mutual followers`
                      : `${person.followersCount ?? 0} followers`}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => handleFollowUser(person)}
                    type="button"
                    disabled={followSuggestionMutation.isPending && String(followSuggestionMutation.variables) === String(personId)}
                    aria-label={`Follow ${person.name}`}
                    aria-pressed={isFollowing}
                    className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16161a]/30 focus-visible:ring-offset-2 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs ${
                      isFollowing
                        ? "border-[#e8e8e6] dark:border-[#262626] bg-[#f7f7f6] dark:bg-[#1e1e24] text-[#29292d] dark:text-[#f5f5f5] hover:border-[#c0393f]/20 hover:bg-[#fbecec] dark:hover:bg-[#281416] hover:text-[#c0393f] dark:hover:text-[#f87171]"
                        : "border-[#16161a] dark:border-[#f5f5f5] bg-[#16161a] dark:bg-[#f5f5f5] text-white dark:text-[#0a0a0a] hover:bg-[#303036] dark:hover:bg-[#e4e4e7]"
                    }`}>
                    {isFollowing ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : (
                      <UserPlus className="size-3.5" aria-hidden="true" />
                    )}
                    <span>{isFollowing ? "Following" : "Follow"}</span>
                  </button>
                  <button
                    onClick={() => handleDismissSuggestion(personId)}
                    type="button"
                    aria-label={`Dismiss ${person.name} suggestion`}
                    className="cursor-pointer flex size-8 items-center justify-center rounded-lg text-[#929298] dark:text-[#71717a] transition-colors hover:bg-[#f2f2f1] dark:hover:bg-[#1e1e24] hover:text-[#16161a] dark:hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16161a]/20 sm:size-9">
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })
        ) : (
          <li className="px-2 py-4 text-center text-sm text-[#707078]">
            No suggestions available.
          </li>
        )}
      </ul>

      <footer className="flex flex-col gap-3 border-t border-[#eeeeec] dark:border-[#262626] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <nav
          aria-label="Suggestion pages"
          className="flex items-center justify-center gap-2 sm:justify-end">
          <button
            onClick={() => {
              handlePreviousPage();
            }}
            type="button"
            aria-label="Previous page"
            disabled={currentPage === 1}
            className="cursor-pointer inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#18181b] px-2.5 text-[11px] font-medium text-[#16161a] dark:text-[#f5f5f5] hover:bg-[#f7f7f6] dark:hover:bg-[#222226] disabled:cursor-not-allowed disabled:opacity-50 sm:h-9 sm:px-3 sm:text-xs">
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>
          <span
            aria-current="page"
            className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#16161a] dark:bg-[#262626] px-2 text-xs font-semibold text-white dark:text-[#f5f5f5] sm:h-9 sm:min-w-9">
            {currentPage}
          </span>
          <button
            onClick={handleNextPage}
            type="button"
            aria-label="Next page"
            className="cursor-pointer inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#18181b] px-2.5 text-[11px] font-medium text-[#16161a] dark:text-[#f5f5f5] transition-colors hover:bg-[#f7f7f6] dark:hover:bg-[#222226] sm:h-9 sm:px-3 sm:text-xs">
            <span>Next</span>
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        </nav>
        <p className="text-center text-[11px] text-[#929298] dark:text-[#71717a] sm:text-left sm:text-xs">
          Page {""}
          <span className="font-medium text-[#707078] dark:text-[#a1a1aa]">{currentPage}</span>
        </p>
      </footer>
    </section>
  );
}
