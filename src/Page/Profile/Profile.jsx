import { useContext, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserContext } from "../../Components/Context/use.context";
import axios from "axios";
import { Calendar, Camera, UserRound, Bookmark, Users, Check } from "lucide-react";
import PostCard from "../../Components/PostCard/PostCard";
import PostSkeleton from "../../Components/PostSkelleton/PostSkelleton";
import {
  removePostFromList,
  updateBookmarkList,
  updatePostInList,
} from "../../lib/utils";
import imageCover from "../../assets/background.jpeg";
// import { uploadProfilePhoto } from "../../Components/UserServices/UserServices";
import UpdatePhotoModal from "../../Components/UpdatePhotoModal/UpdatePhotoModal";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router";
import {
  followUser,
  getUserProfile,
  isUserFollowing,
} from "../../Components/UserServices/UserServices";
// User Skelleton as a follower
function UserRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 animate-pulse">
      <div className="w-9 h-9 rounded-full bg-[#eeeeec] dark:bg-[#262626] shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-28 rounded bg-[#eeeeec] dark:bg-[#262626]" />
        <div className="h-2.5 w-20 rounded bg-[#f2f2f1] dark:bg-[#1e1e24]" />
      </div>
    </div>
  );
}
// Follower, Following Component
function UserRow({ user, token, setUserInfo, initialIsFollowing }) {
  const { userInfo } = useContext(UserContext);
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isUpdatingFollow, setIsUpdatingFollow] = useState(false);
  const [followError, setFollowError] = useState("");
  const userId = user._id ?? user.id;
  const currentUserId = userInfo?._id ?? userInfo?.id;

  async function handleFollowToggle() {
    if (isUpdatingFollow || !userId) return;

    setIsUpdatingFollow(true);
    setFollowError("");
    try {
      const response = await followUser(token, userId);
      if (!response?.success) {
        throw new Error(response?.message || "Could not update follow status.");
      }

      const nextIsFollowing = Boolean(
        response.data?.following ?? response.data?.isFollowing ?? !isFollowing,
      );
      setIsFollowing(nextIsFollowing);
      if (userInfo) {
        const currentFollowing = Array.isArray(userInfo.following)
          ? userInfo.following
          : [];
        const alreadyFollowing = currentFollowing.some((person) => {
          const followedUserId = person?._id ?? person?.id ?? person;
          return String(followedUserId) === String(userId);
        });
        if (alreadyFollowing !== nextIsFollowing) {
          const nextFollowing = nextIsFollowing
            ? [...currentFollowing, userId]
            : currentFollowing.filter((person) => {
                const followedUserId = person?._id ?? person?.id ?? person;
                return String(followedUserId) !== String(userId);
              });
          const updatedUserInfo = {
            ...userInfo,
            following: nextFollowing,
            followingCount: Math.max(
              0,
              (userInfo.followingCount ?? currentFollowing.length) +
                (nextIsFollowing ? 1 : -1),
            ),
          };
          setUserInfo(updatedUserInfo);
          sessionStorage.setItem("userInfo", JSON.stringify(updatedUserInfo));
        }
      }
    } catch (error) {
      setFollowError(
        error.response?.data?.message ||
          error.message ||
          "Could not update follow status.",
      );
    } finally {
      setIsUpdatingFollow(false);
    }
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Link
        to={userId === currentUserId ? "/my-profile" : `/profile/${userId}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16161a]/30">
        <img
          loading="lazy"
          src={user.photo}
          alt={user.name}
          className="w-9 h-9 rounded-full object-cover border border-[#16161a]/8 bg-[#eeeeec] dark:bg-[#262626] shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold text-[#16161a] dark:text-[#f5f5f5] truncate">
            {user.name}
          </p>
          <p className="text-[12.5px] text-gray-500 dark:text-[#a1a1aa] truncate">
            @{user.username}
          </p>
        </div>
      </Link>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <button
          type="button"
          onClick={handleFollowToggle}
          disabled={isUpdatingFollow}
          aria-label={`${isFollowing ? "Unfollow" : "Follow"} ${user.name}`}
          aria-pressed={isFollowing}
          className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors duration-150 disabled:cursor-wait disabled:opacity-60 ${
            isFollowing
              ? "border-[#e8e8e6] dark:border-[#262626] bg-[#f7f7f6] dark:bg-[#1e1e24] text-[#29292d] dark:text-[#f5f5f5] hover:border-[#c0393f]/20 hover:bg-[#fbecec] dark:hover:bg-[#281416] hover:text-[#c0393f] dark:hover:text-[#f87171]"
              : "border-[#16161a] dark:border-[#f5f5f5] bg-[#16161a] dark:bg-[#f5f5f5] text-white dark:text-[#0a0a0a] hover:bg-[#303036] dark:hover:bg-[#e4e4e7]"
          }`}>
          {isUpdatingFollow ? (
            <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            isFollowing && <Check size={14} aria-hidden="true" />
          )}
          <span>{isFollowing ? "Following" : "Follow"}</span>
        </button>
        {followError && (
          <span role="alert" className="max-w-40 text-right text-[10px] text-[#c0393f]">
            {followError}
          </span>
        )}
      </div>
    </li>
  );
}

