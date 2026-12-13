"use client";

import React, { useEffect, useState } from "react";

import {
  FileText,
  Files,
  Download,
  Pencil,
  Save,
  Trash2,
  X,
  Loader2,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  UploadCloud,
} from "lucide-react";

import { motion, MotionConfig } from "framer-motion";
import { toast } from "react-toastify";

import { addPdf } from "@/utils/addPdf";
import { fetchPdfWithUserId } from "@/utils/fetchPdfWithUserId";
import { deletePdf } from "@/utils/deletePdf";
import { editPdf } from "@/utils/editPdf";

import NotFound from "./NotFound";
import { PdfToolBar } from "./PdfToolBar";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";


// Responsive PDF gallery
const galleryClassName = `
  grid grid-cols-1 gap-4
  min-[480px]:grid-cols-2
  xl:grid-cols-3
  min-[1600px]:grid-cols-4
  min-[1920px]:grid-cols-5
`;


// Reusable PDF illustration
const PdfIllustration = () => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 120"
      className="
        h-28 w-24
        transition-transform duration-300
        group-hover:scale-105
        motion-reduce:transform-none
      "
      fill="none"
    >
      <path
        d="M23 8H61L84 31V105C84 109 81 112 77 112H23C19 112 16 109 16 105V15C16 11 19 8 23 8Z"
        fill="#17343B"
        stroke="#F87171"
        strokeWidth="1.5"
      />

      <path
        d="M61 8V31H84"
        fill="#F87171"
        fillOpacity="0.15"
        stroke="#F87171"
        strokeWidth="1.5"
      />

      <path
        d="M29 46H70M29 55H70M29 64H56"
        stroke="#94B8BC"
        strokeOpacity="0.5"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <rect
        x="5"
        y="77"
        width="65"
        height="26"
        rx="6"
        fill="#F87171"
      />

      <text
        x="37.5"
        y="95"
        fill="#07191E"
        fontSize="15"
        fontWeight="700"
        textAnchor="middle"
      >
        PDF
      </text>
    </svg>
  );
};


// Reusable skeleton primitive
const Skeleton = ({ className = "" }) => (
  <div
    className={`
      animate-pulse rounded-md
      bg-[#17343B]
      motion-reduce:animate-none
      ${className}
    `}
  />
);


