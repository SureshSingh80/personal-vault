
"use client";

import React, { useEffect, useRef, useState } from "react";

import {
  Music2,
  AudioLines,
  Download,
  Pencil,
  Save,
  Trash2,
  X,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  UploadCloud,
  Play,
  Pause,
  Clock3,
  Headphones,
} from "lucide-react";

import { motion, MotionConfig } from "framer-motion";
import { toast } from "sonner";

import { addAudio } from "@/utils/addAudio";
import { fetchAudioWithUserId } from "@/utils/fetchAudioWithUserId";
import { deleteAudio } from "@/utils/deleteAudio";
import { editAudio } from "@/utils/editAudio";

import { AudioToolBar } from "./AudioToolBar";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import NotFound from "./NotFound";


// --------------------------------------------------
// Responsive gallery
// --------------------------------------------------

const galleryClassName = `
  grid grid-cols-1 gap-4
  min-[480px]:grid-cols-2
  xl:grid-cols-3
  min-[1600px]:grid-cols-4
  min-[1920px]:grid-cols-5
`;


// --------------------------------------------------
// Helpers
// --------------------------------------------------

const formatDuration = (duration) => {
  const value = Number(duration);

  if (!Number.isFinite(value) || value < 0) {
    return "0:00";
  }

  const totalSeconds = Math.floor(value);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};


