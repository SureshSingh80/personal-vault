"use client";
import { createNewUser } from "@/utils/createNewUser";
import { searchKeyValue } from "@/utils/searchKeyValue";
import { useUser } from "@clerk/nextjs";
import { Trash } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import DeleteAllPopUp from "./DeleteAllPopUp";
import { fetchFilteredData } from "@/utils/fetchFilteredData";

const SearchBar = ({
  setKeyValue,
  userCredentials,
  deleteAllPopUp,
  setDeleteAllPopUp,
  error,
  setError,
  setLoading
}) => {
  // const [userCredentials, setUserCredentials] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    const handleSearch = async () => {
      setLoading(true);
      const res = await searchKeyValue(userCredentials, debouncedSearchTerm);
      console.log("res= ", res);

      if (res.success) {
        if (res.data?.searchedItem?.length > 0)
          setKeyValue(res.data.searchedItem);
        else setKeyValue([]);
      } else {
        toast.error(res.error);
      }
      setLoading(false);
    };
    userCredentials._id && handleSearch();
  }, [debouncedSearchTerm]);

  useEffect(() => {
    const handleFilter = async () => {
      setLoading(true);
      const res = await fetchFilteredData(userCredentials, filter);
      console.log("res from filter= ", res);
      if (res.success) {
        if (res.data?.data?.length > 0) 
          setKeyValue(res.data.data);
        else 
          setKeyValue([]);
      } else {
        toast.error(res.error + "from filter");
      }
      setLoading(false);
    };

    userCredentials._id && handleFilter();
  }, [filter]);

  return (
    <>
      <div
        className="
          fixed left-5 right-5 z-50 mt-18
          bg-white shadow-sm p-4
          flex flex-col sm:flex-row sm:items-center sm:justify-between
          gap-3 sm:gap-4
        "
      >
        {/* Search Input */}
        <div className="w-full sm:w-auto">
          <input
            className="
            w-full sm:w-auto
            border-2 border-gray-300 rounded-md
            px-2 py-1
            focus:outline-none focus:border-blue-500
            text-gray-500
          "
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Type for Search..."
          />
        </div>

        {/* Filter Dropdown */}
        <div className="w-full sm:w-auto">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="
            w-full sm:w-auto
            border-2 border-gray-300 rounded-md
            px-4 py-2
            focus:outline-none focus:border-blue-500
            text-gray-500
          "
          >
            <option value="" disabled>
              Filter By
            </option>
            <option value="latest">Latest Created</option>
            <option value="oldest">Oldest Created</option>
            <option value="random">Random</option>
          </select>
        </div>

        {/* Delete All Button */}
        <div className="w-full sm:w-auto flex justify-end sm:justify-center">
          <button
            onClick={() => setDeleteAllPopUp(true)}
            className="
              w-full sm:w-auto
              px-4 py-2
              bg-slate-700 text-white font-bold
              rounded-lg
              hover:bg-slate-600
              active:bg-slate-800 active:scale-95
              transition-all duration-150
              text-xs md:text-sm
              flex items-center justify-center
            "
          >
            <Trash className="w-[14px] h-[14px] md:w-[18px] md:h-[18px] mr-2" />
            Delete All
          </button>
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