// PDF card skeleton
const PdfCardSkeleton = () => {
  return (
    <div
      className="
        overflow-hidden rounded-2xl
        border border-[#234047]
        bg-[#10282E]
      "
    >
      <div
        className="
          relative flex h-48
          items-center justify-center
          border-b border-[#234047]
          bg-[#0B2026]
        "
      >
        <Skeleton
          className="
            absolute left-4 top-4
            h-6 w-10
          "
        />

        <div className="absolute right-4 top-4 flex gap-2">
          <Skeleton className="h-9 w-9" />
          <Skeleton className="h-9 w-9" />
        </div>

        <Skeleton className="h-24 w-20 rounded-xl" />
      </div>

      <div className="space-y-3 p-4">
        <Skeleton className="h-2.5 w-24" />

        <Skeleton className="h-4 w-3/4" />

        <div className="space-y-2 border-t border-[#234047] pt-4">
          <Skeleton className="h-11 w-full rounded-xl" />

          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
};


// Reusable icon action button
const ActionButton = ({
  children,
  label,
  onClick,
  disabled = false,
  danger = false,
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
        border border-[#234047]
        bg-[#07191E]/80
        transition-colors duration-200

        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#2DD4BF]

        disabled:cursor-not-allowed
        disabled:opacity-50

        ${
          danger
            ? `
              text-[#F87171]
              hover:border-[#F87171]/30
              hover:bg-[#F87171]/10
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


const Pdf = ({
  pdf,
  setPdf,
  userCredentials,
}) => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState("");

  const [editMode, setEditMode] = useState(null);

  // Temporary title for editing
  const [draftTitle, setDraftTitle] = useState("");

  // Delete confirmation state
  const [pdfToDelete, setPdfToDelete] = useState(null);

  // Download loading state
  const [downloadingId, setDownloadingId] =
    useState(null);

  const isFetching = loading === "fetchingPdf";

  const isUploading = loading === "uploadingPdf";

  const isBusy =
    loading !== "" &&
    loading !== "fetchedPdf";

  const isDeleting = Boolean(
    pdfToDelete &&
    loading === pdfToDelete._id
  );


  // Existing PDF upload functionality
  useEffect(() => {
    const uploadPdf = async () => {
      setLoading("uploadingPdf");

      try {
        const res = await addPdf(
          url,
          userCredentials
        );

        if (res.success) {
          toast.success(res?.data?.message);
        } else {
          toast.error(res.error);
        }
      } catch (error) {
        toast.error("Unable to upload PDF.");
      } finally {
        setLoading("");
      }
    };

    url && uploadPdf();
  }, [url]);


  // Existing PDF fetching functionality
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading("fetchingPdf");

      try {
        const res = await fetchPdfWithUserId(
          userCredentials._id
        );

        if (res.success) {
          setPdf(res?.data?.data);
        } else {
          toast.error(res.error);
        }
      } catch (error) {
        toast.error("Unable to fetch PDF documents.");
      } finally {
        setLoading("fetchedPdf");
      }
    };

    userCredentials._id &&
      !loading &&
      fetchUserData();
  }, [loading, userCredentials]);


  // Existing PDF opening functionality
  const handleOpenPdf = (pdfUrl) => {
    if (!pdfUrl) {
      toast.error("PDF is unavailable.");
      return;
    }

    window.open(
      pdfUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };


  // Existing PDF download functionality
  const handleDownload = async (
    url,
    title,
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

      const objectUrl = URL.createObjectURL(blob);

      // Ensure downloaded filename has a PDF extension
      const fileName = title || "document";

      link.href = objectUrl;

      link.download = fileName
        .toLowerCase()
        .endsWith(".pdf")
        ? fileName
        : `${fileName}.pdf`;

      document.body.appendChild(link);

      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      toast.error("Failed to download PDF.");
    } finally {
      setDownloadingId(null);
    }
  };


  // Existing PDF deletion functionality
  const handleDelete = async (id, pdfUrl) => {
    if (isBusy) return;

    setLoading(id);

    try {
      const parts = pdfUrl.split("/");

      const fileWithExt = parts.pop();

      const publicId = fileWithExt.split(".")[0];

      const res = await deletePdf(
        userCredentials,
        id,
        publicId
      );

      if (res.success) {
        toast.success(res?.data?.message);

        setPdfToDelete(null);
      } else {
        toast.error(res.error);
      }
    } catch (error) {
      toast.error("Unable to delete PDF.");
    } finally {
      setLoading("");
    }
  };


  // Start title editing
  const handleStartEdit = (file) => {
    setEditMode(file._id);
    setDraftTitle(file.title || "");
  };


  // Cancel title editing
  const handleCancelEdit = () => {
    setEditMode(null);
    setDraftTitle("");
  };


  // Existing PDF editing functionality
  const handleEdit = async (id, title) => {
    if (isBusy) return;

    if (!id || !title.trim()) {
      toast.error("Please provide a valid title.");
      return;
    }

    setLoading("editingPdf");

    try {
      const res = await editPdf(
        userCredentials,
        id,
        title
      );

      if (res.success) {
        toast.success(res?.data?.message);

        setEditMode(null);
        setDraftTitle("");
      } else {
        toast.error(res.error);
      }
    } catch (error) {
      toast.error("Unable to update PDF title.");
    } finally {
      setLoading("");
    }
  };


  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          mx-auto w-full min-w-0
          max-w-[1800px]
          px-4 py-7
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
              <Files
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
                PDF Documents
              </h1>

              <p
                className="
                  mt-1 text-sm leading-relaxed
                  text-[#94B8BC]
                "
              >
                Manage your important documents
                in one place.
              </p>
            </div>
          </div>

          <div
            className="
              hidden items-center gap-2
              rounded-full
              border border-[#234047]
              bg-[#10282E]
              px-3 py-2 sm:flex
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


        {/* Existing PDF toolbar */}
        <div className="relative w-full min-w-0">
          <PdfToolBar
            setUrl={setUrl}
            setPdf={setPdf}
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
            role="status"
            className="
              mt-5 flex items-center gap-3
              rounded-xl
              border border-[#2DD4BF]/20
              bg-[#2DD4BF]/5 p-4
            "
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
                Saving PDF document...
              </p>

              <p className="mt-1 text-xs text-[#94B8BC]">
                Please wait while your document
                is added to your vault.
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


        {/* PDF gallery */}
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
                Saved documents
              </h2>

              {!isFetching && (
                <span
                  className="
                    rounded-full
                    border border-[#234047]
                    bg-[#10282E]
                    px-2.5 py-1
                    text-xs font-medium
                    text-[#94B8BC]
                  "
                >
                  {pdf?.length || 0}
                </span>
              )}
            </div>

            <span
              className="
                hidden text-xs
                text-[#94B8BC] sm:block
              "
            >
              Open to view document
            </span>
          </div>


          {/* PDF loading skeletons */}
          {isFetching ? (
            <div
              className={galleryClassName}
              role="status"
              aria-label="Loading PDF documents"
            >
              {Array.from({ length: 8 }).map(
                (_, index) => (
                  <PdfCardSkeleton key={index} />
                )
              )}
            </div>
          ) : pdf && pdf.length > 0 ? (

            /* Responsive document cards */
            <div className={galleryClassName}>
              {pdf.map((file, index) => (
                <motion.article
                  key={file._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(
                      index * 0.035,
                      0.2
                    ),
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
                  {/* PDF illustration area */}
                  <div
                    className="
                      relative h-48
                      overflow-hidden
                      border-b border-[#234047]
                      bg-[#0B2026]
                    "
                  >
                    {/* Decorative background glow */}
                    <div
                      aria-hidden="true"
                      className="
                        pointer-events-none
                        absolute left-1/2 top-1/2
                        h-32 w-32
                        -translate-x-1/2
                        -translate-y-1/2
                        rounded-full
                        bg-[#F87171]/5
                        blur-[45px]
                      "
                    />

                    {/* File type label */}
                    <span
                      className="
                        absolute left-4 top-4 z-10
                        rounded-md
                        border border-[#F87171]/20
                        bg-[#F87171]/10
                        px-2 py-1
                        text-[10px] font-bold
                        tracking-wider
                        text-[#F87171]
                      "
                    >
                      PDF
                    </span>

                    {/* Edit and delete controls */}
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
                      <ActionButton
                        label="Edit document title"
                        disabled={
                          isBusy ||
                          editMode === file._id
                        }
                        onClick={() =>
                          handleStartEdit(file)
                        }
                      >
                        <Pencil className="h-4 w-4" />
                      </ActionButton>

                      <ActionButton
                        danger
                        label="Delete PDF"
                        disabled={isBusy}
                        onClick={() =>
                          setPdfToDelete(file)
                        }
                      >
                        {loading === file._id ? (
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

                    {/* Clickable PDF illustration */}
                    <button
                      type="button"
                      aria-label={`Open ${
                        file.title || "PDF document"
                      } in a new tab`}
                      title="Open PDF in a new tab"
                      onClick={() =>
                        handleOpenPdf(file.pdfUrl)
                      }
                      className="
                        relative flex h-full w-full
                        cursor-pointer
                        items-center justify-center
                        pt-5
                        focus-visible:outline-2
                        focus-visible:-outline-offset-2
                        focus-visible:outline-[#2DD4BF]
                      "
                    >
                      <PdfIllustration />
                    </button>
                  </div>


                  {/* Document card content */}
                  <div className="flex flex-1 flex-col p-4">
                    <p
                      className="
                        mb-2 text-[10px]
                        font-medium uppercase
                        tracking-[0.14em]
                        text-[#94B8BC]
                      "
                    >
                      Document title
                    </p>

                    {/* Inline title editing */}
                    {editMode === file._id ? (
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();

                          handleEdit(
                            file._id,
                            draftTitle
                          );
                        }}
                        className="space-y-3"
                      >
                        <input
                          type="text"
                          autoFocus
                          aria-label="Document title"
                          value={draftTitle}
                          disabled={isBusy}
                          placeholder="Enter document title"
                          onChange={(event) =>
                            setDraftTitle(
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

                        {/* Save and cancel actions */}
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
                            disabled={
                              isBusy ||
                              !draftTitle.trim()
                            }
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
                            {loading === "editingPdf" ? (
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

                            {loading === "editingPdf"
                              ? "Saving..."
                              : "Save"}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p
                        title={file.title}
                        className="
                          min-h-6 break-words
                          text-sm font-semibold
                          leading-relaxed
                          text-[#F0FDFA]
                        "
                      >
                        {file.title ||
                          "No Title Provided"}
                      </p>
                    )}


                    {/* Document action footer */}
                    <div className="mt-auto pt-4">
                      <div
                        className="
                          space-y-2
                          border-t border-[#234047]
                          pt-4
                        "
                      >
                        {/* Open PDF */}
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() =>
                            handleOpenPdf(file.pdfUrl)
                          }
                          className="
                            flex h-11 w-full
                            cursor-pointer
                            items-center justify-center
                            gap-2 rounded-xl
                            bg-[#2DD4BF]
                            text-sm font-semibold
                            text-[#07191E]
                            transition-colors
                            hover:bg-[#5EEAD4]
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-[#2DD4BF]
                          "
                        >
                          <ExternalLink className="h-4 w-4" />

                          Open PDF
                        </motion.button>

                        {/* Download PDF */}
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          disabled={Boolean(downloadingId)}
                          onClick={() =>
                            handleDownload(
                              file.pdfUrl,
                              file.title,
                              file._id
                            )
                          }
                          className="
                            flex h-11 w-full
                            cursor-pointer
                            items-center justify-center
                            gap-2 rounded-xl
                            border border-[#234047]
                            bg-[#07191E]/60
                            text-sm font-medium
                            text-[#94B8BC]
                            transition-colors
                            hover:border-[#2DD4BF]/30
                            hover:bg-[#17343B]
                            hover:text-[#2DD4BF]
                            focus-visible:outline-2
                            focus-visible:outline-[#2DD4BF]
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                          "
                        >
                          {downloadingId === file._id ? (
                            <Loader2
                              className="
                                h-4 w-4 animate-spin
                                motion-reduce:animate-none
                              "
                            />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}

                          {downloadingId === file._id
                            ? "Downloading..."
                            : "Download"}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (

            /* Empty PDF collection */
            <div
              className="
                rounded-2xl
                border border-dashed
                border-[#234047]
                bg-[#10282E]/40
                p-4 sm:p-8
              "
            >
              <NotFound type="pdf" />
            </div>
          )}
        </section>


        {/* PDF deletion confirmation dialog */}
        <AlertDialog
          open={Boolean(pdfToDelete)}
          onOpenChange={(open) => {
            if (!open && !isDeleting) {
              setPdfToDelete(null);
            }
          }}
        >
          <AlertDialogContent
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
                onClick={() => setPdfToDelete(null)}
                className="
                  absolute right-4 top-4
                  flex h-9 w-9
                  cursor-pointer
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
              >
                Delete PDF document?
              </AlertDialogTitle>

              <AlertDialogDescription
                className="
                  text-sm leading-relaxed
                  text-[#94B8BC]
                "
              >
                Are you sure you want to delete
                this document from your vault?
              </AlertDialogDescription>
            </AlertDialogHeader>


            <div className="space-y-5 px-5 pb-6 sm:px-7">
              {/* Selected document */}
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
                    rounded-lg
                    bg-[#F87171]/10
                  "
                >
                  <FileText
                    className="h-5 w-5 text-[#F87171]"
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
                    Document to delete
                  </p>

                  <p
                    className="
                      break-words text-sm
                      font-semibold text-[#F0FDFA]
                    "
                  >
                    {pdfToDelete?.title ||
                      "Selected PDF document"}
                  </p>
                </div>
              </div>

              {/* Deletion warning */}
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
                    Confirm document deletion
                  </p>

                  <p
                    className="
                      text-xs leading-relaxed
                      text-[#94B8BC]
                    "
                  >
                    The selected PDF will be
                    removed from your vault.
                    Make sure you have a backup
                    if you need it later.
                  </p>
                </div>
              </div>

              {/* Confirmation buttons */}
              <div
                className="
                  flex flex-col-reverse gap-3
                  border-t border-[#234047]
                  pt-5
                  min-[400px]:flex-row
                "
              >
                <AlertDialogCancel
                  disabled={isDeleting}
                  className="
                    m-0 h-12 flex-1
                    cursor-pointer
                    rounded-xl
                    border border-[#234047]
                    bg-transparent
                    text-sm font-medium
                    text-[#94B8BC]
                    hover:bg-[#17343B]
                    hover:text-[#F0FDFA]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  Cancel
                </AlertDialogCancel>

                <button
                  type="button"
                  disabled={isBusy || !pdfToDelete}
                  aria-busy={isDeleting}
                  onClick={() =>
                    handleDelete(
                      pdfToDelete._id,
                      pdfToDelete.pdfUrl
                    )
                  }
                  className="
                    flex h-12 flex-[1.6]
                    cursor-pointer
                    items-center justify-center
                    gap-2 rounded-xl
                    bg-red-600 px-4
                    text-sm font-semibold
                    text-white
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

                      Deleting PDF...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />

                      Delete PDF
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

export default Pdf;