async function getRelationshipUsers(token, relationships = []) {
  const users = await Promise.all(
    relationships.map(async (relationship) => {
      if (
        relationship &&
        typeof relationship === "object" &&
        (relationship.name || relationship.username)
      ) {
        return relationship;
      }

      const relationshipId =
        relationship?._id ?? relationship?.id ?? relationship;
      if (!relationshipId) return null;

      const response = await getUserProfile(token, relationshipId);
      return response?.data?.user ?? null;
    }),
  );

  return users.filter(Boolean);
}

export default function Profile() {
  const [uploadModal, setUploadModal] = useState(false);
  const { token, userInfo, userInfoLoading, setUserInfo } =
    useContext(UserContext);
  const queryClient = useQueryClient();
  const userId = userInfo?.id ?? userInfo?._id;
  const {
    bookmarksCount,
    cover,
    createdAt,
    followers,
    followersCount,
    following,
    followingCount,
    gender,
    name,
    photo,
    username,
  } = userInfo || {};
  const { data: myPosts, isLoading: myPostsLoading } = useQuery({
    queryKey: ["getMyPosts", userId, photo],
    queryFn: async () => {
      const { data } = await axios.request({
        url: `https://route-posts.routemisr.com/users/${userId}/posts`,
        headers: { Authorization: `Bearer ${token}` },
        method: "GET",
      });
      return data.data.posts ?? [];
    },
    enabled: Boolean(token && userId),
    refetchOnMount: false,
  });
  const { data: bookMarksPosts, isLoading: bookmarksLoading } = useQuery({
    queryKey: ["getBookmarks", userId],
    queryFn: async () => {
      const { data } = await axios.request({
        url: "https://route-posts.routemisr.com/users/bookmarks",
        headers: { Authorization: `Bearer ${token}` },
        method: "GET",
      });
      return data.data.bookmarks ?? [];
    },
    enabled: Boolean(token && userId),
    refetchOnMount: false,
  });
  const { data: followersUsers = [], isLoading: followersLoading } = useQuery({
    queryKey: ["getProfileFollowers", userId, followers],
    queryFn: () => getRelationshipUsers(token, followers ?? []),
    enabled: Boolean(token && userId),
    refetchOnMount: false,
  });
  const { data: followingUsers = [], isLoading: followingLoading } = useQuery({
    queryKey: ["getProfileFollowing", userId, following],
    queryFn: () => getRelationshipUsers(token, following ?? []),
    enabled: Boolean(token && userId),
    refetchOnMount: false,
  });
  function getMyPosts() {
    return queryClient.invalidateQueries({ queryKey: ["getMyPosts", userId] });
  }
  // i will replace it by tanStack library
  function updatePost(updatedPost, wasBookmarked) {
    queryClient.setQueriesData({ queryKey: ["getMyPosts", userId] }, (posts) =>
      updatePostInList(posts, updatedPost),
    );
    queryClient.setQueryData(["getBookmarks", userId], (posts) =>
      updateBookmarkList(posts, updatedPost),
    );

    if (wasBookmarked !== updatedPost.bookmarked) {
      setUserInfo((currentUser) =>
        currentUser
          ? {
              ...currentUser,
              bookmarksCount: Math.max(
                0,
                (currentUser.bookmarksCount ?? 0) +
                  (updatedPost.bookmarked ? 1 : -1),
              ),
            }
          : currentUser,
      );
    }
  }

  function removePost(deletedPost) {
    queryClient.setQueriesData({ queryKey: ["getMyPosts", userId] }, (posts) =>
      removePostFromList(posts, deletedPost),
    );
    queryClient.setQueryData(["getBookmarks", userId], (posts) =>
      removePostFromList(posts, deletedPost),
    );

    if (deletedPost.bookmarked) {
      setUserInfo((currentUser) =>
        currentUser
          ? {
              ...currentUser,
              bookmarksCount: Math.max(
                0,
                (currentUser.bookmarksCount ?? 0) - 1,
              ),
            }
          : currentUser,
      );
    }
  }
  // upload profile photo function

  const joinDate = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  const TABS = [
    { key: "posts", label: "Posts" },
    { key: "followers", label: "Followers" },
    { key: "following", label: "Following" },
    { key: "bookmarks", label: "Bookmarks" },
  ];

  const [activeTab, setActiveTab] = useState("posts");
  if (userInfoLoading || !userInfo) {
    return (
      <Helmet>
        <title>My Profile | Social App</title>
      </Helmet>
    );
  }

  return (
    <div className="w-[calc(100%-0.3rem)] lg:w-[calc(100%-3rem)] mx-auto pt-0 p-2">
      <Helmet>
        <title>
          {name
            ? `${name.split(" ").slice(0, 2).join(" ")} | Social App`
            : "My Profile | Social App"}
        </title>
      </Helmet>
      <div className="">
        {/* ===== Header card: cover + profile photo + identity ===== */}
        {/* i should make a skelleton here suitable to the profile */}
        <div className="mt-4 lg:mt-12 bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] shadow-[0_1px_2px_rgba(15,15,16,0.04),0_10px_28px_-14px_rgba(15,15,16,0.10)] dark:shadow-none overflow-hidden transition-colors duration-150">
          {/* Cover */}
          <div className="relative h-36 w-full bg-[#eeeeec] dark:bg-[#18181b] md:h-48 lg:h-60">
            <img
              loading="lazy"
              src={cover || imageCover}
              alt=""
              className="size-full object-cover object-center"
            />
          </div>

          {/* Identity row */}
          <div className="px-4 md:px-6 pb-5 md:pb-6 relative z-10">
            <div className="flex items-end justify-between -mt-10 sm:-mt-12 md:-mt-14">
              <div className="relative size-20 shrink-0 sm:size-24 md:size-28">
                <Link to="/my-profile" className="block size-full">
                  <img
                    loading="lazy"
                    src={photo}
                    alt={name}
                    className="size-full rounded-full border-4 border-white dark:border-[#121212] bg-[#eeeeec] dark:bg-[#18181b] object-cover shadow-[0_1px_2px_rgba(15,15,16,0.04),0_10px_28px_-14px_rgba(15,15,16,0.14)]"
                  />
                </Link>
                <button
                  onClick={() => setUploadModal(true)}
                  className="absolute bottom-0 right-0 flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-white dark:border-[#121212] bg-[#16161a] dark:bg-[#262626] text-white dark:text-[#f5f5f5] shadow-[0_2px_8px_rgba(22,22,26,0.2)] transition-colors hover:bg-[#303036] dark:hover:bg-[#38383e] focus-within:outline-none focus-within:ring-2 focus-within:ring-[#16161a]/30 focus-within:ring-offset-2 sm:size-9">
                  <Camera className="size-3 md:size-4" aria-hidden="true" />
                </button>
              </div>
              {/* <button
                type="button"
                className="cursor-pointer mb-1 px-4 py-2 rounded-[10px] border border-[#16161a] bg-[#16161a] text-white text-[12.5px] md:text-[13.5px] font-semibold tracking-[-0.005em] transition-colors duration-150 hover:bg-[#2a2a2e]">
                Edit profile
              </button> */}
            </div>

            <div className="mt-3 md:mt-4">
              <Link to="/my-profile" className="inline-block">
                <h1 className="text-[19px] md:text-[22px] font-bold text-[#16161a] dark:text-[#f5f5f5] tracking-[-0.01em]">
                  {name}
                </h1>
                <p className="text-[13px] md:text-[14px] text-gray-500 dark:text-[#a1a1aa] mt-0.5">
                  @{username}
                </p>
              </Link>
            </div>

            {/* Meta info row */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 md:mt-4 text-[12.5px] md:text-[13px] text-gray-500 dark:text-[#a1a1aa]">
              <span className="flex items-center gap-1.5 capitalize">
                <UserRound size={14} className="text-gray-400 dark:text-[#71717a]" />
                {gender}
              </span>

              {joinDate && (
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-gray-400 dark:text-[#71717a]" />
                  Joined {joinDate}
                </span>
              )}
            </div>
          </div>

          {/* Stats bar — click to switch the active tab below */}
          <div className="flex items-center justify-center gap-6 md:gap-10 py-3.5 md:py-4 border-t border-[#16161a]/6 dark:border-[#262626] bg-[#fafafa] dark:bg-[#161618]">
            <button
              type="button"
              onClick={() => setActiveTab("followers")}
              className={`flex flex-col items-center px-3 md:px-5 py-1 rounded-lg transition-colors duration-150 ${
                activeTab === "followers"
                  ? "text-[#16161a] dark:text-[#f5f5f5]"
                  : "text-gray-500 dark:text-[#a1a1aa] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
              }`}>
              <span className="text-[16px] md:text-[18px] font-bold text-[#16161a] dark:text-[#f5f5f5]">
                {followersCount}
              </span>
              <span className="text-[11.5px] md:text-[12.5px]">Followers</span>
            </button>

            <div className="w-px h-8 bg-[#16161a]/8 dark:bg-[#262626]" />

            <button
              type="button"
              onClick={() => setActiveTab("following")}
              className={`flex flex-col items-center px-3 md:px-5 py-1 rounded-lg transition-colors duration-150  ${
                activeTab === "following"
                  ? "text-[#16161a] dark:text-[#f5f5f5]"
                  : "text-gray-500 dark:text-[#a1a1aa] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
              }`}>
              <span className="text-[16px] md:text-[18px] font-bold text-[#16161a] dark:text-[#f5f5f5]">
                {followingCount}
              </span>
              <span className="text-[11.5px] md:text-[12.5px]">Following</span>
            </button>

            <div className="w-px h-8 bg-[#16161a]/8 dark:bg-[#262626]" />

            <button
              type="button"
              onClick={() => setActiveTab("bookmarks")}
              className={`flex flex-col items-center px-3 md:px-5 py-1 rounded-lg transition-colors duration-150 ${
                activeTab === "bookmarks"
                  ? "text-[#16161a] dark:text-[#f5f5f5]"
                  : "text-gray-500 dark:text-[#a1a1aa] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
              }`}>
              <span className="text-[16px] md:text-[18px] font-bold text-[#16161a] dark:text-[#f5f5f5]">
                {bookmarksCount}
              </span>
              <span className="text-[11.5px] md:text-[12.5px]">Bookmarks</span>
            </button>
          </div>
        </div>

        <div className="w-full mx-auto mx-w-200 xl:max-w-237.5">
          {/* ===== Tab bar ===== */}
          <div className="mt-5 md:mt-6 flex items-center gap-1 bg-white dark:bg-[#121212] rounded-xl border border-[#16161a]/8 dark:border-[#262626] p-1">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 text-center py-2 md:py-2.5 rounded-lg text-[12.5px] md:text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  activeTab === tab.key
                    ? "bg-[#eeeeec] dark:bg-[#262626] text-[#16161a] dark:text-[#f5f5f5]"
                    : "text-gray-500 dark:text-[#a1a1aa] hover:bg-[#f2f2f1] dark:hover:bg-[#1e1e24] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ===== Tab content ===== */}
          <div className="mt-4">
            {/* my posts */}
            {activeTab === "posts" &&
              (myPostsLoading ? (
                <div className="space-y-4 md:space-y-5">
                  <PostSkeleton />
                  <PostSkeleton />
                </div>
              ) : myPosts && myPosts.length > 0 ? (
                <div className="space-y-4 md:space-y-5">
                  {myPosts.map((post) => (
                    <PostCard
                      key={post._id ?? post.id}
                      post={post}
                      onPostUpdate={updatePost}
                      onPostDelete={removePost}
                      showTopComment={true}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] py-14 md:py-20 px-6">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#f2f2f1] dark:bg-[#18181b] flex items-center justify-center mb-3">
                    <Bookmark size={20} className="text-gray-400 dark:text-[#71717a]" />
                  </div>
                  <p className="text-[13.5px] md:text-[14.5px] font-medium text-[#16161a] dark:text-[#f5f5f5]">
                    No posts yet
                  </p>
                  <p className="text-[12.5px] md:text-[13px] text-gray-500 dark:text-[#a1a1aa] mt-1 max-w-70">
                    When {name?.split(" ")[0] ?? "this user"} shares something,
                    it will appear here.{" "}
                  </p>
                </div>
              ))}
            {/* --- Followers --- */}
            {activeTab === "followers" &&
              (followersLoading ? (
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] divide-y divide-[#16161a]/6 dark:divide-[#262626]">
                  <UserRowSkeleton />
                  <UserRowSkeleton />
                  <UserRowSkeleton />
                </div>
              ) : followersUsers && followersUsers.length > 0 ? (
                <ul className="bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] divide-y divide-[#16161a]/6 dark:divide-[#262626] max-h-80 overflow-y-auto">
                  {followersUsers.map((follower) => (
                    <UserRow
                      key={follower._id ?? follower.id}
                      user={follower}
                      token={token}
                      setUserInfo={setUserInfo}
                      initialIsFollowing={isUserFollowing(
                        userInfo,
                        follower._id ?? follower.id,
                      )}
                    />
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center text-center bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] py-14 md:py-20 px-6">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#f2f2f1] dark:bg-[#18181b] flex items-center justify-center mb-3">
                    <Users size={20} className="text-gray-400 dark:text-[#71717a]" />
                  </div>
                  <p className="text-[13.5px] md:text-[14.5px] font-medium text-[#16161a] dark:text-[#f5f5f5]">
                    No followers yet
                  </p>
                  <p className="text-[12.5px] md:text-[13px] text-gray-500 dark:text-[#a1a1aa] mt-1 max-w-70">
                    People who follow this account will show up here.
                  </p>
                </div>
              ))}

            {/* --- Following --- */}
            {activeTab === "following" &&
              (followingLoading ? (
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] divide-y divide-[#16161a]/6 dark:divide-[#262626]">
                  <UserRowSkeleton />
                  <UserRowSkeleton />
                  <UserRowSkeleton />
                </div>
              ) : followingUsers && followingUsers.length > 0 ? (
                <ul className="bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] divide-y divide-[#16161a]/6 dark:divide-[#262626] max-h-80 overflow-y-auto">
                  {followingUsers.map((followed) => (
                    <UserRow
                      key={followed._id ?? followed.id}
                      user={followed}
                      token={token}
                      setUserInfo={setUserInfo}
                      initialIsFollowing={true}
                    />
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center text-center bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] py-14 md:py-20 px-6">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#f2f2f1] dark:bg-[#18181b] flex items-center justify-center mb-3">
                    <Users size={20} className="text-gray-400 dark:text-[#71717a]" />
                  </div>
                  <p className="text-[13.5px] md:text-[14.5px] font-medium text-[#16161a] dark:text-[#f5f5f5]">
                    Not following anyone yet
                  </p>
                  <p className="text-[12.5px] md:text-[13px] text-gray-500 dark:text-[#a1a1aa] mt-1 max-w-70">
                    Accounts this user follows will show up here.
                  </p>
                </div>
              ))}

            {/* --- Bookmarks (reuses existing PostCard / PostSkeleton) --- */}
            {activeTab === "bookmarks" &&
              (bookmarksLoading ? (
                <div className="space-y-4 md:space-y-5">
                  <PostSkeleton />
                  <PostSkeleton />
                </div>
              ) : bookMarksPosts && bookMarksPosts.length > 0 ? (
                <div className="space-y-4 md:space-y-5">
                  {bookMarksPosts.map((post) => (
                    <PostCard
                      key={post._id ?? post.id}
                      post={post}
                      onPostUpdate={updatePost}
                      onPostDelete={removePost}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center bg-white dark:bg-[#121212] rounded-2xl border border-[#16161a]/8 dark:border-[#262626] py-14 md:py-20 px-6">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#f2f2f1] dark:bg-[#18181b] flex items-center justify-center mb-3">
                    <Bookmark size={20} className="text-gray-400 dark:text-[#71717a]" />
                  </div>
                  <p className="text-[13.5px] md:text-[14.5px] font-medium text-[#16161a] dark:text-[#f5f5f5]">
                    No bookmarks yet
                  </p>
                  <p className="text-[12.5px] md:text-[13px] text-gray-500 dark:text-[#a1a1aa] mt-1 max-w-70">
                    Posts this user saves will show up here.
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>
      {uploadModal && (
        <UpdatePhotoModal
          setUploadModal={setUploadModal}
          getMyPosts={getMyPosts}
        />
      )}
    </div>
  );
}
