"use client";
import { createNewUser } from "@/utils/createNewUser";
import { searchKeyValue } from "@/utils/searchKeyValue";
import { useUser } from "@clerk/nextjs";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";

const SearchBar = ({ setKeyValue }) => {
  const { user, isLoaded } = useUser();
  const [userCredentials, setUserCredentials] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  useEffect(() => {
    const createAndFetchUser = async () => {
      const res = await createNewUser(user);
      console.log("credentials res = ", res);

      if (res.success) {
        let User = {
          _id: res.data.user._id,
          clerkId: res.data.user.clerkId,
          username: res.data.user.username,
          email: res.data.user.email,
          createdAt: res.data.user.createdAt,
        };
        setUserCredentials(User);
      } else {
        console.log("Error in creating or fetching user: ", res.error);
        toast.error(res.error);
      }
    };
    user && createAndFetchUser();
  }, [user]);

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
        else 
            setKeyValue([]);
      } else {
        toast.error(res.error);
      }
    };
    userCredentials._id && handleSearch();
  }, [debouncedSearchTerm]);

  return (
    <div className="flex justify-between items-center bg-white  left-5 right-5  text-white p-4 shadow-sm    gap-4  fixed       z-50  mt-18">
      {/* <ToastContainer/> */}
      {/* search div */}

      <div className="">
        <input
          className="border-2 border-gray-300 rounded-md px-2 py-1  focus:outline-none focus:border-blue-500 text-gray-500 left-18 relative"
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Type for Search..."
        />
      </div>
    </div>
  );
};

export default SearchBar;
