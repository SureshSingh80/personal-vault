
"use client";

import React, { useEffect, useState } from "react";

import {
  Search,
  X,
  SlidersHorizontal,
  ChevronDown,
  Loader2,
  Info,
} from "lucide-react";

import { motion, MotionConfig } from "framer-motion";

import UploadBtn from "./Upload";

import { toast } from "sonner";

import { fetchSearchedAndFilteredVideo } from "@/utils/fetchSearchedAndFilteredVideo";

export const VideoToolBar = ({
  setUrl,
  setVideo,
  userCredentials,
  loading,
  setLoading,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [filter, setFilter] = useState("");

  // Loading states
  const isFetching = loading === "fetchingVideo";

  const isDebouncing = searchTerm !== debouncedSearchTerm;

  const isBusy =
    loading !== "" &&
    loading !== "fetchedVideo" &&
    loading !== "fetchingVideo";

  // Search debounce: 1 second
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  // // Search videos
  // useEffect(() => {
  //   let cancelled = false;

  //   const handleSearch = async () => {
  //     setLoading("fetchingVideo");

  //     try {
  //       const res = await searchVideo(debouncedSearchTerm);

  //       if (cancelled) return;

  //       if (res.success) {
  //         setVideo(res.data?.data || []);
  //       } else {
  //         toast.error(res.error || "Unable to search videos.");
  //       }
  //     } catch (error) {
  //       if (!cancelled) {
  //         toast.error("Unable to search video files.");
  //       }
  //     } finally {
  //       if (!cancelled) {
  //         setLoading("fetchedVideo");
  //       }
  //     }
  //   };

  //   if (userCredentials?._id) {
  //     handleSearch();
  //   }

  //   return () => {
  //     cancelled = true;
  //   };
  // }, [debouncedSearchTerm, userCredentials?._id]);

  // // Filter videos
  // useEffect(() => {
  //   let cancelled = false;

  //   const handleFilter = async () => {
  //     setLoading("fetchingVideo");

  //     try {
  //       const res = await fetchFilteredVideo(filter);

  //       if (cancelled) return;

  //       if (res.success) {
  //         setVideo(res.data?.data || []);
  //       } else {
  //         toast.error(res.error || "Unable to filter videos.");
  //       }
  //     } catch (error) {
  //       if (!cancelled) {
  //         toast.error("Unable to filter video files.");
  //       }
  //     } finally {
  //       if (!cancelled) {
  //         setLoading("fetchedVideo");
  //       }
        

  //     }
  //   };

  //   if (userCredentials?._id) {
  //     handleFilter();
  //   }

  //   return () => {
  //     cancelled = true;
  //   };
  // }, [filter, userCredentials?._id]);

  // Combined search and filter videos
useEffect(() => {
  if (!userCredentials?._id) return;

  let cancelled = false;

  const handleSearchAndFilter = async () => {
    setLoading("fetchingVideo");

    try {
      const res = await fetchSearchedAndFilteredVideo(
        debouncedSearchTerm,
        filter
      );


      if (!res.success) {
        throw new Error(res.error || "Unable to fetch video files.");
      }

      if (!cancelled) {
        setVideo(res.data?.data || []);
      }

    } catch (error) {
      if (!cancelled) {
        toast.error(error.message || "Unable to fetch video files.");
      }

    } finally {
      if (!cancelled) {
        setLoading("fetchedVideo");
      }
    }
  };

  handleSearchAndFilter();

  return () => {
    cancelled = true;
  };

}, [debouncedSearchTerm, filter, userCredentials?._id]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="
          w-full min-w-0
          rounded-2xl
          border border-[#234047]
          bg-[#10282E]
          p-3 sm:p-4
        "
      >
        {/* Main toolbar controls */}
        <div
          className="
            flex flex-col gap-3
            xl:flex-row xl:items-center
          "
        >
          {/* Search input */}
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="
                pointer-events-none
                absolute left-4 top-1/2
                h-[18px] w-[18px]
                -translate-y-1/2
                text-[#94B8BC]
              "
            />

            <input
              type="text"
              aria-label="Search video files"
              autoComplete="off"
              value={searchTerm}
              disabled={isBusy}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search video files..."
              className="
                h-12 w-full min-w-0
                rounded-xl
                border border-[#234047]
                bg-[#07191E]
                pl-11 pr-20
                text-sm text-[#F0FDFA]
                outline-none
                transition-all duration-200
                placeholder:text-[#94B8BC]/70
                hover:border-[#94B8BC]/40
                focus:border-[#2DD4BF]/60
                focus:ring-2 focus:ring-[#2DD4BF]/10
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            />

            {/* Search loading and clear controls */}
            <div
              className="
                absolute right-3 top-1/2
                flex -translate-y-1/2
                items-center gap-2
              "
            >
              {(isDebouncing || isFetching) && (
                <Loader2
                  aria-hidden="true"
                  className="
                    h-4 w-4 animate-spin
                    text-[#2DD4BF]
                    motion-reduce:animate-none
                  "
                />
              )}

              {searchTerm && (
                <button
                  type="button"
                  title="Clear search"
                  aria-label="Clear search"
                  disabled={isBusy}
                  onClick={() => setSearchTerm("")}
                  className="
                    flex h-7 w-7
                    cursor-pointer
                    items-center justify-center
                    rounded-md
                    text-[#94B8BC]
                    transition-colors duration-200
                    hover:bg-[#17343B]
                    hover:text-[#2DD4BF]
                    focus-visible:outline-2
                    focus-visible:outline-[#2DD4BF]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Filter and upload controls */}
          <div
            className="
              grid grid-cols-1 gap-3
              min-[480px]:grid-cols-2
              xl:flex xl:shrink-0
              xl:items-center
            "
          >
            {/* Filter dropdown */}
            <div className="relative min-w-0">
              <SlidersHorizontal
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute left-4 top-1/2
                  h-4 w-4
                  -translate-y-1/2
                  text-[#94B8BC]
                "
              />

              <select
                aria-label="Filter video files"
                value={filter}
                disabled={isBusy}
                onChange={(event) => setFilter(event.target.value)}
                className="
                  h-12 w-full
                  cursor-pointer appearance-none
                  rounded-xl
                  border border-[#234047]
                  bg-[#07191E]
                  pl-11 pr-10
                  text-sm text-[#F0FDFA]
                  outline-none
                  transition-all duration-200
                  [color-scheme:dark]
                  hover:border-[#94B8BC]/40
                  focus:border-[#2DD4BF]/60
                  focus:ring-2 focus:ring-[#2DD4BF]/10
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  xl:w-[210px]
                "
              >
                <option value="" disabled>
                  Filter by
                </option>

                <option value="latest">
                  Latest Created
                </option>

                <option value="oldest">
                  Oldest Created
                </option>

                <option value="random">
                  Random
                </option>
              </select>

              <ChevronDown
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute right-4 top-1/2
                  h-4 w-4
                  -translate-y-1/2
                  text-[#94B8BC]
                "
              />
            </div>

            {/* Video upload button */}
            <div
              className="
                flex min-w-0 items-center
                [&_button]:w-full
                xl:min-w-[170px]
              "
            >
              <UploadBtn
                setUrl={setUrl}
                type="video"
              />
            </div>
          </div>
        </div>

        {/* Toolbar footer */}
        <div
          className="
            mt-3 flex flex-wrap
            items-center justify-between
            gap-x-4 gap-y-2
            border-t border-[#234047]
            pt-3
          "
        >
          {/* Helper text */}
          <div
            className="
              flex min-w-0
              items-start gap-2
              text-[#94B8BC]
            "
          >
            <Info
              aria-hidden="true"
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
            />

            <p className="text-xs leading-relaxed">
              Search by video title or filter your collection.
            </p>
          </div>

          {/* Search and filter status */}
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-1.5 text-xs"
          >
            {isDebouncing ? (
              <>
                <span
                  aria-hidden="true"
                  className="
                    h-1.5 w-1.5 rounded-full
                    bg-[#2DD4BF]
                    animate-pulse
                    motion-reduce:animate-none
                  "
                />

                <span className="text-[#2DD4BF]">
                  Waiting for input...
                </span>
              </>
            ) : isFetching ? (
              <>
                <Loader2
                  aria-hidden="true"
                  className="
                    h-3.5 w-3.5
                    animate-spin text-[#2DD4BF]
                    motion-reduce:animate-none
                  "
                />

                <span className="text-[#2DD4BF]">
                  Updating videos...
                </span>
              </>
            ) : filter ? (
              <span
                className="
                  rounded-md
                  border border-[#2DD4BF]/15
                  bg-[#2DD4BF]/5
                  px-2 py-1
                  text-[#2DD4BF]
                "
              >
                {filter === "latest"
                  ? "Latest first"
                  : filter === "oldest"
                  ? "Oldest first"
                  : "Random order"}
              </span>
            ) : (
              <span className="text-[#94B8BC]">
                Video collection
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
};