const formatFileSize = (bytes) => {
  const size = Number(bytes);

  if (!Number.isFinite(size) || size < 0) {
    return "Unknown size";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};


// --------------------------------------------------
// Skeleton
// --------------------------------------------------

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


const AudioCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-[#234047] bg-[#10282E]">
    <div className="relative flex h-48 items-center justify-center border-b border-[#234047] bg-[#0B2026]">
      <Skeleton className="absolute left-4 top-4 h-6 w-12" />
      <Skeleton className="h-24 w-24 rounded-full" />

      <div className="absolute right-4 top-4 flex gap-2">
        <Skeleton className="h-9 w-9" />
        <Skeleton className="h-9 w-9" />
      </div>
    </div>

    <div className="space-y-3 p-4">
      <Skeleton className="h-2.5 w-20" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-10 w-full rounded-xl" />
    </div>
  </div>
);


// --------------------------------------------------
// Action button
// --------------------------------------------------

const ActionButton = ({
  children,
  label,
  onClick,
  disabled = false,
  danger = false,
}) => (
  <motion.button
    type="button"
    title={label}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    whileTap={{ scale: 0.94 }}
    className={`
      flex h-10 w-10 shrink-0
      cursor-pointer items-center justify-center
      rounded-xl border border-[#234047]
      bg-[#07191E]/80
      transition-colors duration-200
      focus-visible:outline-2
      focus-visible:outline-offset-2
      focus-visible:outline-[#2DD4BF]
      disabled:cursor-not-allowed
      disabled:opacity-50

      ${
        danger
          ? "text-[#F87171] hover:border-[#F87171]/30 hover:bg-[#F87171]/10"
          : "text-[#94B8BC] hover:border-[#2DD4BF]/30 hover:bg-[#17343B] hover:text-[#2DD4BF]"
      }
    `}
  >
    {children}
  </motion.button>
);


// --------------------------------------------------
// Animated waveform
// --------------------------------------------------

const Waveform = ({ playing }) => {
  const bars = [
    12, 20, 15, 27, 18, 32, 22, 15, 28,
    18, 34, 22, 15, 27, 18, 31, 20, 13,
    25, 17, 30, 20, 14, 24,
  ];

  return (
    <div
      className="flex h-10 items-center justify-center gap-[3px]"
      aria-hidden="true"
    >
      {bars.map((height, index) => (
        <motion.span
          key={index}
          className="w-[3px] rounded-full bg-[#2DD4BF]"
          style={{ height }}
          animate={
            playing
              ? {
                  scaleY: [0.35, 1, 0.5, 0.85, 0.35],
                  opacity: [0.5, 1, 0.7, 1, 0.5],
                }
              : {
                  scaleY: 0.35,
                  opacity: 0.45,
                }
          }
          transition={
            playing
              ? {
                  duration: 0.8 + (index % 5) * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.025,
                }
              : {
                  duration: 0.25,
                }
          }
        />
      ))}
    </div>
  );
};


// --------------------------------------------------
// Custom audio player
// --------------------------------------------------

const CustomAudioPlayer = ({
  file,
  audioRefs,
  playerState,
  setPlayerState,
  durations,
  setDurations,
  togglePlayback,
  handleSeek,
}) => {
  const id = file._id;

  const isActive = playerState.id === id;
  const isPlaying = isActive && playerState.playing;

  const currentTime = isActive
    ? playerState.currentTime
    : 0;

  const duration =
    durations[id] ||
    (Number(file.duration) > 0 ? Number(file.duration) : 0);

  const progress =
    duration > 0
      ? Math.min((currentTime / duration) * 100, 100)
      : 0;

  const audioUrl = file.audioUrl;

  // metadata extraction and duration tracking
  const handleMetadata = (event) => {
    const element = event.currentTarget;
    const actualDuration = element.duration;

    if (
      Number.isFinite(actualDuration) &&
      actualDuration >= 0
    ) {
      setDurations((previous) => ({
        ...previous,
        [id]: actualDuration,
      }));

      if (playerState.id === id) {
        setPlayerState((previous) => ({
          ...previous,
          duration: actualDuration,
        }));
      }
    }
  };

  const handleTimeUpdate = (event) => {
    const element = event.currentTarget;

    if (playerState.id !== id) {
      return;
    }

    setPlayerState((previous) => ({
      ...previous,
      currentTime: element.currentTime,
      duration: Number.isFinite(element.duration)
        ? element.duration
        : previous.duration,
      playing: !element.paused,
    }));
  };

  const handleEnded = () => {
    setPlayerState((previous) => {
      if (previous.id !== id) {
        return previous;
      }

      return {
        ...previous,
        currentTime: 0,
        playing: false,
      };
    });

    const element = audioRefs.current[id];

    if (element) {
      element.currentTime = 0;
    }
  };

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-[#234047] bg-[#07191E] p-3">

      {/* Hidden native audio element */}
      {audioUrl ? (
        <audio
          ref={(element) => {
            if (element) {
              audioRefs.current[id] = element;
            } else {
              delete audioRefs.current[id];
            }
          }}
          src={audioUrl}
          preload="metadata"
          onLoadedMetadata={handleMetadata}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          onError={() => {
            // Playback errors are handled when the user presses play.
          }}
          className="hidden"
        />
      ) : (
        <p className="text-xs text-[#F87171]">
          Audio file is unavailable.
        </p>
      )}

      {audioUrl && (
        <>
          {/* Player top section */}
          <div className="flex items-center gap-3">

            <motion.button
              type="button"
              onClick={() => togglePlayback(id)}
              whileTap={{ scale: 0.9 }}
              aria-label={isPlaying ? "Pause audio" : "Play audio"}
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-full
                bg-[#2DD4BF] text-[#07191E]
                shadow-lg shadow-[#2DD4BF]/10
                transition-colors
                hover:bg-[#5EEAD4]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#2DD4BF]
              "
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </motion.button>

            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#94B8BC]">
                  {isPlaying ? "Now playing" : "Audio player"}
                </span>

                <Headphones className="h-3.5 w-3.5 text-[#2DD4BF]" />
              </div>

              <Waveform playing={isPlaying} />
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-3">

            <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#234047]">

              <motion.div
                className="
                  absolute left-0 top-0
                  h-full rounded-full
                  bg-gradient-to-r
                  from-[#0D9488] via-[#2DD4BF]
                  to-[#99F6E4]
                "
                animate={{ width: `${progress}%` }}
                transition={{
                  duration: 0.15,
                  ease: "linear",
                }}
              />

              <input
                type="range"
                min="0"
                max={duration > 0 ? duration : 1}
                step="0.1"
                value={Math.min(currentTime, duration || 0)}
                disabled={!duration}
                aria-label={`Seek ${file.title || "audio"}`}
                onChange={(event) =>
                  handleSeek(id, Number(event.target.value))
                }
                className="
                  absolute inset-0 z-10
                  h-full w-full cursor-pointer
                  opacity-0
                  disabled:cursor-not-allowed
                "
              />

              <motion.div
                className="
                  pointer-events-none absolute
                  top-1/2 h-3 w-3
                  -translate-y-1/2 rounded-full
                  border-2 border-[#07191E]
                  bg-[#99F6E4]
                  shadow-[0_0_8px_rgba(45,212,191,0.8)]
                "
                animate={{
                  left: `calc(${progress}% - 6px)`,
                }}
                transition={{ duration: 0.15 }}
              />
            </div>

            {/* Time labels */}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10px] font-medium tabular-nums text-[#2DD4BF]">
                {formatDuration(currentTime)}
              </span>

              <span className="text-[10px] tabular-nums text-[#94B8BC]">
                {duration > 0
                  ? formatDuration(duration)
                  : "--:--"}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};


// --------------------------------------------------
// Main Audio component
// --------------------------------------------------

const Audio = ({
  audio,
  setAudio,
  userCredentials,
}) => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState("");

  const [editMode, setEditMode] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");

  const [audioToDelete, setAudioToDelete] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  // Audio player references
  const audioRefs = useRef({});

  const [playerState, setPlayerState] = useState({
    id: null,
    currentTime: 0,
    duration: 0,
    playing: false,
  });

  const [durations, setDurations] = useState({});

  const isFetching = loading === "fetchingAudio";
  const isUploading = loading === "uploadingAudio";

  const isBusy =
    loading !== "" &&
    loading !== "fetchedAudio";

  const isDeleting = Boolean(
    audioToDelete &&
    loading === audioToDelete._id
  );


  // ------------------------------------------------
  // Upload audio
  // ------------------------------------------------

  useEffect(() => {
    if (!url) return;

    let cancelled = false;

    const uploadAudio = async () => {
      setLoading("uploadingAudio");

      try {
        const res = await addAudio(url);

        if (cancelled) return;

        if (res.success) {
          toast.success(
            res?.data?.message ||
            "Audio uploaded successfully."
          );
        } else {
          toast.error(
            res?.error ||
            "Unable to upload audio."
          );
        }
      } catch (error) {
        if (!cancelled) {
          toast.error("Unable to upload audio.");
        }
      } finally {
        if (!cancelled) {
          setUrl("");
          setLoading("");
        }
      }
    };

    uploadAudio();

    return () => {
      cancelled = true;
    };
  }, [url]);


  // ------------------------------------------------
  // Fetch audio
  // ------------------------------------------------

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading("fetchingAudio");

      try {
        const res = await fetchAudioWithUserId();

        if (res.success) {
          setAudio(res?.data?.data || []);
        } else {
          toast.error(
            res?.error ||
            "Unable to fetch audio files."
          );
        }
      } catch (error) {
        toast.error("Unable to fetch your audio files.");
      } finally {
        setLoading("fetchedAudio");
      }
    };

    if (userCredentials?._id && !loading) {
      fetchUserData();
    }
  }, [loading, userCredentials, setAudio]);


  // ------------------------------------------------
  // Stop playback on unmount
  // ------------------------------------------------

  useEffect(() => {
    return () => {
      Object.values(audioRefs.current).forEach((element) => {
        if (element) {
          element.pause();
        }
      });
    };
  }, []);


  // ------------------------------------------------
  // Play / Pause
  // ------------------------------------------------

  const togglePlayback = async (id) => {
    const target = audioRefs.current[id];

    if (!target) {
      toast.error("Audio player is unavailable.");
      return;
    }

    // Pause currently playing audio
    if (!target.paused) {
      target.pause();

      setPlayerState((previous) => ({
        ...previous,
        id,
        currentTime: target.currentTime,
        duration: Number.isFinite(target.duration)
          ? target.duration
          : previous.duration,
        playing: false,
      }));

      return;
    }

    // Stop other audio files
    Object.entries(audioRefs.current).forEach(([key, element]) => {
      if (key !== id && element && !element.paused) {
        element.pause();
      }
    });

    try {
      await target.play();

      setPlayerState({
        id,
        currentTime: target.currentTime || 0,
        duration: Number.isFinite(target.duration)
          ? target.duration
          : 0,
        playing: true,
      });
    } catch (error) {
      toast.error("Unable to play this audio file.");

      setPlayerState((previous) => ({
        ...previous,
        id,
        playing: false,
      }));
    }
  };


  // ------------------------------------------------
  // Seek audio
  // ------------------------------------------------

  const handleSeek = (id, time) => {
    const target = audioRefs.current[id];

    if (!target || !Number.isFinite(time)) return;

    const maxDuration = Number.isFinite(target.duration)
      ? target.duration
      : 0;

    if (maxDuration <= 0) return;

    const safeTime = Math.max(
      0,
      Math.min(time, maxDuration)
    );

    target.currentTime = safeTime;

    setPlayerState((previous) => ({
      ...previous,
      id,
      currentTime: safeTime,
      duration: maxDuration,
      playing: !target.paused,
    }));
  };


  // ------------------------------------------------
  // Download audio
  // ------------------------------------------------

  const handleDownload = async (
    audioUrl,
    title,
    id,
    format
  ) => {
    if (!audioUrl || downloadingId) return;

    setDownloadingId(id);

    let objectUrl;

    try {
      const response = await fetch(audioUrl);

      if (!response.ok) {
        throw new Error("Audio download failed.");
      }

      const blob = await response.blob();

      objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");

      const extension = String(format || "mp3")
        .replace(/^\./, "")
        .toLowerCase();

      const fileName = title?.trim() || "audio";

      const finalName = fileName
        .toLowerCase()
        .endsWith(`.${extension}`)
        ? fileName
        : `${fileName}.${extension}`;

      link.href = objectUrl;
      link.download = finalName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success("Audio download started.");
    } catch (error) {
      toast.error("Failed to download audio.");
    } finally {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

      setDownloadingId(null);
    }
  };


  // ------------------------------------------------
  // Delete audio
  // ------------------------------------------------

  const handleDelete = async (id) => {
    if (isBusy || !id) return;

    // Stop audio if it is currently playing
    const target = audioRefs.current[id];

    if (target) {
      target.pause();
    }

    setLoading(id);

    try {
      const res = await deleteAudio(id);

      if (res.success) {
        toast.success(
          res?.data?.message ||
          "Audio deleted successfully."
        );

        setAudioToDelete(null);

        setAudio((previous) =>
          previous.filter((item) => item._id !== id)
        );

        setDurations((previous) => {
          const updated = { ...previous };
          delete updated[id];
          return updated;
        });

        if (playerState.id === id) {
          setPlayerState({
            id: null,
            currentTime: 0,
            duration: 0,
            playing: false,
          });
        }
      } else {
        toast.error(
          res?.error ||
          "Unable to delete audio."
        );
      }
    } catch (error) {
      toast.error("Unable to delete audio.");
    } finally {
      setLoading("");
    }
  };


  // ------------------------------------------------
  // Edit title
  // ------------------------------------------------

  const handleStartEdit = (file) => {
    setEditMode(file._id);
    setDraftTitle(file.title || "");
  };


  const handleCancelEdit = () => {
    setEditMode(null);
    setDraftTitle("");
  };


  const handleEdit = async (id, title) => {
    if (isBusy) return;

    const trimmedTitle = title?.trim();

    if (!id || !trimmedTitle) {
      toast.error("Please provide a valid audio title.");
      return;
    }

    if (trimmedTitle.length > 200) {
      toast.error("Title cannot exceed 200 characters.");
      return;
    }

    setLoading("editingAudio");

    try {
      const res = await editAudio(id, trimmedTitle);

      if (res.success) {
        toast.success(
          res?.data?.message ||
          "Audio title updated successfully."
        );

        setAudio((previous) =>
          previous.map((item) =>
            item._id === id
              ? { ...item, title: trimmedTitle }
              : item
          )
        );

        setEditMode(null);
        setDraftTitle("");
      } else {
        toast.error(
          res?.error ||
          "Unable to update audio title."
        );
      }
    } catch (error) {
      toast.error("Unable to update audio title.");
    } finally {
      setLoading("");
    }
  };


  // ------------------------------------------------
  // UI
  // ------------------------------------------------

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
              <Music2 className="h-6 w-6 text-[#2DD4BF] sm:h-7 sm:w-7" />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-[#F0FDFA] sm:text-3xl">
                Audio Vault
              </h1>

              <p className="mt-1 text-sm leading-relaxed text-[#94B8BC]">
                Store, play and manage your audio files.
              </p>
            </div>

          </div>

          <div
            className="
              hidden items-center gap-2
              rounded-full border border-[#234047]
              bg-[#10282E] px-3 py-2 sm:flex
            "
          >
            <ShieldCheck className="h-4 w-4 text-[#2DD4BF]" />

            <span className="text-xs text-[#94B8BC]">
              Personal vault
            </span>
          </div>
        </motion.div>


        {/* Toolbar */}

        <div className="relative w-full min-w-0">
          <AudioToolBar
            setUrl={setUrl}
            setAudio={setAudio}
            userCredentials={userCredentials}
            loading={loading}
            setLoading={setLoading}
          />
        </div>


        {/* Upload status */}

        {isUploading && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="
              mt-5 flex items-center gap-3
              rounded-xl border border-[#2DD4BF]/20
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
              <UploadCloud className="h-5 w-5 text-[#2DD4BF]" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#F0FDFA]">
                Uploading audio...
              </p>

              <p className="mt-1 text-xs text-[#94B8BC]">
                Please wait while your audio is saved.
              </p>
            </div>

            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#2DD4BF]" />
          </motion.div>
        )}


        {/* Gallery */}

        <section className="mt-7" aria-busy={isFetching}>

          <div
            className="
              mb-4 flex flex-wrap
              items-center justify-between gap-2
            "
          >
            <div className="flex items-center gap-2">

              <h2 className="text-lg font-semibold tracking-tight text-[#F0FDFA]">
                Saved audio
              </h2>

              {!isFetching && (
                <span
                  className="
                    rounded-full border border-[#234047]
                    bg-[#10282E] px-2.5 py-1
                    text-xs font-medium text-[#94B8BC]
                  "
                >
                  {audio?.length || 0}
                </span>
              )}

            </div>

            <span className="hidden text-xs text-[#94B8BC] sm:block">
              Use the player to listen to your audio
            </span>
          </div>


          {/* Loading */}

          {isFetching ? (

            <div
              className={galleryClassName}
              role="status"
              aria-label="Loading audio files"
            >
              {Array.from({ length: 8 }).map((_, index) => (
                <AudioCardSkeleton key={index} />
              ))}
            </div>

          ) : audio && audio.length > 0 ? (

            <div className={galleryClassName}>

              {audio.map((file, index) => (

                <motion.article
                  key={file._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(index * 0.035, 0.2),
                  }}
                  className="
                    group relative flex min-w-0
                    flex-col overflow-hidden
                    rounded-2xl border border-[#234047]
                    bg-[#10282E]
                    transition-colors duration-300
                    hover:border-[#2DD4BF]/30
                  "
                >

                  {/* Artwork */}

                  <div
                    className="
                      relative flex h-48
                      items-center justify-center
                      overflow-hidden
                      border-b border-[#234047]
                      bg-[#0B2026]
                    "
                  >

                    <div
                      aria-hidden="true"
                      className="
                        pointer-events-none absolute
                        left-1/2 top-1/2 h-36 w-36
                        -translate-x-1/2 -translate-y-1/2
                        rounded-full bg-[#2DD4BF]/5
                        blur-[45px]
                      "
                    />

                    <span
                      className="
                        absolute left-4 top-4 z-10
                        rounded-md border border-[#2DD4BF]/20
                        bg-[#2DD4BF]/10 px-2 py-1
                        text-[10px] font-bold
                        tracking-wider text-[#2DD4BF]
                      "
                    >
                      AUDIO
                    </span>


                    {/* Edit / Delete */}

                    <div
                      className="
                        absolute right-3 top-3 z-10
                        flex items-center gap-2
                        opacity-100 transition-opacity
                        [@media(hover:hover)_and_(pointer:fine)]:opacity-0
                        group-hover:opacity-100
                        group-focus-within:opacity-100
                      "
                    >
                      <ActionButton
                        label="Edit audio title"
                        disabled={isBusy || editMode === file._id}
                        onClick={() => handleStartEdit(file)}
                      >
                        <Pencil className="h-4 w-4" />
                      </ActionButton>

                      <ActionButton
                        danger
                        label="Delete audio"
                        disabled={isBusy}
                        onClick={() => setAudioToDelete(file)}
                      >
                        {loading === file._id ? (
                          <Loader2 className="h-[18px] w-[18px] animate-spin" />
                        ) : (
                          <Trash2 className="h-[18px] w-[18px]" />
                        )}
                      </ActionButton>
                    </div>


                    {/* Animated artwork */}

                    <motion.div
                      animate={
                        playerState.id === file._id &&
                        playerState.playing
                          ? { scale: [1, 1.06, 1] }
                          : { scale: 1 }
                      }
                      transition={{
                        duration: 1.8,
                        repeat:
                          playerState.id === file._id &&
                          playerState.playing
                            ? Infinity
                            : 0,
                      }}
                      className="
                        flex h-24 w-24 items-center
                        justify-center rounded-full
                        border border-[#2DD4BF]/20
                        bg-[#10282E] shadow-xl
                        shadow-black/20
                      "
                    >
                      <AudioLines
                        className="h-12 w-12 text-[#2DD4BF]"
                        strokeWidth={1.4}
                      />
                    </motion.div>


                    <div
                      className="
                        absolute bottom-4 left-4
                        flex items-center gap-1.5
                        text-xs text-[#94B8BC]
                      "
                    >
                      <Music2 className="h-3.5 w-3.5" />
                      Audio file
                    </div>

                  </div>


                  {/* Card content */}

                  <div className="flex flex-1 flex-col p-4">

                    <p
                      className="
                        mb-2 text-[10px] font-medium
                        uppercase tracking-[0.14em]
                        text-[#94B8BC]
                      "
                    >
                      Audio title
                    </p>


                    {/* Title editing */}

                    {editMode === file._id ? (

                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          handleEdit(file._id, draftTitle);
                        }}
                        className="space-y-3"
                      >

                        <input
                          type="text"
                          autoFocus
                          maxLength={200}
                          aria-label="Audio title"
                          placeholder="Enter audio title"
                          value={draftTitle}
                          disabled={isBusy}
                          onChange={(event) =>
                            setDraftTitle(event.target.value)
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Escape" && !isBusy) {
                              handleCancelEdit();
                            }
                          }}
                          className="
                            h-11 w-full min-w-0
                            rounded-lg border border-[#2DD4BF]/40
                            bg-[#07191E] px-3 text-sm
                            text-[#F0FDFA] outline-none
                            placeholder:text-[#94B8BC]/60
                            focus:border-[#2DD4BF]
                            focus:ring-2 focus:ring-[#2DD4BF]/10
                            disabled:opacity-60
                          "
                        />

                        <div className="flex gap-2">

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={handleCancelEdit}
                            className="
                              flex h-9 flex-1 cursor-pointer
                              items-center justify-center gap-1.5
                              rounded-lg border border-[#234047]
                              text-xs font-medium text-[#94B8BC]
                              transition-colors hover:bg-[#17343B]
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
                              flex h-9 flex-1 cursor-pointer
                              items-center justify-center gap-1.5
                              rounded-lg bg-[#2DD4BF]
                              text-xs font-semibold text-[#07191E]
                              transition-colors hover:bg-[#5EEAD4]
                              disabled:cursor-not-allowed
                              disabled:opacity-50
                            "
                          >
                            {loading === "editingAudio" ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Save className="h-3.5 w-3.5" />
                            )}

                            {loading === "editingAudio"
                              ? "Saving..."
                              : "Save"}
                          </button>

                        </div>
                      </form>

                    ) : (

                      <>

                        <p
                          title={file?.title}
                          className="
                            min-h-6 break-words
                            text-sm font-semibold
                            leading-relaxed text-[#F0FDFA]
                          "
                        >
                          {file?.title || "Untitled audio"}
                        </p>


                        {/* Custom audio player */}

                        <CustomAudioPlayer
                          file={file}
                          audioRefs={audioRefs}
                          playerState={playerState}
                          setPlayerState={setPlayerState}
                          durations={durations}
                          setDurations={setDurations}
                          togglePlayback={togglePlayback}
                          handleSeek={handleSeek}
                        />


                        {/* Metadata */}

                        <div
                          className="
                            mt-4 flex flex-wrap
                            items-center justify-between gap-3
                            border-t border-[#234047] pt-3
                          "
                        >

                          <div className="flex min-w-0 items-center gap-1.5">
                            <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#94B8BC]" />

                            <span className="text-xs text-[#94B8BC]">
                              {formatDuration(
                                durations[file._id] ||
                                file?.duration
                              )}
                            </span>
                          </div>

                          <span className="text-xs text-[#94B8BC]">
                            {formatFileSize(file?.size)}
                          </span>

                          <ActionButton
                            label="Download audio"
                            disabled={
                              Boolean(downloadingId) ||
                              !file?.audioUrl
                            }
                            onClick={() =>
                              handleDownload(
                                file?.audioUrl,
                                file?.title,
                                file._id,
                                file?.format
                              )
                            }
                          >
                            {downloadingId === file._id ? (
                              <Loader2 className="h-[18px] w-[18px] animate-spin" />
                            ) : (
                              <Download className="h-[18px] w-[18px]" />
                            )}
                          </ActionButton>

                        </div>

                      </>
                    )}

                  </div>

                </motion.article>

              ))}

            </div>

          ) : (

            /* Empty audio vault */
            <div
              className="
                rounded-2xl
                border border-dashed
                border-[#234047]
                bg-[#10282E]/40
                p-4 sm:p-8
              "
            >
              <NotFound type="audio" />
            </div>

          )}

        </section>


        {/* Delete confirmation dialog */}

        <AlertDialog
          open={Boolean(audioToDelete)}
          onOpenChange={(open) => {
            if (!open && !isDeleting) {
              setAudioToDelete(null);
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
              z-[100] max-h-[90dvh]
              w-[calc(100%_-_2rem)] max-w-[460px]
              overflow-y-auto rounded-2xl
              border border-[#234047]
              bg-[#10282E] p-0 text-[#F0FDFA]
              shadow-2xl shadow-black/40
            "
          >

            <AlertDialogHeader
              className="
                relative w-full items-stretch
                space-y-3 border-b border-[#234047]
                px-5 pb-5 pt-6 text-left sm:px-7
              "
            >

              <button
                type="button"
                aria-label="Close confirmation"
                disabled={isDeleting}
                onClick={() => setAudioToDelete(null)}
                className="
                  absolute right-4 top-4
                  flex h-9 w-9 cursor-pointer
                  items-center justify-center
                  rounded-lg text-[#94B8BC]
                  transition-colors hover:bg-[#17343B]
                  hover:text-[#2DD4BF]
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                <X className="h-5 w-5" />
              </button>

              <div
                className="
                  flex h-12 w-12 items-center
                  justify-center rounded-xl
                  border border-[#F87171]/20
                  bg-[#F87171]/10
                "
              >
                <Trash2 className="h-6 w-6 text-[#F87171]" />
              </div>

              <AlertDialogTitle className="text-xl font-bold text-[#F0FDFA] sm:text-2xl">
                Delete audio file?
              </AlertDialogTitle>

              <AlertDialogDescription className="text-sm leading-relaxed text-[#94B8BC]">
                Are you sure you want to delete this audio from your personal vault?
              </AlertDialogDescription>

            </AlertDialogHeader>


            <div className="space-y-5 px-5 pb-6 sm:px-7">

              {/* Selected audio */}

              <div
                className="
                  flex items-center gap-3
                  rounded-xl border border-[#234047]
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
                  <Music2 className="h-5 w-5 text-[#2DD4BF]" />
                </div>

                <div className="min-w-0 flex-1">

                  <p className="mb-1 text-[10px] uppercase tracking-wider text-[#94B8BC]">
                    Audio to delete
                  </p>

                  <p className="break-words text-sm font-semibold text-[#F0FDFA]">
                    {audioToDelete?.title || "Selected audio"}
                  </p>

                </div>

              </div>


              {/* Warning */}

              <div
                className="
                  flex items-start gap-3
                  rounded-xl border border-[#F87171]/20
                  bg-[#F87171]/5 p-4
                "
              >

                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]" />

                <div className="space-y-1">

                  <p className="text-sm font-semibold text-[#F87171]">
                    This action cannot be undone
                  </p>

                  <p className="text-xs leading-relaxed text-[#94B8BC]">
                    The selected audio will be removed from your vault.
                  </p>

                </div>

              </div>


              {/* Confirmation buttons */}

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
                  onClick={() => setAudioToDelete(null)}
                  className="
                    flex h-12 flex-1 cursor-pointer
                    items-center justify-center
                    rounded-xl border border-[#234047]
                    text-sm font-medium text-[#94B8BC]
                    transition-colors hover:bg-[#17343B]
                    hover:text-[#F0FDFA]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isBusy || !audioToDelete}
                  aria-busy={isDeleting}
                  onClick={() => handleDelete(audioToDelete._id)}
                  className="
                    flex h-12 flex-[1.6]
                    cursor-pointer items-center
                    justify-center gap-2
                    rounded-xl bg-red-600 px-4
                    text-sm font-semibold text-white
                    transition-colors hover:bg-red-700
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >

                  {isDeleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Deleting audio...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Delete Audio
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

export default Audio;
