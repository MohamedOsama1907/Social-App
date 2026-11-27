import axios from "axios";
import { useFormik } from "formik";
import { Link } from "react-router";
import {
  Image as ImageIcon,
  Smile,
  MapPin,
  X,
  LoaderCircle,
} from "lucide-react";
import * as yup from "yup";
import { UserContext } from "../Context/use.context";
import { useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

const MAX_TEXTAREA_HEIGHT = 180;

export default function CreatePostForm({ onPostCreated }) {
  const { token, userInfo } = useContext(UserContext);
  const [imagePreview, setImagePreview] = useState(null);
  const textareaRef = useRef(null);

  const createPostMutation = useMutation({
    mutationFn: async (formData) => {
      const { data } = await axios.request({
        url: "https://route-posts.routemisr.com/posts",
        headers: { Authorization: `Bearer ${token}` },
        method: "POST",
        data: formData,
      });
      return data;
    },
  });

  const schema = yup.object({
    body: yup.string().min(3, "body must be at least 3 characters"),
    image: yup
      .mixed()
      .nullable()
      .test("fileSize", "Image size must be less than 5 MB", (file) => {
        if (!file || file.size < 5 * 1024 * 1024) {
          return true;
        } else {
          return false;
        }
      })
      .test("fileType", "Image type must be PNG or JPEG or JPG", (file) => {
        if (
          !file ||
          ["image/png", "image/jpeg", "image/jpg"].includes(file.type)
        ) {
          return true;
        } else {
          return false;
        }
      }),
  });

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    handleReset,
    setFieldValue,
    resetForm,
    isSubmitting,
  } = useFormik({
    initialValues: {
      body: "",
      image: null,
    },
    validationSchema: schema,
    onSubmit: async function (values, { resetForm }) {
      try {
        const formData = new FormData();
        if (values.body) {
          formData.append("body", values.body);
        }
        if (values.image) {
          formData.append("image", values.image);
        }
        const data = await createPostMutation.mutateAsync(formData);
        if (data.success) {
          toast.success(data.message);
          await onPostCreated?.(true);
          resetForm();
          setImagePreview(null);
          setFieldValue("image", null);
        }
      } catch (error) {
        console.log({ error });
      }
    },
  });

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    const nextHeight = Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT);
    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY =
      textarea.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, [values.body]);

  return (
    <div className="w-full mx-auto mt-4 px-2 sm:px-4 lg:px-10 py-1">
      <article className="mx-auto w-full overflow-hidden rounded-2xl border border-[#e8e8e6] dark:border-[#262626] bg-white dark:bg-[#121212] shadow-[0_8px_24px_rgba(22,22,26,0.04)] dark:shadow-none transition-colors duration-150">
        <form onSubmit={handleSubmit} onReset={handleReset}>
          {/* Top: avatar + textarea */}
          <div className="flex items-start gap-3 px-4 py-4 sm:gap-3.5 sm:px-6 sm:py-5 lg:px-7">
            <Link to={"/my-profile"} title="my profile">
              <img
                loading="lazy"
                src={
                  userInfo?.photo
                    ? userInfo.photo
                    : "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                }
                alt={`${userInfo?.name || "User"}'s profile image`}
                className="size-10 shrink-0 rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10 sm:size-11"
              />
            </Link>

            <div className="min-w-0 flex-1">
              <textarea
                ref={textareaRef}
                id="postBody"
                name="body"
                rows={3}
                value={values.body}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="What's on your mind?"
                className="w-full resize-none rounded-xl border border-[#e8e8e6] dark:border-[#27272a] bg-[#fafaf9] dark:bg-[#18181b] px-3.5 py-3 text-sm text-[#16161a] dark:text-[#f5f5f5] placeholder:text-[#929298] dark:placeholder:text-[#71717a] outline-none transition-all duration-150 hover:border-[#d8d8d5] dark:hover:border-[#3f3f46] focus:border-[#16161a] dark:focus:border-[#3b82f6] focus:bg-white dark:focus:bg-[#18181b] focus:ring-1 focus:ring-[#3b82f6]/30 sm:text-base"
              />
              {errors.body && touched.body && (
                <p className="mt-1 text-[13px] text-[#dc2626] dark:text-[#ef4444] bg-transparent">
                  *{errors.body}
                </p>
              )}
            </div>
          </div>

          {imagePreview ? (
            <div className="relative mx-4 mb-5 overflow-hidden rounded-xl border border-[#e8e8e6] dark:border-[#27272a] bg-[#fafaf9] dark:bg-[#18181b] sm:mx-6 lg:mx-7">
              <img
                loading="lazy"
                src={imagePreview}
                alt="Upload preview"
                className="block max-h-105 w-full object-contain"
              />
              <button
                type="button"
                onClick={() => {
                  setImagePreview(null);
                  setFieldValue("image", null);
                }}
                aria-label="Remove image"
                className="cursor-pointer absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-[#16161a]/80 dark:bg-black/80 text-white backdrop-blur-sm transition-colors duration-150 hover:bg-[#16161a] dark:hover:bg-black">
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="postImage"
              className="mx-4 mb-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#d8d8d5] dark:border-[#2e2e34] bg-[#fafaf9] dark:bg-[#18181b]/50 px-3 py-6 text-center cursor-pointer hover:bg-[#f4f4f5] dark:hover:bg-[#1e1e24] transition-colors duration-150 sm:mx-6 sm:py-8 lg:mx-7">
              <input
                id="postImage"
                name="image"
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                className="hidden"
                onChange={(e) => {
                  const image = e.target.files[0];
                  if (!image) return;
                  setFieldValue("image", image);
                  const imageUrl = URL.createObjectURL(image);
                  setImagePreview(imageUrl);
                }}
              />
              <div className="mb-2.5 flex size-10 items-center justify-center rounded-full bg-[#f2f2f1] dark:bg-[#222226] sm:size-11">
                <ImageIcon
                  className="size-4.5 text-[#929298] dark:text-[#a1a1aa]"
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs font-medium text-[#16161a] dark:text-[#f5f5f5] sm:text-sm">
                Add photos to your post
              </p>
              <p className="mt-0.5 text-[11px] text-[#929298] dark:text-[#71717a] sm:text-xs">
                PNG, JPEG or JPG, up to 5 MB
              </p>
            </label>
          )}

          {errors.image && touched.image && (
            <p className="mx-4 mb-3 text-[13px] text-[#dc2626] dark:text-[#ef4444] sm:mx-6 lg:mx-7">
              *{errors.image}
            </p>
          )}

          {/* Footer: attachment icons + submit */}
          <footer className="px-4 py-3 sm:px-6 lg:px-7">
            <div className="flex items-center justify-between gap-3 border-t border-[#eeeeec] dark:border-[#262626] pt-3">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <label
                  htmlFor="postImage"
                  aria-label="Add photo"
                  className="flex size-9 items-center justify-center rounded-lg text-[#707078] dark:text-[#a1a1aa] hover:bg-[#f4f4f5] dark:hover:bg-[#1e1e22] hover:text-[#16161a] dark:hover:text-[#f5f5f5] transition-colors duration-150 cursor-pointer sm:size-10">
                  <ImageIcon className="size-4.5" aria-hidden="true" />
                </label>
                <button
                  type="button"
                  aria-label="Add emoji"
                  className="flex size-9 items-center justify-center rounded-lg text-[#707078] dark:text-[#a1a1aa] hover:bg-[#f4f4f5] dark:hover:bg-[#1e1e22] hover:text-[#16161a] dark:hover:text-[#f5f5f5] transition-colors duration-150 cursor-pointer sm:size-10">
                  <Smile className="size-4.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Add location"
                  className="hidden size-9 items-center justify-center rounded-lg text-[#707078] dark:text-[#a1a1aa] hover:bg-[#f4f4f5] dark:hover:bg-[#1e1e22] hover:text-[#16161a] dark:hover:text-[#f5f5f5] transition-colors duration-150 cursor-pointer sm:flex sm:size-10">
                  <MapPin className="size-4.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl bg-[#16161a] dark:bg-[#f5f5f5] px-5 py-2 text-xs font-semibold text-white dark:text-[#0a0a0a] shadow-xs transition-all duration-150 hover:bg-[#2a2a2e] dark:hover:bg-[#e4e4e7] active:scale-95 disabled:opacity-50 sm:px-6 sm:py-2.5 sm:text-sm">
                {isSubmitting ? (
                  <LoaderCircle className="size-4 animate-spin mx-auto block" />
                ) : (
                  "Post"
                )}
              </button>
            </div>
          </footer>
        </form>
      </article>
    </div>
  );
}
