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

import { fetchSearchedAndFilteredPdf } from "@/utils/fetchSearchedAndFilteredPdf";


export const PdfToolBar = ({
  setUrl,
  setPdf,
  userCredentials,
  loading,
  setLoading,
}) => {

  const [searchTerm, setSearchTerm] = useState("");

  const [debouncedSearchTerm, setDebouncedSearchTerm] =
    useState("");

  const [filter, setFilter] = useState("");


  // Existing loading states
  const isFetching = loading === "fetchingPdf";

  const isDebouncing = searchTerm !== debouncedSearchTerm;

  const isBusy =
    loading !== "" &&
    loading !== "fetchedPdf" &&
    loading !== "fetchingPdf";


  // Existing debounce functionality
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000);

    return () => clearTimeout(handler);
  }, [searchTerm]);


  // // Existing search functionality
  // useEffect(() => {
  //   const handleSearch = async () => {
  //     setLoading("fetchingPdf");

  //     try {
  //       const res = await searchPdf(
  //         debouncedSearchTerm
  //       );

  //       if (res.success) {
  //         if (res.data?.data?.length > 0) {
  //           setPdf(res.data.data);
  //         } else {
  //           setPdf([]);
  //         }
  //       } else {
  //         toast.error(res.error);
  //       }
  //     } catch (error) {
  //       toast.error("Unable to search PDF documents.");
  //     } finally {
  //       setLoading("fetchedPdf");
  //     }
  //   };

  //   userCredentials._id && handleSearch();

  // }, [debouncedSearchTerm]);


  // // Existing filter functionality
  // useEffect(() => {
  //   const handleFilter = async () => {
  //     setLoading("fetchingPdf");

  //     try {
  //       const res = await fetchFilteredPdf(
  //         filter
  //       );

  //       if (res.success) {
  //         if (res.data?.data?.length > 0) {
  //           setPdf(res.data.data);
  //         } else {
  //           setPdf([]);
  //         }
  //       } else {
  //         toast.error(res.error + " from filter");
  //       }
  //     } catch (error) {
  //       toast.error("Unable to filter PDF documents.");
  //     } finally {
  //       setLoading("fetchedPdf");
  //     }
  //   };

  //   userCredentials._id && handleFilter();

  // }, [filter]);

  // Combined search and filter functionality
useEffect(() => {
  if (!userCredentials?._id) return;

  let cancelled = false;

  const handleSearchAndFilter = async () => {
    setLoading("fetchingPdf");

    try {
      const res = await fetchSearchedAndFilteredPdf(
        debouncedSearchTerm,
        filter
      );

      if (!res.success) {
        throw new Error(res.error || "Unable to fetch PDF documents.");
      }

      if (!cancelled) {
        setPdf(res.data?.data || []);
      }

    } catch (error) {
      if (!cancelled) {
        toast.error(
          error.message || "Unable to fetch PDF documents."
        );
      }

    } finally {
      if (!cancelled) {
        setLoading("fetchedPdf");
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
              aria-label="Search PDF documents"
              autoComplete="off"
              value={searchTerm}
              disabled={isBusy}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search documents..."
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
                aria-label="Filter PDF documents"
                value={filter}
                disabled={isBusy}
                onChange={(event) =>
                  setFilter(event.target.value)
                }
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


            {/* Existing shared upload component */}
            <div
              className="
                flex min-w-0 items-center
                [&_button]:w-full
                xl:min-w-[170px]
              "
            >
              <UploadBtn
                setUrl={setUrl}
                type="pdf"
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
              className="
                mt-0.5 h-3.5 w-3.5 shrink-0
              "
            />

            <p className="text-xs leading-relaxed">
              Search by document title or filter
              your collection.
            </p>
          </div>


          {/* Search and filter status */}
          <div
            role="status"
            aria-live="polite"
            className="
              flex items-center gap-1.5
              text-xs
            "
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
                  Updating documents...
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
                PDF collection
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
};