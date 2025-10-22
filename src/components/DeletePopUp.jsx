"use client";
import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import Loader from "@/components/Loader";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";
import { toast } from "react-toastify";
import { deleteKeyValue } from "@/utils/deleteKeyValue";
import { set } from "mongoose";

const DeletePopUp = ({
  deletePopUp,
  setDeletePopUp,
  setKeyValue,

  keyValueToDelete,
  setKeyValueToDelete,
  userCredentials,
  error,
  setError,
}) => {
  const [loading, setLoading] = useState(false);
  const [sheetDeleteState, setSheetDeleteState] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const res = await deleteKeyValue(
      userCredentials,
      keyValueToDelete,
      sheetDeleteState
    );
    console.log("res== ", res);
    if (res.success) {
      setDeletePopUp(false);
      setLoading(false);
    } else {
      setLoading(false);
      setError(res.error);
    }
  };

  // fetch data after each deletion
  useEffect(() => {
    const fetchUserData = async () => {
      const res = await fetchKeyValueWithUserId(userCredentials._id);
      console.log("res== ", res);
      if (res.success) setKeyValue(res.data.data);
      else toast.error(res.error);
    };
    userCredentials._id && !loading && fetchUserData();
  }, [loading]);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 flex justify-center items-center transition-all duration-500 text-black  ${
          deletePopUp
            ? "opacity-100 scale-100"
            : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <div
          className={`max-w-lg  bg-white rounded-xl shadow-lg p-8 flex flex-col items-center relative `}
        >
          <CloseIcon
            onClick={() => setDeletePopUp(false)}
            sx={{ fontSize: 25 }}
            className="mr-2 text-slate-700 cursor-pointer absolute top-4 right-4"
          />
          <h1 className="text-2xl font-bold mb-2 text-gray-800">Delete</h1>
          <p className="text-gray-600 mb-2 text-center">
            Are you sure to Delete this coupon ?
          </p>
          {/* checkbox for selecting options to save in sheet also using n8n */}
          <div className="flex justify-start items-center mb-4">
            <span>
              <input
                checked={sheetDeleteState}
                onChange={(e) => setSheetDeleteState(e.target.checked)}
                id="sheet"
                type="checkbox"
                className="relative right-6 w-4 h-4 cursor-pointer"
              />
            </span>
            <span>
              <label
                htmlFor="sheet"
                className="float-left ml-2 text-sm relative right-6"
              >
                Delete also from Google Sheet
              </label>
            </span>
          </div>
          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

          {/* choice for delete */}
          <div>
            <button
              onClick={handleDelete}
              className="bg-red-500 text-white py-2 px-4 rounded-md mr-2 cursor-pointer "
            >
              Delete
            </button>
            <button
              onClick={() => setDeletePopUp(false)}
              className="bg-slate-700 text-white py-2 px-4 rounded-md cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeletePopUp;
