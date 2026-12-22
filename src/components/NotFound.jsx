
"use client";

import React from "react";

import {
  ImageIcon,
  FileText,
  Folder,
  Upload,
  Info,
  Music,
  Video,
} from "lucide-react";

import {
  motion,
  MotionConfig,
} from "framer-motion";

const NotFound = ({ type }) => {

  // Dynamic configuration
  const configurations = {
    image: {
      icon: ImageIcon,
      title: "No images found",
      description:
        "Upload personal photos, identity documents and important images to your personal vault.",
      uploadLabel: "Upload Image",
      supportedFormats: ["JPG", "JPEG", "PNG", "WEBP", "GIF"],
      maxFileSize: "10 MB",
    },

    pdf: {
      icon: FileText,
      title: "No PDF documents found",
      description:
        "Upload certificates, reports and important PDF documents to your personal vault.",
      uploadLabel: "Upload PDF",
      supportedFormats: ["PDF"],
      maxFileSize: "10 MB",
    },

    audio: {
      icon: Music,
      title: "No audio files found",
      description:
        "Upload your important audio recordings, voice notes and music files to your personal vault.",
      uploadLabel: "Upload Audio",
      supportedFormats: ["MP3", "WAV", "OGG", "M4A", "AAC"],
      maxFileSize: "10 MB",
    },

    video: {
      icon: Video,
      title: "No video files found",
      description:
        "Upload your personal videos, memorable moments and important video recordings to your personal vault.",
      uploadLabel: "Upload Video",
      supportedFormats: ["MP4", "WEBM", "MOV", "AVI", "MKV"],
      maxFileSize: "50 MB",
    },
  };

  // Fallback configuration
  const config = configurations[type] || configurations.image;

  const MainIcon = config.icon;

  const {
    title,
    description,
    uploadLabel,
    supportedFormats,
    maxFileSize
  } = config;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="
          relative flex w-full min-w-0
          flex-col items-center justify-center
          overflow-hidden rounded-2xl
          px-4 py-10 text-center
          sm:px-8 sm:py-14
          lg:py-16
        "
      >
        {/* Subtle background glow */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute left-1/2 top-0
            h-64 w-64
            -translate-x-1/2
            rounded-full
            bg-[#2DD4BF]/5
            blur-[80px]
          "
        />

        {/* Dynamic vault illustration */}
        <div
          aria-hidden="true"
          className="
            relative mb-7
            flex h-[160px] w-full
            max-w-[220px]
            items-center justify-center
          "
        >
          {/* Outer decorative circle */}
          <div
            className="
              absolute h-[150px] w-[150px]
              rounded-full
              bg-[#2DD4BF]/[0.025]
            "
          />

          {/* Dashed orbit */}
          <div
            className="
              absolute h-[120px] w-[120px]
              rounded-full
              border border-dashed
              border-[#234047]
            "
          />

          {/* Main dynamic icon */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              duration: 0.4,
              delay: 0.1,
            }}
            className="
              relative z-10
              flex h-[88px] w-[88px]
              items-center justify-center
              rounded-full
              border border-[#2DD4BF]/20
              bg-[#17343B]
              shadow-xl shadow-[#2DD4BF]/5
            "
          >
            <MainIcon
              className="h-11 w-11 text-[#2DD4BF]"
              strokeWidth={1.5}
            />
          </motion.div>

          {/* Decorative folder icon */}
          <motion.div
            initial={{
              opacity: 0,
              x: -10,
              rotate: -20,
            }}
            animate={{
              opacity: 1,
              x: 0,
              rotate: -12,
            }}
            transition={{
              duration: 0.4,
              delay: 0.2,
            }}
            className="
              absolute left-3 top-7
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              border border-[#234047]
              bg-[#10282E]
              shadow-lg shadow-black/10
            "
          >
            <Folder
              className="h-5 w-5 text-[#94B8BC]"
              strokeWidth={1.7}
            />
          </motion.div>

          {/* Decorative upload icon */}
          <motion.div
            initial={{
              opacity: 0,
              x: 10,
              rotate: 20,
            }}
            animate={{
              opacity: 1,
              x: 0,
              rotate: 10,
            }}
            transition={{
              duration: 0.4,
              delay: 0.3,
            }}
            className="
              absolute bottom-6 right-3
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              border border-[#2DD4BF]/30
              bg-[#10282E]
              shadow-lg shadow-black/10
            "
          >
            <Upload
              className="h-5 w-5 text-[#2DD4BF]"
              strokeWidth={1.7}
            />
          </motion.div>

          {/* Decorative dots */}
          <span
            className="
              absolute right-10 top-3
              h-1.5 w-1.5 rounded-full
              bg-[#2DD4BF]/60
            "
          />

          <span
            className="
              absolute bottom-10 left-5
              h-1 w-1 rounded-full
              bg-[#2DD4BF]/40
            "
          />

          <span
            className="
              absolute bottom-1 right-20
              h-1 w-1 rounded-full
              bg-[#94B8BC]/40
            "
          />
        </div>

        {/* Empty-state content */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            delay: 0.15,
          }}
          className="
            relative w-full max-w-md
            space-y-3
          "
        >
          <h2
            className="
              text-xl font-bold
              tracking-tight
              text-[#F0FDFA]
              sm:text-2xl
            "
          >
            {title}
          </h2>

          <p
            className="
              mx-auto max-w-sm
              text-sm leading-relaxed
              text-[#94B8BC]
              sm:text-[15px]
            "
          >
            {description}
          </p>
        </motion.div>

        {/* Upload instruction */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.3,
            delay: 0.25,
          }}
          className="
            relative mt-5 flex
            items-center justify-center
            gap-2 text-sm
          "
        >
          <Upload
            aria-hidden="true"
            className="
              h-4 w-4 shrink-0
              text-[#2DD4BF]
            "
          />

          <p className="text-[#94B8BC]">
            Use{" "}
            <span
              className="
                font-semibold text-[#2DD4BF]
              "
            >
              {uploadLabel}
            </span>{" "}
            to get started.
          </p>
        </motion.div>

        {/* Supported file formats */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            delay: 0.3,
          }}
          className="
            relative mt-7
            w-full max-w-sm
            rounded-xl
            border border-[#234047]
            bg-[#07191E]/60
            p-4 sm:p-5
          "
        >
          {/* Formats heading */}
          <div
            className="
              mb-3 flex items-center
              justify-center gap-2
            "
          >
            <Info
              aria-hidden="true"
              className="
                h-3.5 w-3.5
                text-[#94B8BC]
              "
            />

            <p
              className="
                text-xs font-medium
                text-[#94B8BC]
              "
            >
              Supported file formats
            </p>
          </div>

          {/* Dynamic format labels */}
          <div
            className="
              flex flex-wrap
              items-center justify-center
              gap-2
            "
          >
            {supportedFormats.map((format) => (
              <span
                key={format}
                className="
                  rounded-md
                  border border-[#234047]
                  bg-[#17343B]
                  px-2.5 py-1
                  text-[11px] font-semibold
                  tracking-wide
                  text-[#94B8BC]
                "
              >
                {format}
              </span>
            ))}
          </div>

          {/* Maximum file size */}
          <p
            className="
              mt-3 text-xs
              text-[#94B8BC]
            "
          >
            Maximum file size:{" "}
            <span
              className="
                font-semibold text-[#F0FDFA]
              "
            >
              {maxFileSize}
            </span>
          </p>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
};

export default NotFound;
