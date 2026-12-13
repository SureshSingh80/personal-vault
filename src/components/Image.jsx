"use client";

import React, { useEffect, useState } from "react";

import {
  Images,
  ImageIcon,
  Download,
  Trash2,
  Pencil,
  Save,
  X,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  UploadCloud,
} from "lucide-react";

import {
  motion,
  MotionConfig,
} from "framer-motion";

import { toast } from "react-toastify";

import { addImage } from "@/utils/addImage";
import { fetchImageWithUserId } from "@/utils/fetchImageWithUserId";
import { deleteImage } from "@/utils/deleteImage";
import { editImage } from "@/utils/editImage";

import ImageWithModal from "./ImageWithModal";
import NotFound from "./NotFound";
import { ImageToolBar } from "./ImageToolBar";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";


// Responsive gallery layout
const galleryClassName = `
  grid grid-cols-1 gap-4
  min-[480px]:grid-cols-2
  xl:grid-cols-3
  min-[1600px]:grid-cols-4
  min-[1920px]:grid-cols-5
`;


// Reusable skeleton component
const ImageCardSkeleton = () => {
  return (
    <div
      className="
        overflow-hidden rounded-2xl
        border border-[#234047]
        bg-[#10282E]
      "
    >
      {/* Image skeleton */}
      <div
        className="
          flex aspect-[4/3]
          animate-pulse items-center
          justify-center bg-[#17343B]
          motion-reduce:animate-none
        "
      >
        <ImageIcon
          className="h-10 w-10 text-[#234047]"
          strokeWidth={1.2}
        />
      </div>

      {/* Description skeleton */}
      <div className="space-y-3 p-4">
        <div
          className="
            h-2.5 w-12 animate-pulse
            rounded-full bg-[#17343B]
            motion-reduce:animate-none
          "
        />

        <div
          className="
            h-4 w-3/4 animate-pulse
            rounded-md bg-[#17343B]
            motion-reduce:animate-none
          "
        />

        <div
          className="
            flex items-center justify-between
            border-t border-[#234047] pt-3
          "
        >
          <div
            className="
              h-3 w-20 animate-pulse
              rounded-full bg-[#17343B]
              motion-reduce:animate-none
            "
          />

          <div
            className="
              h-8 w-8 animate-pulse
              rounded-lg bg-[#17343B]
              motion-reduce:animate-none
            "
          />
        </div>
      </div>
    </div>
  );
};


// Reusable image action button
const ActionButton = ({
  children,
  onClick,
  label,
  danger = false,
  disabled = false,
  overlay = false,
}) => {
  return (
    <motion.button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      className={`
        flex h-10 w-10 shrink-0
        cursor-pointer items-center
        justify-center rounded-xl
        border transition-colors duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#2DD4BF]
        disabled:cursor-not-allowed
        disabled:opacity-50

        ${
          overlay
            ? `
              border-white/10
              bg-[#07191E]/90
              shadow-lg backdrop-blur-md
            `
            : `
              border-[#234047]
              bg-[#07191E]/60
            `
        }

        ${
          danger
            ? `
              text-[#F87171]
              hover:border-[#F87171]/30
              hover:bg-[#F87171]/15
            `
            : `
              text-[#94B8BC]
              hover:border-[#2DD4BF]/30
              hover:bg-[#17343B]
              hover:text-[#2DD4BF]
            `
        }
      `}
    >
      {children}
    </motion.button>
  );
};


const Image = ({
  images,
  setImages,
  userCredentials,
}) => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState("");

  const [editMode, setEditMode] = useState(null);

  // Temporary description for inline editing
  const [description, setDescription] = useState("");

  // UI state for deletion confirmation
  const [imageToDelete, setImageToDelete] =
    useState(null);

  // UI state for image download
  const [downloadingId, setDownloadingId] =
    useState(null);

  const isFetching = loading === "fetchingImages";

  const isUploading = loading === "uploadingImage";

  const isBusy =
    loading !== "" &&
    loading !== "fetchedImages";

  const isDeleting = Boolean(
    imageToDelete &&
    loading === imageToDelete._id
  );


  // Existing image upload functionality
  useEffect(() => {
    const uploadImage = async () => {
      setLoading("uploadingImage");

      try {
        const res = await addImage(
          url,
          userCredentials
        );

        if (!res.success) {
          toast.error(res.error);
        }
      } catch (error) {
        toast.error("Unable to upload image.");
      } finally {
        setLoading("");
      }
    };

    url && uploadImage();
  }, [url]);


  // Existing image fetching functionality
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading("fetchingImages");

      try {
        const res = await fetchImageWithUserId(
          userCredentials._id
        );

        if (res.success) {
          setImages(res?.data?.data);
        } else {
          toast.error(res.error);
        }
      } catch (error) {
        toast.error("Unable to fetch your images.");
      } finally {
        setLoading("fetchedImages");
      }
    };

    userCredentials._id &&
      !loading &&
      fetchUserData();
  }, [loading, userCredentials]);


  // Existing download functionality
  const handleDownload = async (
    url,
    description,
    id
  ) => {
    if (downloadingId) return;

    setDownloadingId(id);

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(
          "Network response was not ok"
        );
      }

      const blob = await response.blob();

      const link = document.createElement("a");

      link.href = URL.createObjectURL(blob);

      link.download = description
        ? description
        : "image.jpg";

      document.body.appendChild(link);

      link.click();
      link.remove();

      URL.revokeObjectURL(link.href);
    } catch (error) {
      toast.error("Failed to download image.");
    } finally {
      setDownloadingId(null);
    }
  };


  // Existing image deletion functionality
  const handleDelete = async (id, imageUrl) => {
    if (isBusy) return;

    setLoading(id);

    try {
      const parts = imageUrl.split("/");

      const fileWithExt = parts.pop();

      const publicId = fileWithExt.split(".")[0];

      const res = await deleteImage(
        userCredentials,
        id,
        publicId
      );

      if (res.success) {
        toast.success(res?.data?.message);

        setImageToDelete(null);
      } else {
        toast.error(res.error);
      }
    } catch (error) {
      toast.error("Unable to delete image.");
    } finally {
      setLoading("");
    }
  };


  // Start inline editing
  const handleStartEdit = (image) => {
    setEditMode(image._id);
    setDescription(image.description || "");
  };


  // Cancel inline editing
  const handleCancelEdit = () => {
    setEditMode(null);
    setDescription("");
  };


  // Existing image editing functionality
  const handleEdit = async (id, description) => {
    if (isBusy) return;

    if (!id || !description) {
      toast.error(
        "Please provide a valid description."
      );

      return;
    }

    setLoading("editingImage");

    try {
      const res = await editImage(
        userCredentials,
        id,
        description
      );

      if (res.success) {
        toast.success(res?.data?.message);

        setEditMode(null);
        setDescription("");
      } else {
        toast.error(res.error);
      }
    } catch (error) {
      toast.error(
        "Unable to update image description."
      );
    } finally {
      setLoading("");
    }
  };


  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          mx-auto w-full max-w-[1800px]
          min-w-0 px-4 py-7
          sm:px-6 sm:py-9
          lg:px-8 xl:px-10
        "
      >
        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="
            mb-7 flex flex-wrap
            items-center justify-between gap-4
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl
                border border-[#2DD4BF]/20
                bg-[#2DD4BF]/10
                sm:h-14 sm:w-14
              "
            >
              <Images
                className="
                  h-6 w-6 text-[#2DD4BF]
                  sm:h-7 sm:w-7
                "
              />
            </div>

            <div className="min-w-0">
              <h1
                className="
                  text-2xl font-bold
                  tracking-tight text-[#F0FDFA]
                  sm:text-3xl
                "
              >
                Image Vault
              </h1>

              <p
                className="
                  mt-1 text-sm leading-relaxed
                  text-[#94B8BC]
                "
              >
                Manage your personal images and
                visual documents.
              </p>
            </div>
          </div>

          <div
            className="
              hidden items-center gap-2
              rounded-full
              border border-[#234047]
              bg-[#10282E] px-3 py-2
              sm:flex
            "
          >
            <ShieldCheck
              className="h-4 w-4 text-[#2DD4BF]"
            />

            <span className="text-xs text-[#94B8BC]">
              Personal vault
            </span>
          </div>
        </motion.div>


        {/* Existing Image Toolbar */}
        <div className="relative w-full min-w-0">
          <ImageToolBar
            setUrl={setUrl}
            setImages={setImages}
            userCredentials={userCredentials}
            loading={loading}
            setLoading={setLoading}
          />
        </div>


        {/* Uploading status */}
        {isUploading && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="
              mt-5 flex items-center gap-3
              rounded-xl
              border border-[#2DD4BF]/20
              bg-[#2DD4BF]/5 p-4
            "
            role="status"
          >
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-lg bg-[#2DD4BF]/10
              "
            >
              <UploadCloud
                className="h-5 w-5 text-[#2DD4BF]"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="
                  text-sm font-semibold
                  text-[#F0FDFA]
                "
              >
                Uploading image...
              </p>

              <p className="mt-1 text-xs text-[#94B8BC]">
                Please wait while your image is saved.
              </p>
            </div>

            <Loader2
              className="
                h-5 w-5 shrink-0
                animate-spin text-[#2DD4BF]
                motion-reduce:animate-none
              "
            />
          </motion.div>
        )}


        {/* Gallery section */}
        <section
          className="mt-7"
          aria-busy={isFetching}
        >
          {/* Gallery heading */}
          <div
            className="
              mb-4 flex flex-wrap
              items-center justify-between gap-2
            "
          >
            <div className="flex items-center gap-2">
              <h2
                className="
                  text-lg font-semibold
                  tracking-tight text-[#F0FDFA]
                "
              >
                Saved images
              </h2>

              {!isFetching && (
                <span
                  className="
                    rounded-full
                    border border-[#234047]
                    bg-[#10282E]
                    px-2.5 py-1 text-xs
                    font-medium text-[#94B8BC]
                  "
                >
                  {images?.length || 0}
                </span>
              )}
            </div>

            <span
              className="
                hidden text-xs text-[#94B8BC]
                sm:block
              "
            >
              Select an image to preview
            </span>
          </div>


          {/* Image gallery skeleton */}
          {isFetching ? (
            <div
              className={galleryClassName}
              role="status"
              aria-label="Loading saved images"
            >
              {Array.from({ length: 8 }).map(
                (_, index) => (
                  <ImageCardSkeleton key={index} />
                )
              )}
            </div>
          ) : images && images.length > 0 ? (

            /* Responsive image gallery */
            <div className={galleryClassName}>
              {images.map((image, index) => (
                <motion.article
                  key={image._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(index * 0.035, 0.2),
                  }}
                  className="
                    group relative flex min-w-0
                    flex-col overflow-hidden
                    rounded-2xl
                    border border-[#234047]
                    bg-[#10282E]
                    transition-colors duration-300
                    hover:border-[#2DD4BF]/30
                  "
                >
                  {/* Image preview container */}
                  <div
                    className="
                      relative aspect-[4/3]
                      overflow-hidden
                      border-b border-[#234047]
                      bg-[#07191E]
                    "
                  >
                    {/* Existing image preview modal */}
                    <div
                      className="
                        h-full w-full
                        [&_img]:h-full
                        [&_img]:w-full
                        [&_img]:object-contain
                      "
                    >
                      <ImageWithModal
                        src={image?.imageUrl}
                        alt={
                          image?.description ||
                          "Uploaded image"
                        }
                      />
                    </div>

                    {/* Image action buttons */}
                    <div
                      className="
                        absolute right-3 top-3
                        z-10 flex items-center gap-2
                        opacity-100
                        transition-opacity duration-200
                        [@media(hover:hover)_and_(pointer:fine)]:opacity-0
                        group-hover:opacity-100
                        group-focus-within:opacity-100
                      "
                    >
                      {/* Download image */}
                      <ActionButton
                        overlay
                        label="Download image"
                        disabled={Boolean(downloadingId)}
                        onClick={() =>
                          handleDownload(
                            image?.imageUrl,
                            image?.description,
                            image._id
                          )
                        }
                      >
                        {downloadingId === image._id ? (
                          <Loader2
                            className="
                              h-[18px] w-[18px]
                              animate-spin
                              motion-reduce:animate-none
                            "
                          />
                        ) : (
                          <Download className="h-[18px] w-[18px]" />
                        )}
                      </ActionButton>

                      {/* Delete image */}
                      <ActionButton
                        overlay
                        danger
                        label="Delete image"
                        disabled={isBusy}
                        onClick={() =>
                          setImageToDelete(image)
                        }
                      >
                        {loading === image._id ? (
                          <Loader2
                            className="
                              h-[18px] w-[18px]
                              animate-spin
                              motion-reduce:animate-none
                            "
                          />
                        ) : (
                          <Trash2 className="h-[18px] w-[18px]" />
                        )}
                      </ActionButton>
                    </div>
                  </div>


                  {/* Image card footer */}
                  <div className="flex flex-1 flex-col p-4">
                    <p
                      className="
                        mb-2 text-[10px]
                        font-medium uppercase
                        tracking-[0.14em]
                        text-[#94B8BC]
                      "
                    >
                      Image description
                    </p>

                    {/* Inline editing mode */}
                    {editMode === image._id ? (
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();

                          handleEdit(
                            image._id,
                            description
                          );
                        }}
                        className="space-y-3"
                      >
                        <input
                          type="text"
                          autoFocus
                          aria-label="Image description"
                          placeholder="Enter description"
                          value={description}
                          disabled={isBusy}
                          onChange={(event) =>
                            setDescription(
                              event.target.value
                            )
                          }
                          onKeyDown={(event) => {
                            if (
                              event.key === "Escape" &&
                              !isBusy
                            ) {
                              handleCancelEdit();
                            }
                          }}
                          className="
                            h-11 w-full min-w-0
                            rounded-lg
                            border border-[#2DD4BF]/40
                            bg-[#07191E]
                            px-3 text-sm
                            text-[#F0FDFA]
                            outline-none
                            transition-colors
                            placeholder:text-[#94B8BC]/60
                            focus:border-[#2DD4BF]
                            focus:ring-2
                            focus:ring-[#2DD4BF]/10
                            disabled:opacity-60
                          "
                        />

                        {/* Editing actions */}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={handleCancelEdit}
                            className="
                              flex h-9 flex-1
                              cursor-pointer
                              items-center justify-center
                              gap-1.5 rounded-lg
                              border border-[#234047]
                              text-xs font-medium
                              text-[#94B8BC]
                              transition-colors
                              hover:bg-[#17343B]
                              hover:text-[#F0FDFA]
                              disabled:cursor-not-allowed
                              disabled:opacity-50
                            "
                          >
                            <X className="h-3.5 w-3.5" />

                            Cancel
                          </button>

                          <button
                            type="submit"
                            disabled={isBusy}
                            className="
                              flex h-9 flex-1
                              cursor-pointer
                              items-center justify-center
                              gap-1.5 rounded-lg
                              bg-[#2DD4BF]
                              text-xs font-semibold
                              text-[#07191E]
                              transition-colors
                              hover:bg-[#5EEAD4]
                              disabled:cursor-not-allowed
                              disabled:opacity-50
                            "
                          >
                            {loading === "editingImage" ? (
                              <Loader2
                                className="
                                  h-3.5 w-3.5
                                  animate-spin
                                  motion-reduce:animate-none
                                "
                              />
                            ) : (
                              <Save className="h-3.5 w-3.5" />
                            )}

                            {loading === "editingImage"
                              ? "Saving..."
                              : "Save"}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        {/* Saved description */}
                        <p
                          title={image?.description}
                          className="
                            min-h-6 break-words
                            text-sm font-semibold
                            leading-relaxed
                            text-[#F0FDFA]
                          "
                        >
                          {image?.description ||
                            "No description"}
                        </p>

                        {/* Card bottom actions */}
                        <div className="mt-auto pt-4">
                          <div
                            className="
                              flex items-center
                              justify-between gap-2
                              border-t border-[#234047]
                              pt-3
                            "
                          >
                            <div
                              className="
                                flex min-w-0
                                items-center gap-1.5
                              "
                            >
                              <ImageIcon
                                className="
                                  h-3.5 w-3.5 shrink-0
                                  text-[#94B8BC]
                                "
                              />

                              <span
                                className="
                                  text-xs
                                  text-[#94B8BC]
                                "
                              >
                                Saved image
                              </span>
                            </div>

                            <ActionButton
                              label="Edit description"
                              disabled={isBusy}
                              onClick={() =>
                                handleStartEdit(image)
                              }
                            >
                              <Pencil className="h-4 w-4" />
                            </ActionButton>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (

            /* Empty image vault */
            <div
              className="
                rounded-2xl
                border border-dashed
                border-[#234047]
                bg-[#10282E]/40
                p-4 sm:p-8
              "
            >
              <NotFound type="image" />
            </div>
          )}
        </section>


        {/* Image deletion confirmation */}
        <AlertDialog
          open={Boolean(imageToDelete)}
          onOpenChange={(open) => {
            if (!open && !isDeleting) {
              setImageToDelete(null);
            }
          }}
          asChild
        >
          <AlertDialogContent asChild
            onEscapeKeyDown={(event) => {
              if (isDeleting) {
                event.preventDefault();
              }
            }}
            className="
              z-[100]
              max-h-[90dvh]
              w-[calc(100%_-_2rem)]
              max-w-[460px]
              overflow-y-auto
              rounded-2xl
              border border-[#234047]
              bg-[#10282E]
              p-0 text-[#F0FDFA]
              shadow-2xl shadow-black/40
              sm:max-w-[460px]
            "
          >
            <AlertDialogHeader
            asChild
              className="
                relative w-full items-stretch
                space-y-3
                border-b border-[#234047]
                px-5 pb-5 pt-6
                text-left sm:px-7
              "
            >
              {/* Custom close button */}
              <button
                type="button"
                aria-label="Close confirmation"
                disabled={isDeleting}
                onClick={() => setImageToDelete(null)}
                className="
                  absolute right-4 top-4
                  flex h-9 w-9 cursor-pointer
                  items-center justify-center
                  rounded-lg text-[#94B8BC]
                  transition-colors
                  hover:bg-[#17343B]
                  hover:text-[#2DD4BF]
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                <X className="h-5 w-5" />
              </button>

              <div
                className="
                  flex h-12 w-12
                  items-center justify-center
                  rounded-xl
                  border border-[#F87171]/20
                  bg-[#F87171]/10
                "
              >
                <Trash2
                  className="h-6 w-6 text-[#F87171]"
                />
              </div>

              <AlertDialogTitle
                className="
                  text-xl font-bold
                  text-[#F0FDFA] sm:text-2xl
                "
                asChild
              >
                Delete image?
              </AlertDialogTitle>

              <AlertDialogDescription asChild
                className="
                  text-sm leading-relaxed
                  text-[#94B8BC]
                "
              >
                Are you sure you want to delete
                this image from your personal vault?
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-5 px-5 pb-6 sm:px-7">
              {/* Selected image description */}
              <div
                className="
                  flex items-center gap-3
                  rounded-xl
                  border border-[#234047]
                  bg-[#07191E] p-4
                "
              >
                <div
                  className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-lg bg-[#2DD4BF]/10
                  "
                >
                  <ImageIcon
                    className="h-5 w-5 text-[#2DD4BF]"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="
                      mb-1 text-[10px]
                      uppercase tracking-wider
                      text-[#94B8BC]
                    "
                  >
                    Image to delete
                  </p>

                  <p
                    className="
                      break-words text-sm
                      font-semibold text-[#F0FDFA]
                    "
                  >
                    {imageToDelete?.description ||
                      "Selected image"}
                  </p>
                </div>
              </div>

              {/* Warning */}
              <div
                className="
                  flex items-start gap-3
                  rounded-xl
                  border border-[#F87171]/20
                  bg-[#F87171]/5 p-4
                "
              >
                <AlertTriangle
                  className="
                    mt-0.5 h-5 w-5 shrink-0
                    text-[#F87171]
                  "
                />

                <div className="space-y-1">
                  <p
                    className="
                      text-sm font-semibold
                      text-[#F87171]
                    "
                  >
                    This action cannot be undone
                  </p>

                  <p
                    className="
                      text-xs leading-relaxed
                      text-[#94B8BC]
                    "
                  >
                    The selected image will be
                    removed from your vault.
                  </p>
                </div>
              </div>

              {/* Confirmation actions */}
              <div
                className="
                  flex flex-col-reverse gap-3
                  border-t border-[#234047] pt-5
                  min-[400px]:flex-row
                "
              >
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setImageToDelete(null)}
                  className="
                    flex h-12 flex-1 cursor-pointer
                    items-center justify-center
                    rounded-xl
                    border border-[#234047]
                    text-sm font-medium
                    text-[#94B8BC]
                    transition-colors
                    hover:bg-[#17343B]
                    hover:text-[#F0FDFA]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isBusy || !imageToDelete}
                  aria-busy={isDeleting}
                  onClick={() =>
                    handleDelete(
                      imageToDelete._id,
                      imageToDelete.imageUrl
                    )
                  }
                  className="
                    flex h-12 flex-[1.6]
                    cursor-pointer items-center
                    justify-center gap-2
                    rounded-xl bg-red-600 px-4
                    text-sm font-semibold text-white
                    transition-colors
                    hover:bg-red-700
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  {isDeleting ? (
                    <>
                      <Loader2
                        className="
                          h-4 w-4 animate-spin
                          motion-reduce:animate-none
                        "
                      />

                      Deleting image...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />

                      Delete Image
                    </>
                  )}
                </button>
              </div>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MotionConfig>
  );
};

export default Image;