"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  Trash2,
  X,
} from "lucide-react";

import DeleteAllPopUp from "./DeleteAllPopUp";
import { fetchSearchedAndFilteredKeyValue } from "@/utils/fetchSearchedAndFilteredKeyValue";

const SearchBar = ({
  setKeyValue,
  userCredentials,
  deleteAllPopUp,
  setDeleteAllPopUp,
  error,
  setError,
  setLoading,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] =
    useState("");

  const [filter, setFilter] = useState("");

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
  //     setLoading(true);

  //     try {
  //       const res = await searchKeyValue(
  //         debouncedSearchTerm
  //       );

  //       if (res.success) {
  //         if (res.data?.searchedItem?.length > 0) {
  //           setKeyValue(res.data.searchedItem);
  //         } else {
  //           setKeyValue([]);
  //         }
  //       } else {
  //         toast.error(res.error);
  //       }
  //     } catch (error) {
  //       toast.error("Unable to search secrets.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   userCredentials._id && handleSearch();
  // }, [debouncedSearchTerm]);

  // // Existing filter functionality
  // useEffect(() => {
  //   const handleFilter = async () => {
  //     setLoading(true);

  //     try {
  //       const res = await fetchFilteredData(          
  //         filter
  //       );

  //       if (res.success) {
  //         if (res.data?.data?.length > 0) {
  //           setKeyValue(res.data.data);
  //         } else {
  //           setKeyValue([]);
  //         }
  //       } else {
  //         toast.error(res.error + " from filter");
  //       }
  //     } catch (error) {
  //       toast.error("Unable to filter secrets.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   userCredentials._id && handleFilter();
  // }, [filter]);

  // Combined search and filter functionality
useEffect(() => {
  if (!userCredentials?._id) return;

  let cancelled = false;

  const handleSearchAndFilter = async () => {
    setLoading(true);

    try {
      const res = await fetchSearchedAndFilteredKeyValue(
        debouncedSearchTerm,
        filter
      );

      if (!res.success) {
        throw new Error(res.error || "Unable to fetch PDF documents.");
      }

      if (!cancelled) {
        setKeyValue(res.data?.data || []);
      }

    } catch (error) {
      if (!cancelled) {
        toast.error( error.message || "Unable to fetch secrets.");
      }

    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  handleSearchAndFilter();

  return () => {
    cancelled = true;
  };

}, [debouncedSearchTerm, filter, userCredentials?._id]);
  return (
    <>
      <div
        className="
          w-full rounded-2xl
          border border-[#234047]
          bg-[#10282E] p-3 sm:p-4
        "
      >
        <div
          className="
            flex flex-col gap-3
            xl:flex-row xl:items-center
          "
        >
          {/* Search input */}
          <div className="relative min-w-0 flex-1">
            <Search
              className="
                pointer-events-none absolute
                left-3.5 top-1/2 h-5 w-5
                -translate-y-1/2
                text-[#94B8BC]
              "
            />

            <input
              type="text"
              aria-label="Search secrets"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              placeholder="Search your secrets..."
              className="
                h-12 w-full rounded-xl
                border border-[#234047]
                bg-[#07191E] pl-11 pr-11
                text-sm text-[#F0FDFA]
                outline-none transition-all
                placeholder:text-[#94B8BC]/70
                focus:border-[#2DD4BF]/60
                focus:ring-2
                focus:ring-[#2DD4BF]/10
              "
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="
                  absolute right-3 top-1/2
                  -translate-y-1/2
                  cursor-pointer rounded-md p-1
                  text-[#94B8BC]
                  hover:bg-[#17343B]
                  hover:text-[#F0FDFA]
                "
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filter and delete controls */}
          <div
            className="
              grid grid-cols-1 gap-3
              min-[420px]:grid-cols-2
              xl:flex xl:items-center
            "
          >
            {/* Filter */}
            <div className="relative min-w-0">
              <SlidersHorizontal
                className="
                  pointer-events-none absolute
                  left-3.5 top-1/2 h-4 w-4
                  -translate-y-1/2
                  text-[#94B8BC]
                "
              />

              <select
                aria-label="Filter secrets"
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value)
                }
                className="
                  h-12 w-full cursor-pointer
                  appearance-none rounded-xl
                  border border-[#234047]
                  bg-[#07191E] pl-10 pr-10
                  text-sm text-[#F0FDFA]
                  outline-none transition-colors
                  [color-scheme:dark]
                  hover:border-[#507D80]
                  focus:border-[#2DD4BF]
                  xl:w-[200px]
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
                className="
                  pointer-events-none absolute
                  right-3.5 top-1/2 h-4 w-4
                  -translate-y-1/2
                  text-[#94B8BC]
                "
              />
            </div>

            {/* Delete all */}
            <button
              type="button"
              onClick={() => setDeleteAllPopUp(true)}
              className="
                flex h-12 w-full cursor-pointer
                items-center justify-center gap-2
                whitespace-nowrap rounded-xl
                border border-[#F87171]/20
                bg-[#F87171]/5 px-4
                text-sm font-medium text-[#F87171]
                transition-all duration-200
                hover:border-[#F87171]/40
                hover:bg-[#F87171]/10
                active:scale-[0.98]
                focus-visible:outline-2
                focus-visible:outline-[#F87171]
                xl:w-auto
              "
            >
              <Trash2 className="h-4 w-4" />

              Delete All
            </button>
          </div>
        </div>
      </div>

      <DeleteAllPopUp
        deleteAllPopUp={deleteAllPopUp}
        setDeleteAllPopUp={setDeleteAllPopUp}
        setKeyValue={setKeyValue}
        error={error}
        setError={setError}
        userCredentials={userCredentials}
      />
    </>
  );
};

export default SearchBar;