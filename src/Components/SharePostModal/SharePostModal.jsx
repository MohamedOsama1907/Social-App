import { X, Globe2, Share2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useContext } from "react";
import { useMutation } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { UserContext } from "../Context/use.context";
import { useFormik } from "formik";
import * as yup from "yup";
import { formatRelativePostTime } from "../../lib/utils";

export default function SharePostModal({
  onPostShared,
  post,
  setIsShareModalOpen,
}) {
  const { token, userInfo } = useContext(UserContext);
  const currentUserId = userInfo?._id ?? userInfo?.id;
  const postOwnerId = post?.user?._id ?? post?.user?.id;
  const cannotSharePost =
    !post ||
    !currentUserId ||
    !postOwnerId ||
    String(currentUserId) === String(postOwnerId);
  const sharedPostId =
    post?.sharedPost?._id ?? post?.sharedPost?.id ?? post?._id ?? post?.id;
  const sharePostMutation = useMutation({
    mutationFn: async (values) => {
      const shareBody = values.body?.trim();
      const sharePayload = shareBody ? { body: shareBody } : {};
      const config = {
        url: `https://route-posts.routemisr.com/posts/${sharedPostId}/share`,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        method: "POST",
        data: sharePayload,
      };
      const { data } = await axios.request(config);
      return data;
    },
  });
  const schema = yup.object({
    body: yup.string().nullable(),
  });
  const { errors, handleSubmit, handleChange, values, handleBlur, touched } =
    useFormik({
      initialValues: {
        body: "",
      },
      validationSchema: schema,
      onSubmit: async function handleShare(values) {
        if (cannotSharePost) return;

        try {
          const data = await sharePostMutation.mutateAsync(values);
          if (data.success) {
            toast.success(data.message);
            setIsShareModalOpen(false);
            onPostShared?.();
          }
        } catch (error) {
          toast.error(
            error.response?.data?.message ||
              error.message ||
              "Could not share this post. Please try again.",
          );
        }
      },
    });
  function onClose(e) {
    if (e.target === e.currentTarget) {
      setIsShareModalOpen(false);
    }
  }
  return createPortal(
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16161a]/40 dark:bg-black/60 px-3 py-4 sm:px-4 sm:py-20 backdrop-blur-xs"
      onClick={onClose}>
      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-post-title"
        className="flex max-h-full w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#121212] shadow-[0_8px_24px_rgba(22,22,26,0.06),0_24px_64px_-16px_rgba(22,22,26,0.18)] dark:shadow-none md:max-w-[500px] lg:max-w-[700px]">
        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-[#eeeeec] dark:border-[#262626] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2
              id="share-post-title"
              className="text-base font-semibold text-[#16161a] dark:text-[#f5f5f5] dark:text-[#f5f5f5] sm:text-lg">
              Share Post
            </h2>
            <p className="mt-0.5 text-xs text-[#707078] dark:text-[#a1a1aa] dark:text-[#a1a1aa] sm:text-sm">
              Share this post with your followers
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsShareModalOpen(false)}
            aria-label="Close"
            className=" -mr-1.5  cursor-pointer shrink-0 rounded-full p-1.5 text-[#929298] dark:text-[#71717a] dark:text-[#71717a] transition-colors duration-150 hover:bg-[#f2f2f1] dark:hover:bg-[#1e1e24] hover:text-[#16161a] dark:text-[#f5f5f5] dark:hover:text-[#f5f5f5]">
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        {/* Form (scrolls if the viewport is short) */}
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            {/* Current user + textarea */}
            <div className="flex items-start gap-3 sm:gap-3.5">
              <img
                loading="lazy"
                src={userInfo.photo}
                alt={`${userInfo.name}'s profile`}
                className="size-10 shrink-0 rounded-full object-contain sm:size-11"
              />
              <div className="min-w-0 flex-1">
                <label htmlFor="shareMessage" className="sr-only">
                  Your message
                </label>
                <textarea
                  id="shareMessage"
                  name="body"
                  value={values.body}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  rows={2}
                  placeholder="Say something about this post..."
                  className="w-full resize-none rounded-xl border border-[#e8e8e6] dark:border-[#262626] bg-[#fafaf9] dark:bg-[#18181b] px-3.5 py-3 text-sm leading-6 text-[#16161a] dark:text-[#f5f5f5] dark:text-[#f5f5f5] placeholder:text-[#929298] dark:text-[#71717a] dark:placeholder:text-[#71717a] outline-none transition-colors duration-150 hover:border-[#d8d8d5] dark:hover:border-[#38383e] focus:border-[#16161a] dark:focus:border-[#3b82f6] focus:bg-white dark:focus:bg-[#161618] sm:text-base"
                />
                {errors.body && touched.body ? (
                  <p className="mt-1 text-[13px] text-[#dc2626] bg-transparent">
                    *{errors.body}
                  </p>
                ) : (
                  ""
                )}
              </div>
            </div>

            {/* Original post preview */}
            <div className="mt-4 overflow-hidden rounded-xl border border-[#e8e8e6] dark:border-[#262626] bg-[#fafaf9] dark:bg-[#161618]">
              <div className="flex items-center gap-2.5 px-3.5 py-3 sm:px-4">
                <img
                  loading="lazy"
                  src={post.user.photo}
                  alt={`${post.user.name}'s profile`}
                  className="size-8 shrink-0 rounded-full object-cover bg-[#f2f2f1]"
                />
                <div className="min-w-0">
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                    <h3 className="truncate text-xs font-semibold text-[#16161a] dark:text-[#f5f5f5] dark:text-[#f5f5f5] sm:text-sm">
                      {post.user.name}
                    </h3>
                    <span className="truncate text-xs text-[#707078] dark:text-[#a1a1aa]">
                      @{post.user.username}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#929298] dark:text-[#71717a] sm:text-xs">
                    <span>{formatRelativePostTime(post.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                  </div>
                </div>
              </div>

              {post.body && (
                <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] px-4 pb-5 text-sm leading-6 text-[#16161a] dark:text-[#f5f5f5] sm:px-6 sm:text-base lg:px-7">
                  {post.body}
                </p>
              )}
              {post.image && (
                <img
                  loading="lazy"
                  src={post.image}
                  alt={`Post shared by ${post.user.name}`}
                  className="block h-auto max-h-80 w-full object-contain"
                />
              )}
              {post.sharedPost && (
                <div className="mx-4 mb-5 overflow-hidden rounded-xl border border-[#e8e8e6] dark:border-[#262626] bg-[#fafaf9] dark:bg-[#161618] sm:mx-6 lg:mx-7">
                  <div className="flex items-center gap-2.5 px-3.5 py-3 sm:px-4">
                    <img
                      loading="lazy"
                      src={post.sharedPost.user.photo}
                      alt={`${post.sharedPost.user.name}'s profile`}
                      className="size-8 shrink-0 rounded-full object-cover bg-[#f2f2f1]"
                    />
                    <div className="min-w-0">
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                        <h3 className="truncate text-xs font-semibold text-[#16161a] dark:text-[#f5f5f5] dark:text-[#f5f5f5] sm:text-sm">
                          {post.sharedPost.user.name}
                        </h3>
                        <span className="truncate text-xs text-[#707078] dark:text-[#a1a1aa]">
                          @{post.sharedPost.user.username}
                        </span>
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
            </div>
          </div>

          {/* Actions */}
          <footer className="flex items-center justify-end gap-2.5 border-t border-[#eeeeec] dark:border-[#262626] px-4 py-3.5 sm:gap-3 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={() => setIsShareModalOpen(false)}
              className="cursor-pointer rounded-lg border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#18181b] px-4 py-2 text-xs font-medium text-[#16161a] dark:text-[#f5f5f5] transition-colors duration-150 hover:bg-[#fafaf9] dark:hover:bg-[#222226] sm:px-5 sm:py-2.5 sm:text-sm">
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#16161a] dark:bg-[#f5f5f5] px-5 py-2 text-xs font-semibold text-white dark:text-[#0a0a0a] shadow-[0_8px_24px_rgba(22,22,26,0.10)] transition-colors duration-150 hover:bg-[#2a2a2e] dark:hover:bg-[#e4e4e7] sm:px-6 sm:py-2.5 sm:text-sm">
              <Share2 className="size-4" aria-hidden="true" />
              Share
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  );
}
