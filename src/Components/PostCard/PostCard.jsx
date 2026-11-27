import {
  Bookmark,
  Copy,
  Ellipsis,
  Globe2,
  Heart,
  Check,
  // LoaderCircle,
  MessageCircle,
  Pencil,
  Repeat2,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserContext } from "../Context/use.context";
import { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import SharePostModal from "../SharePostModal/SharePostModal";
import PostLikesModal from "../PostLikesModal/PostLikesModal";
import EditPostModal from "../EditPostModal/EditPostModal";
import EditCommentForm from "../EditCommentForm/EditCommentForm";
import {
  followUser,
  isUserFollowing,
} from "../UserServices/UserServices";
import { Link, useLocation, useNavigate } from "react-router";
import { formatRelativePostTime, updatePostInList, removePostFromList } from "../../lib/utils";
// import { followUser } from "../UserServices/UserServices";
//* post card component
export default function PostCard({
  post,
  onPostUpdate,
  onPostDelete,
  showTopComment,
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { token, userInfo } = useContext(UserContext);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isLikeModalOpen, setIsLikeModalOpen] = useState(false);
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false);
  const [isEditModal, setIsEditModal] = useState(false);
  const [followingOverride, setFollowingOverride] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isEditingTopComment, setIsEditingTopComment] = useState(false);
  const [isTopCommentMenuOpen, setIsTopCommentMenuOpen] = useState(false);
  const topCommentImageUrl = useRef(null);

  const currentUserId = userInfo?._id ?? userInfo?.id;
  const profilePath = (person) => {
    const personId = person?._id ?? person?.id;
    return personId === currentUserId ? "/my-profile" : `/profile/${personId}`;
  };
  const postOwnerId = post.user?._id ?? post.user?.id;
  const isOwnPost =
    Boolean(currentUserId && postOwnerId) &&
    String(currentUserId) === String(postOwnerId);
  const cannotSharePost = isOwnPost;
  const isFollowing =
    followingOverride?.userId === String(postOwnerId)
      ? followingOverride.value
      : Boolean(
          post.user?.isFollowing ?? isUserFollowing(userInfo, postOwnerId),
        );
  function handlePostCardClick(event) {
    if (pathname.startsWith("/posts/postDetails/")) return;
    if (
      event.target.closest(
        "a, button, input, textarea, select, [role='menu'], [data-post-card-action]",
      )
    ) {
      return;
    }

    const postId = post._id ?? post.id;
    if (postId) navigate(`/posts/postDetails/${postId}`);
  }
  function handleSharedPostClick(event) {
    if (pathname.startsWith("/posts/postDetails/")) return;
    if (event.target.closest("a, button")) return;
    event.stopPropagation();
    const sharedPostId = post.sharedPost?._id ?? post.sharedPost?.id;
    if (sharedPostId) navigate(`/posts/postDetails/${sharedPostId}`);
  }
  function notifyPostUpdate(changes) {
    onPostUpdate?.({ ...post, ...changes }, post.bookmarked);
  }
  function onClose(e) {
    if (e.target !== e.currentTarget) {
      setIsActionsMenuOpen(false);
    }
  }
  async function handleCopyPostLink() {
    const postId = post._id ?? post.id;
    if (!postId) return;

    const postUrl = `${window.location.origin}/posts/postDetails/${encodeURIComponent(postId)}`;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(postUrl);
        toast.success("Post link copied to clipboard");
      }
    } catch {
      toast.warning("Could not copy the post link. Please copy the page URL.");
    } finally {
      setIsActionsMenuOpen(false);
    }
  }
  function updateCachedPost(updatedPost) {
    queryClient.setQueryData(["getAllPosts"], (oldData) => {
      if (!oldData) return oldData;
      return { ...oldData, pages: oldData.pages.map((posts) => updatePostInList(posts, updatedPost)) };
    });
    onPostUpdate?.(updatedPost, updatedPost.bookmarked);
  }

  const likeMutation = useMutation({
    mutationFn: async ({ action, changes }) => {
      const config = {
        url: `https://route-posts.routemisr.com/posts/${post._id}/${action}`,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "PUT",
      };
      const { data } = await axios.request(config);
      if (!data.success) throw new Error(data.message || "Could not update post");
      return { changes, data };
    },
    onSuccess: ({ changes }) => updateCachedPost({ ...post, ...changes }),
    onError: (error) => console.log(error),
  });

  const bookmarkMutation = useMutation({
    mutationFn: async (changes) => {
      const { data } = await axios.request({
        url: `https://route-posts.routemisr.com/posts/${post._id}/bookmark`,
        headers: { Authorization: `Bearer ${token}` },
        method: "PUT",
      });
      if (!data.success) throw new Error(data.message || "Could not update bookmark");
      return changes;
    },
    onSuccess: (changes) => {
      const updatedPost = { ...post, ...changes };
      updateCachedPost(updatedPost);
    },
    onError: (error) => console.log(error),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { data } = await axios.request({
        url: `https://route-posts.routemisr.com/posts/${post._id}`,
        headers: { Authorization: `Bearer ${token}` },
        method: "DELETE",
      });
      if (!data.success) throw new Error(data.message || "Could not delete post");
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.setQueryData(["getAllPosts"], (oldData) => oldData ? ({
        ...oldData,
        pages: oldData.pages.map((posts) => removePostFromList(posts, post)),
      }) : oldData);
      onPostDelete?.(post);
    },
  });

  const followMutation = useMutation({
    mutationFn: () => followUser(token, postOwnerId),
    onSuccess: (data) => {
      if (!data.success) throw new Error(data.message || "Could not update follow status");
      setFollowingOverride({
        userId: String(postOwnerId),
        value: Boolean(data.data.following ?? data.data.isFollowing),
      });
    },
    onError: (error) => console.log(error),
  });

  function handleLike() {
    const userId = userInfo?._id;
    if (!userId) return;

    const likes = post.likes ?? [];
    const wasLiked = likes.includes(userId);
    likeMutation.mutate({ action: "like", changes: {
      likes: wasLiked
        ? likes.filter((likedUserId) => likedUserId !== userId)
        : [...likes, userId],
      likesCount: Math.max(0, (post.likesCount ?? 0) + (wasLiked ? -1 : 1)),
    } });
  }

  function handleBookMark() {
    bookmarkMutation.mutate({ bookmarked: !post.bookmarked });
  }
  function handleDelete() {
    deleteMutation.mutate();
  }
  useEffect(
    () => () => {
      if (topCommentImageUrl.current) {
        URL.revokeObjectURL(topCommentImageUrl.current);
      }
    },
    [],
  );

  function handleTopCommentUpdated(changes) {
    let image = post.topComment.image;
    if (changes.imageFile) {
      if (topCommentImageUrl.current) {
        URL.revokeObjectURL(topCommentImageUrl.current);
      }
      image = URL.createObjectURL(changes.imageFile);
      topCommentImageUrl.current = image;
    }
    notifyPostUpdate({
      topComment: {
        ...post.topComment,
        content: changes.content,
        ...(changes.imageFile ? { image } : {}),
        isEdited: true,
      },
    });
    setIsEditingTopComment(false);
    setIsTopCommentMenuOpen(false);
  }
  return (
    <div className="w-full mx-auto" onClick={onClose}>
      <article
        id={`post-${post._id}`}
        onClick={handlePostCardClick}
        className="mx-auto w-full cursor-pointer rounded-2xl border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#121212] shadow-[0_8px_24px_rgba(22,22,26,0.04)] dark:shadow-none transition-colors duration-150">
        <header className="flex items-start justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Link to={profilePath(post.user)} className="shrink-0">
              <img
                loading="lazy"
                src={post.user.photo}
                alt={`${post.user.name}'s profile`}
                className="size-10 rounded-full object-contain sm:size-11"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <Link to={profilePath(post.user)} className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-[#16161a] dark:text-[#f5f5f5] sm:text-base hover:underline">
                      {post.user.name}
                    </h2>
                    <p className="truncate text-sm text-[#707078] dark:text-[#a1a1aa]">
                      @{post.user.username}
                    </p>
                  </Link>
                </div>

                <div>
                  {!isOwnPost && (
                    <button
                      onClick={() => followMutation.mutate()}
                      disabled={followMutation.isPending}
                      type="button"
                      aria-label={`${isFollowing ? "Unfollow" : "Follow"} ${post.user.name}`}
                      aria-pressed={isFollowing}
                      className="inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg text-[#16161a] dark:text-[#f5f5f5] hover:bg-[#f2f2f1] dark:hover:bg-[#1e1e24] px-2 text-[10px] font-semibold transition-colors sm:h-8 sm:px-2.5 sm:text-xs">
                      {isFollowing ? (
                        followingOverride?.userId === String(postOwnerId) &&
                        followingOverride.value ? (
                          <Check className="size-4" aria-hidden="true" />
                        ) : null
                      ) : (
                        <UserPlus className="size-4" aria-hidden="true" />
                      )}
                      <span>{isFollowing ? "Following" : "Follow"}</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#929298] dark:text-[#71717a] sm:text-sm">
                <span>{formatRelativePostTime(post.createdAt)}</span>
                <span aria-hidden="true">·</span>
                <Globe2 className="size-3.5" aria-hidden="true" />
                <span>{post.privacy}</span>
              </div>
            </div>
          </div>
          {/* menu */}
          <div className="relative mt-1 shrink-0">
            <button
              type="button"
              aria-label="More post options"
              aria-haspopup="menu"
              aria-expanded={isActionsMenuOpen}
              // toggle function (if the menu has opened ..close it and the oposite)
              onClick={(e) => {
                setIsActionsMenuOpen(!isActionsMenuOpen);
                e.stopPropagation();
              }}
              className="cursor-pointer flex size-9 items-center justify-center rounded-full text-[#707078] dark:text-[#a1a1aa] transition-colors hover:bg-[#f2f2f1] dark:hover:bg-[#1e1e24] hover:text-[#16161a] dark:hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]/40">
              <Ellipsis className="size-5" aria-hidden="true" />
            </button>

            {isActionsMenuOpen && (
              <div
                role="menu"
                aria-label="Post actions"
                className="absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-2xl border border-[#e8e8e6] dark:border-[#27272a] bg-white dark:bg-[#161618] p-1.5 shadow-[0_12px_32px_rgba(22,22,26,0.14)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)]">
                {/*only the post owner can edit or delete the post */}
                {userInfo?._id === post.user._id && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsActionsMenuOpen(false);
                      setIsEditModal(true);
                    }}
                    className="cursor-pointer flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#29292d] dark:text-[#f5f5f5] transition-colors hover:bg-[#f7f7f6] dark:hover:bg-[#222226]">
                    <Pencil
                      className="size-4 text-[#707078]"
                      aria-hidden="true"
                    />
                    <span>Edit post</span>
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsActionsMenuOpen(false);
                    handleBookMark();
                  }}
                  disabled={bookmarkMutation.isPending}
                  className={`cursor-pointer flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    post.bookmarked
                      ? "text-[#d97706] dark:text-[#fbbf24] bg-[#fef3c7]/40 dark:bg-[#fbbf24]/10 hover:bg-[#fef3c7]/70 dark:hover:bg-[#fbbf24]/20"
                      : "text-[#29292d] dark:text-[#f5f5f5] hover:bg-[#f7f7f6] dark:hover:bg-[#222226] hover:text-[#d97706] dark:hover:text-[#fbbf24]"
                  }`}>
                  <Bookmark
                    className={`size-4 transition-all duration-150 ${
                      post.bookmarked
                        ? "fill-[#d97706] text-[#d97706] dark:fill-[#fbbf24] dark:text-[#fbbf24] dark:drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]"
                        : "text-[#707078] dark:text-[#a1a1aa]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className={post.bookmarked ? "font-semibold" : ""}>
                    {post.bookmarked ? "Remove from saved" : "Save post"}
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleCopyPostLink}
                  className="cursor-pointer flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#29292d] dark:text-[#f5f5f5] transition-colors hover:bg-[#f7f7f6] dark:hover:bg-[#222226]">
                  <Copy className="size-4 text-[#707078]" aria-hidden="true" />
                  <span>Copy link</span>
                </button>
                {/*only the post owner can edit or delete the post */}
                {userInfo?._id === post.user._id && (
                  <>
                    <div className="mx-2 my-1 h-px bg-[#eeeeec] dark:bg-[#262626]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsActionsMenuOpen(false);
                        handleDelete();
                      }}
                    disabled={deleteMutation.isPending}
                      className="cursor-pointer flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#c0393f] dark:text-[#f87171] transition-colors hover:bg-[#fbecec] dark:hover:bg-[#281416]">
                      <Trash2 className="size-4" aria-hidden="true" />
                      <span>Delete post</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        <Link to={`/posts/postDetails/${post._id}`}>
          {post.body && (
            <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] px-4 pb-5 text-sm leading-6 text-[#16161a] dark:text-[#f5f5f5] sm:px-6 sm:text-base lg:px-7">
              {post.body}
            </p>
          )}
          {post.image && (
            <div className="relative w-full overflow-hidden">
              {!imageLoaded && (
                <div className="h-80 w-full animate-pulse bg-gray-100 dark:bg-[#18181b]" />
              )}

              <img
                loading="lazy"
                src={post.image}
                alt={`Post shared by ${post.user.name}`}
                onLoad={() => setImageLoaded(true)}
                className={`block h-auto max-h-130 w-full object-contain ${
                  imageLoaded ? "opacity-100" : "absolute opacity-0"
                }`}
              />
            </div>
          )}
        </Link>
        {post.sharedPost && (
          <div
            onClick={handleSharedPostClick}
            className="mx-4 mb-5 cursor-pointer overflow-hidden rounded-2xl border border-[#e8e8e6] dark:border-[#27272a] bg-[#fafaf9] dark:bg-[#18181b] transition-colors sm:mx-6 lg:mx-7 hover:border-gray-300 dark:hover:border-[#38383e]">
            <div className="flex items-center gap-2.5 px-3.5 py-3 sm:px-4">
              <Link to={profilePath(post.sharedPost.user)} className="shrink-0">
                <img
                  loading="lazy"
                  src={post.sharedPost.user.photo}
                  alt={`${post.sharedPost.user.name}'s profile`}
                  className="size-8 shrink-0 rounded-full object-cover bg-[#f2f2f1]"
                />
              </Link>
              <div className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                  <Link
                    to={profilePath(post.sharedPost.user)}
                    className="truncate text-xs font-semibold text-[#16161a] dark:text-[#f5f5f5] hover:underline sm:text-sm">
                    {post.sharedPost.user.name}
                  </Link>
                  <Link
                    to={profilePath(post.sharedPost.user)}
                    className="truncate text-xs text-[#707078] dark:text-[#a1a1aa] hover:underline">
                    @{post.sharedPost.user.username}
                  </Link>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#929298] dark:text-[#71717a] sm:text-xs">
                  <span>
                    {formatRelativePostTime(post.sharedPost.createdAt)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <Globe2 className="size-3" aria-hidden="true" />
                  <span>{post.sharedPost.privacy}</span>
                </div>
              </div>
            </div>

            {post.sharedPost.body && (
              <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] px-3.5 pb-3 text-xs leading-5 text-[#16161a] dark:text-[#f5f5f5] sm:px-4 sm:text-sm">
                {post.sharedPost.body.trim()}
              </p>
            )}

            {post.sharedPost.image && (
              <img
                loading="lazy"
                src={post.sharedPost.image}
                alt={`Shared post by ${post.sharedPost.user.name}`}
                className="block max-h-105 w-full object-contain"
              />
            )}
          </div>
        )}
        <footer className="px-4 py-4 sm:px-6 lg:px-7">
          <div className="flex items-center justify-between border-b border-[#eeeeec] dark:border-[#262626] pb-3 text-xs text-[#707078] dark:text-[#a1a1aa] sm:text-sm">
            <span
              data-post-card-action
              className="cursor-pointer"
              onClick={() => {
                setIsLikeModalOpen(true);
              }}>
              {post.likesCount} likes
            </span>
            <div className="flex items-center gap-3">
              {" "}
              <Link to={`/posts/postDetails/${post._id}`}>
                <span>{post.commentsCount} comments</span>
              </Link>
              <span>{post.sharesCount} shares</span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-0 pt-2 text-[10px] font-medium text-[#707078] dark:text-[#a1a1aa] sm:gap-1 sm:text-sm">
            <button
              onClick={handleLike}
              disabled={likeMutation.isPending}
              type="button"
              className={`flex min-w-0 cursor-pointer items-center justify-center gap-1 rounded-lg py-2 transition-colors duration-150 hover:bg-[#f4f4f5] dark:hover:bg-[#1a1a1e] hover:text-[#F43F5E] dark:hover:text-[#F43F5E] sm:gap-2 ${post.likes.includes(userInfo?._id) ? "text-[#F43F5E] dark:text-[#F43F5E]" : ""}`}>
              <Heart
                className={`size-3.5 shrink-0 sm:size-4 ${post.likes.includes(userInfo?._id) ? "fill-current text-[#F33E58]" : ""}`}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">Like</span>
            </button>

            <button
              type="button"
              className="flex min-w-0 cursor-pointer items-center justify-center gap-1 rounded-xl py-2 transition-colors duration-150 hover:bg-[#f4f4f5] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5] sm:gap-2">
              <MessageCircle className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />

              <Link to={`/posts/postDetails/${post._id}`}>
                <span className="whitespace-nowrap">Comments</span>
              </Link>
            </button>
            <button
              onClick={() => {
                setIsShareModalOpen(true);
              }}
              type="button"
              disabled={cannotSharePost}
              title={
                isOwnPost
                  ? "You can’t share your own post"
                  : "Share post"
              }
              className={`flex min-w-0 items-center justify-center gap-1 rounded-lg py-2 transition-colors duration-150 sm:gap-2 ${cannotSharePost ? "cursor-not-allowed text-[#929298] dark:text-[#52525b]" : "cursor-pointer text-[#707078] dark:text-[#a1a1aa] hover:bg-[#f4f4f5] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"}`}>
              <Repeat2 className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {isOwnPost ? "Your post" : "Share"}
              </span>
            </button>
            <button
              onClick={handleBookMark}
              disabled={bookmarkMutation.isPending}
              type="button"
              aria-label={post.bookmarked ? "Remove saved post" : "Save post"}
              aria-pressed={Boolean(post.bookmarked)}
              className={`flex min-w-0 cursor-pointer items-center justify-center gap-1 rounded-lg py-2 transition-all duration-150 sm:gap-2 ${
                post.bookmarked
                  ? "text-[#d97706] dark:text-[#fbbf24] bg-[#fef3c7]/60 dark:bg-[#fbbf24]/10 hover:bg-[#fef3c7] dark:hover:bg-[#fbbf24]/20"
                  : "text-[#707078] dark:text-[#a1a1aa] hover:bg-[#f4f4f5] dark:hover:bg-[#1a1a1e] hover:text-[#d97706] dark:hover:text-[#fbbf24]"
              }`}>
              <Bookmark
                className={`size-3.5 shrink-0 sm:size-4 transition-all duration-150 ${
                  post.bookmarked
                    ? "fill-[#d97706] text-[#d97706] dark:fill-[#fbbf24] dark:text-[#fbbf24] dark:drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]"
                    : ""
                }`}
                aria-hidden="true"
              />
              <span
                className={`whitespace-nowrap transition-colors duration-150 ${
                  post.bookmarked
                    ? "font-semibold text-[#d97706] dark:text-[#fbbf24]"
                    : ""
                }`}>
                {post.bookmarked ? "Saved" : "Save"}
              </span>
            </button>
          </div>
          {post.topComment && showTopComment && (
            <div className="mt-3 rounded-2xl border border-[#eeeeec] dark:border-[#262626] bg-[#fafaf9] dark:bg-[#161618] p-3 sm:p-3.5">
              <div className="flex items-start gap-2.5">
                <Link
                  to={profilePath(post.topComment.commentCreator)}
                  className="shrink-0">
                  <img
                    loading="lazy"
                    src={post.topComment.commentCreator.photo}
                    alt=""
                    className="size-8 shrink-0 rounded-full bg-[#f2f2f1] object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  {isEditingTopComment ? (
                    <EditCommentForm
                      postId={post._id}
                      comment={post.topComment}
                      onCancel={() => setIsEditingTopComment(false)}
                      onUpdated={handleTopCommentUpdated}
                    />
                  ) : (
                    <div className="min-w-0 rounded-xl bg-white dark:bg-[#1e1e22] px-3 py-2.5 shadow-xs dark:shadow-none ring-1 ring-[#f0f0ee] dark:ring-[#2b2b32]">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                          <Link
                            to={profilePath(post.topComment.commentCreator)}
                            className="text-xs font-semibold text-[#16161a] dark:text-[#f5f5f5] hover:underline">
                            {post.topComment.commentCreator.name}
                          </Link>
                          {(post.topComment.isEdited ||
                            (post.topComment.updatedAt &&
                              post.topComment.createdAt &&
                              new Date(post.topComment.updatedAt) >
                                new Date(post.topComment.createdAt))) && (
                            <span className="text-[10px] text-[#929298] dark:text-[#71717a]">
                              Edited
                            </span>
                          )}
                          <Link
                            to={profilePath(post.topComment.commentCreator)}
                            className="text-[11px] text-[#929298] dark:text-[#71717a] hover:underline">
                            @{post.topComment.commentCreator.username}
                          </Link>
                        </div>
                        {Boolean(
                          currentUserId &&
                          (post.topComment.commentCreator?._id ??
                            post.topComment.commentCreator?.id) ===
                            currentUserId,
                        ) && (
                          <div className="relative -mr-1 -mt-1 shrink-0">
                            <button
                              type="button"
                              aria-label="Comment actions"
                              aria-haspopup="menu"
                              aria-expanded={isTopCommentMenuOpen}
                              onClick={() =>
                                setIsTopCommentMenuOpen((open) => !open)
                              }
                              className="flex size-7 cursor-pointer items-center justify-center rounded-full text-[#707078] dark:text-[#a1a1aa] transition-colors hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#16161a] dark:hover:text-[#f5f5f5]">
                              <Ellipsis className="size-4" aria-hidden="true" />
                            </button>
                            {isTopCommentMenuOpen && (
                              <div
                                role="menu"
                                className="absolute right-0 top-full z-20 mt-1 w-32 overflow-hidden rounded-xl border border-[#e8e8e6] dark:border-[#27272a] bg-white dark:bg-[#161618] p-1 shadow-[0_8px_24px_rgba(22,22,26,0.12)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setIsTopCommentMenuOpen(false);
                                    setIsEditingTopComment(true);
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#29292d] dark:text-[#f5f5f5] hover:bg-[#f7f7f6] dark:hover:bg-[#222226]">
                                  <Pencil
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  disabled
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#c0393f] dark:text-[#f87171] opacity-60">
                                  <Trash2
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {(post.topComment.content || post.topComment.image) && (
                        <Link
                          to={`/posts/postDetails/${post._id}`}
                          className="block cursor-pointer">
                          {post.topComment.content && (
                            <p className="mt-1 min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-xs leading-5 text-[#424249] dark:text-[#d4d4d8] sm:text-sm">
                              {post.topComment.content}
                            </p>
                          )}
                          {post.topComment.image && (
                            <img
                              loading="lazy"
                              src={post.topComment.image}
                              alt="Comment attachment"
                              className="mt-2 block max-h-[200px] w-full max-w-[240px] rounded-xl object-cover"
                            />
                          )}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </footer>
      </article>
      {isShareModalOpen && (
        <SharePostModal
          onPostShared={() =>
            notifyPostUpdate({
              isShare: true,
              sharesCount: (post.sharesCount ?? 0) + 1,
            })
          }
          post={post}
          setIsShareModalOpen={setIsShareModalOpen}
        />
      )}
      {isLikeModalOpen && (
        <PostLikesModal post={post} setIsLikeModalOpen={setIsLikeModalOpen} />
      )}
      {isEditModal && (
        <EditPostModal
          post={post}
          setIsEditModal={setIsEditModal}
          onPostUpdated={(data) => {
            const updatedPost = data?.data?.post ?? data?.data ?? data;
            if (updatedPost && (updatedPost._id ?? updatedPost.id)) {
              updateCachedPost(updatedPost);
            }
          }}
        />
      )}
    </div>
  );
}
