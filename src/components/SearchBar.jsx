"use client";
import { createNewUser } from "@/utils/createNewUser";
import { searchKeyValue } from "@/utils/searchKeyValue";
import { useUser } from "@clerk/nextjs";
import { Trash } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import DeleteAllPopUp from "./DeleteAllPopUp";

const SearchBar = ({
  setKeyValue,
  userCredentials,
  deleteAllPopUp,
  setDeleteAllPopUp,
  error,
  setError,
}) => {
  // const [userCredentials, setUserCredentials] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    const handleSearch = async () => {
      const res = await searchKeyValue(userCredentials, debouncedSearchTerm);
      console.log("res= ", res);

      if (res.success) {
        if (res.data?.searchedItem?.length > 0)
          setKeyValue(res.data.searchedItem);
        else setKeyValue([]);
      } else {
        toast.error(res.error);
      }
    };
    userCredentials._id && handleSearch();
  }, [debouncedSearchTerm]);

  return (
    <>
      <div
        className={`flex justify-between items-center bg-white  left-5 right-5  text-white p-4 shadow-sm    gap-4  fixed       z-50  mt-18 `}
      >
        {/* <ToastContainer/> */}
        {/* search div */}

        <div className="">
          <input
            className="border-2 border-gray-300 rounded-md px-2 py-1  focus:outline-none focus:border-blue-500 text-gray-500  relative"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Type for Search..."
          />
        </div>
        {/* delete all button */}
        <div>
          <button
            onClick={() => setDeleteAllPopUp(true)}
            className="
              px-4 py-2 
              bg-slate-700 
              rounded-lg 
              hover:bg-slate-600 
              active:scale-95          /* makes button shrink a bit on click */
              active:bg-slate-800      /* darker color when pressed */
              font-bold 
              transition-all 
              duration-150 
              cursor-pointer 
              text-xs md:text-sm 
              flex 
              items-center             /* centers the icon and text vertically */
              sm:mr-1 md:mr-2"
          >
            {" "}
            <Trash className="w-[14px] h-[14px] md:w-[18px] md:h-[18px] mr-1 md:mr-2" />{" "}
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
