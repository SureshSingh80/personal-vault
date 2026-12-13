"use client";

import React from "react";

import {
  ImagePlus,
  FileUp,
} from "lucide-react";

import { CldUploadButton } from "next-cloudinary";
import { toast } from "react-toastify";

const UploadBtn = ({ setUrl, type }) => {

  const isPdf = type === "pdf";

  // Existing allowed file formats
  const allowedFormats = isPdf
    ? ["pdf"]
    : ["jpg", "jpeg", "png", "webp", "gif"];

  // Dynamic icon and label
  const UploadIcon = isPdf ? FileUp : ImagePlus;

  const buttonLabel = isPdf
    ? "Upload PDF"
    : "Upload Image";

  return (
    <div className="w-full min-w-0">
      <CldUploadButton
        uploadPreset="personal_vault"

        aria-label={buttonLabel}
        title={buttonLabel}

        className="
          group relative
          flex h-12 w-full
          cursor-pointer
          items-center justify-center
          gap-2 overflow-hidden
          whitespace-nowrap
          rounded-xl
          border border-transparent
          bg-[#2DD4BF]
          px-5
          text-sm font-semibold
          text-[#07191E]
          shadow-lg shadow-[#2DD4BF]/10
          transition-all duration-200
          hover:bg-[#5EEAD4]
          hover:shadow-[#2DD4BF]/20
          active:scale-[0.98]
          active:bg-[#14B8A6]
          focus-visible:outline-2
          focus-visible:outline-offset-4
          focus-visible:outline-[#2DD4BF]
          disabled:cursor-not-allowed
          disabled:opacity-50
          motion-reduce:transform-none
          motion-reduce:transition-none
        "

        options={{
          resource_type: "auto",
          clientAllowedFormats: allowedFormats,
          multiple: false,
          maxFileSize: 10_000_000,
        }}

        onSuccess={(result) => {
          const url = result?.info?.secure_url;

          if (!url) {
            toast.error("Upload failed. Please try again.");
            return;
          }

          setUrl(url);
        }}

        onError={(error) => {
          toast.error(
            error?.status
              ? `Upload failed (${error.status}).`
              : "Upload failed. Please try again."
          );
        }}
      >
        {/* Subtle hover highlight */}
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            bg-gradient-to-r
            from-transparent
            via-white/15
            to-transparent
            opacity-0
            transition-opacity duration-300
            group-hover:opacity-100
            motion-reduce:transition-none
          "
        />

        {/* Button content */}
        <span
          className="
            relative z-10
            flex items-center
            justify-center gap-2
            select-none
          "
        >
          <UploadIcon
            aria-hidden="true"
            className="
              h-[19px] w-[19px]
              shrink-0
              transition-transform duration-200
              group-hover:-translate-y-0.5
              motion-reduce:transform-none
            "
            strokeWidth={2}
          />

          <span>{buttonLabel}</span>
        </span>
      </CldUploadButton>
    </div>
  );
};

export default UploadBtn;