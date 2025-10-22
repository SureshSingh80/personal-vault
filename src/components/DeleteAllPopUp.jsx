"use client";
import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { useUser } from "@clerk/nextjs";
import { deleteAllKeyValue } from "@/utils/deleteAllKeyValue";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";

const DeleteAllPopUp = ({
  deleteAllPopUp,
  setDeleteAllPopUp,
  setKeyValue,
  error,
  setError,
  userCredentials,
}) => {
  const { user, isLoaded } = useUser();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [email, setEmail] = useState("");
  const [matchedEmail, setMatchedEmail] = useState(false);
  const [loading,setLoading] = useState(false);

  const handleDeleteAll = async () => {
    setLoading(true);
    const res = await deleteAllKeyValue(userCredentials);
    console.log("res== ", res);
    if (res.success) {
      setDeleteAllPopUp(false);
    } else {
      setError(res.error);
    }
    setLoading(false);
    setEmail("");
    setMatchedEmail(false);
    setConfirmDelete(false);
  };

   // fetch data after each addition
    useEffect(() => {
      const fetchUserData = async () => {
        const res = await fetchKeyValueWithUserId(userCredentials._id);
        console.log("res== ", res);
        if (res.success)
           setKeyValue(res.data.data);
        else toast.error(res.error);
      };
      userCredentials._id && !loading && fetchUserData();
    }, [loading]);

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center items-center transition-all duration-500 text-black  ${
        deleteAllPopUp
          ? "opacity-100 scale-100"
          : "opacity-0 scale-95 pointer-events-none"
      }`}
    >
      <div
        className={`max-w-lg  bg-white rounded-xl shadow-lg p-8 flex flex-col items-center relative `}
      >
        <CloseIcon
          onClick={() => {
            setDeleteAllPopUp(false);
            setError("");
            setConfirmDelete(false);
            setEmail("");
            setMatchedEmail(false);
          }}
          sx={{ fontSize: 25 }}
          className="mr-2 text-slate-700 cursor-pointer absolute top-4 right-4"
        />
        <h1 className="text-2xl font-bold mb-2 text-gray-800">Delete</h1>
        <p className="text-gray-600 mb-2 text-center">
          Are you sure to Delete All Key Value Data ?
        </p>
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        {/* choice for delete */}
        <div>
          {!confirmDelete && (
            <>
              <button
                onClick={() => setConfirmDelete(true)}
                className="border border-red-500 text-red-500 py-1 px-3 active:scale-95  rounded-md mr-2 cursor-pointer ring-1 ring-red-300 hover:bg-red-500 hover:text-white transition"
              >
                Delete
              </button>

              <button
                onClick={() => {
                  setDeleteAllPopUp(false);
                  setError("");
                  setConfirmDelete(false);
                  setEmail("");
                  setMatchedEmail(false);
                }}
                className="border border-slate-700 text-slate-700 py-1 px-3 active:scale-95 rounded-md cursor-pointer ring-1 ring-slate-300 hover:bg-slate-700 hover:text-white transition"
              >
                Cancel
              </button>
            </>
          )}

          {/* input element for enter email for confirmation */}
          {confirmDelete && (
            <div>
              <p className="mt-2 text-gray-600">Enter email id to confirm</p>
              <input
                type="text"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMatchedEmail(
                    e.target.value === user.emailAddresses[0].emailAddress
                  );
                }}
                className=" border border-gray-300 rounded-md p-1 mt-2"
              />
              <button
                onClick={handleDeleteAll}
                className={`${
                  matchedEmail
                    ? "bg-red-500 hover:bg-red-600 ring-2 ring-red-400 text-white active:scale-95 active:bg-red-600  scale-105 shadow-md"
                    : "bg-gray-400 text-gray-200 cursor-not-allowed pointer-events-none"
                } py-1 px-3 rounded-md mt-2 cursor-pointer transition-all duration-200 ml-2`}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteAllPopUp;
