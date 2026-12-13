"use client";

import React, { useState } from "react";

import {
  ImageIcon,
  Maximize2,
  ImageOff,
  Loader2,
} from "lucide-react";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function ImageWithModal({
  src,
  alt = "Image preview",
  thumbClass = "h-full w-full object-contain",
}) {
  const [open, setOpen] = useState(false);

  const [thumbnailStatus, setThumbnailStatus] =
    useState("loading");

  const [previewStatus, setPreviewStatus] =
    useState("loading");


  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      setPreviewStatus("loading");
    }

    setOpen(nextOpen);
  };


  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
    >
      {/* Accessible thumbnail trigger */}
    <DialogTrigger
          type="button"
          aria-label={`Preview ${alt}`}
          title="Click to preview image"
          className="
            group/preview relative
            flex h-full w-full min-w-0
            cursor-zoom-in
            items-center justify-center
            overflow-hidden
            bg-[#07191E]
            outline-none
            focus-visible:ring-2
            focus-visible:ring-inset
            focus-visible:ring-[#2DD4BF]
          "
        >
          {/* Thumbnail loading skeleton */}
          {thumbnailStatus === "loading" && src && (
            <span
              className="
                pointer-events-none
                absolute inset-0
                flex animate-pulse
                items-center justify-center
                bg-[#17343B]
                motion-reduce:animate-none
              "
            >
              <ImageIcon
                className="
                  h-10 w-10 text-[#94B8BC]/30
                "
                strokeWidth={1.3}
              />
            </span>
          )}

          {/* Thumbnail error fallback */}
          {thumbnailStatus === "error" || !src ? (
            <span
              className="
                flex h-full min-h-32 w-full
                flex-col items-center justify-center
                gap-2 bg-[#10282E] p-4
              "
            >
              <ImageOff
                className="
                  h-8 w-8 text-[#94B8BC]/60
                "
                strokeWidth={1.5}
              />

              <span className="text-xs text-[#94B8BC]">
                Image unavailable
              </span>
            </span>
          ) : (
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              onLoad={() =>
                setThumbnailStatus("loaded")
              }
              onError={() =>
                setThumbnailStatus("error")
              }
              className={`
                ${thumbClass}

                transition-opacity duration-300
                motion-reduce:transition-none

                ${
                  thumbnailStatus === "loaded"
                    ? "opacity-100"
                    : "opacity-0"
                }
              `}
            />
          )}

          {/* Preview hover overlay */}
          {thumbnailStatus === "loaded" && (
            <span
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-0
                flex items-center justify-center
                bg-black/20
                opacity-0
                transition-opacity duration-200
                group-hover/preview:opacity-100
                group-focus-visible/preview:opacity-100
                motion-reduce:transition-none
              "
            >
              <span
                className="
                  flex items-center gap-2
                  rounded-xl
                  border border-white/15
                  bg-[#07191E]/85
                  px-4 py-3
                  text-sm font-medium
                  text-[#F0FDFA]
                  shadow-xl
                  backdrop-blur-md
                "
              >
                <Maximize2
                  className="h-4 w-4 text-[#2DD4BF]"
                />

                Preview image
              </span>
            </span>
          )}
        </DialogTrigger>


      {/* Full image preview dialog */}
      <DialogContent
        className="
          z-[100]
          flex
          max-h-[94dvh]
          w-[calc(100%_-_1.5rem)]
          max-w-[1200px]
          flex-col gap-0
          overflow-hidden
          rounded-2xl
          border border-[#234047]
          bg-[#10282E]
          p-0
          text-[#F0FDFA]
          shadow-2xl shadow-black/50
          sm:w-[calc(100%_-_3rem)]
          sm:max-w-[1200px]

          [&>button]:rounded-lg
          [&>button]:text-[#94B8BC]
          [&>button]:transition-colors
          [&>button]:hover:bg-[#17343B]
          [&>button]:hover:text-[#2DD4BF]
        "
      >
        {/* Modal header */}
        <div
          className="
            flex shrink-0 items-center
            gap-3
            border-b border-[#234047]
            px-4 py-4 pr-14
            sm:px-6 sm:pr-16
          "
        >
          <div
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl
              border border-[#2DD4BF]/20
              bg-[#2DD4BF]/10
              sm:h-12 sm:w-12
            "
          >
            <ImageIcon
              className="
                h-5 w-5 text-[#2DD4BF]
                sm:h-6 sm:w-6
              "
            />
          </div>

          <div className="min-w-0 flex-1">
            <DialogTitle
              title={alt}
              className="
                truncate
                text-base font-semibold
                tracking-tight text-[#F0FDFA]
                sm:text-lg
              "
            >
              {alt}
            </DialogTitle>

            <DialogDescription
              className="
                mt-1 text-xs text-[#94B8BC]
              "
            >
              Image preview
            </DialogDescription>
          </div>
        </div>


        {/* Main image container */}
        <div
          className="
            relative flex
            h-[min(65dvh,780px)]
            min-h-0 w-full
            items-center justify-center
            overflow-hidden
            bg-[#07191E]
            p-3
            sm:h-[min(72dvh,850px)]
            sm:p-5
          "
          aria-busy={previewStatus === "loading" && Boolean(src)}
        >
          {/* Preview loading state */}
          {previewStatus === "loading" && src && (
            <div
              role="status"
              className="
                pointer-events-none
                absolute inset-0
                flex flex-col items-center
                justify-center gap-3
              "
            >
              <Loader2
                className="
                  h-8 w-8 animate-spin
                  text-[#2DD4BF]
                  motion-reduce:animate-none
                "
              />

              <p className="text-sm text-[#94B8BC]">
                Loading image...
              </p>
            </div>
          )}

          {/* Preview error state */}
          {previewStatus === "error" || !src ? (
            <div
              role="alert"
              className="
                flex flex-col items-center
                justify-center gap-3
                px-4 text-center
              "
            >
              <div
                className="
                  flex h-16 w-16
                  items-center justify-center
                  rounded-2xl
                  border border-[#234047]
                  bg-[#10282E]
                "
              >
                <ImageOff
                  className="
                    h-8 w-8 text-[#94B8BC]
                  "
                  strokeWidth={1.5}
                />
              </div>

              <p className="font-semibold text-[#F0FDFA]">
                Unable to load image
              </p>

              <p className="text-sm text-[#94B8BC]">
                Please close the preview and try again.
              </p>
            </div>
          ) : (
            <img
              src={src}
              alt={alt}
              draggable={false}
              onLoad={() =>
                setPreviewStatus("loaded")
              }
              onError={() =>
                setPreviewStatus("error")
              }
              className={`
                relative
                h-full w-full
                max-h-full max-w-full
                select-none object-contain

                transition-opacity duration-300
                motion-reduce:transition-none

                ${
                  previewStatus === "loaded"
                    ? "opacity-100"
                    : "opacity-0"
                }
              `}
            />
          )}
        </div>


        {/* Modal footer */}
        <div
          className="
            flex shrink-0 flex-wrap
            items-center justify-between
            gap-2
            border-t border-[#234047]
            px-4 py-3
            sm:px-6
          "
        >
          <div
            className="
              flex items-center gap-2
              text-xs text-[#94B8BC]
            "
          >
            <Maximize2 className="h-3.5 w-3.5" />

            Full image preview
          </div>

          <div
            className="
              hidden items-center gap-2
              text-xs text-[#94B8BC]
              sm:flex
            "
          >
            <span>Press</span>

            <kbd
              className="
                rounded-md
                border border-[#234047]
                bg-[#07191E]
                px-2 py-1
                font-mono text-[10px]
                text-[#F0FDFA]
              "
            >
              ESC
            </kbd>

            <span>to close</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}