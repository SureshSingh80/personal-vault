import React, { useEffect } from "react";
import { useState } from "react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EditIcon from "@mui/icons-material/Edit";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import RemoveRedEyeOutlinedIcon from "@mui/icons-material/RemoveRedEyeOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import DoneOutlinedIcon from "@mui/icons-material/DoneOutlined";
import { format } from "date-fns";
import "../app/globals.css";
import DeletePopUp from "@/components/DeletePopUp";
import EditPopUp from "@/components/EditPopUp";
import { Plus } from "lucide-react";
import AddKeyValuePopUp from "@/components/AddKeyValuePopUp";
import NoKeyValueFound from "@/components/NoKeyValueFound";
import { copyToClipBoard } from "@/utils/copyToClipBoard";
import SearchBar from "./SearchBar";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";


const KeyValue = ({
  keyValue,
  setKeyValue,
  userCredentials,
 
}) => {
  const [showValue, setShowValue] = useState({});
  const [copied, setCopied] = useState({});
  const [editPopUp, setEditPopUp] = useState(false);
  const [keyValueToEdit, setKeyValueToEdit] = useState({});
  const [deletePopUp, setDeletePopUp] = useState(false);
  const [keyValueToDelete, setKeyValueToDelete] = useState({});
  const [addKeyValuePopUp, setAddKeyValuePopUp] = useState(false);
  const [error, setError] = useState(false);
  const [deleteAllPopUp, setDeleteAllPopUp] = useState(false);
  const [loading, setLoading] = useState(true);

  // copy function
  const handleCopy = (value, id) => {
    copyToClipBoard(value, id, setCopied);
  };

  useEffect(() => {
    const fetchUserData = async () => {
      const res = await fetchKeyValueWithUserId(userCredentials._id);
      console.log("res== ", res);

      if (res.success) {
        if (res?.data?.data) {
          //  console.log("res.data.data = ", res.data.data);
          setKeyValue(res.data.data);
        }
      } else {
        console.log("Error in fetching user data in API: ", res.error);
        toast.error(res.error);
      }
      setLoading(false);
    };

    userCredentials._id && fetchUserData();
  }, [userCredentials]);

  return (
    <>
    {/* for searching, filtering and deletion */}
      <SearchBar
        setKeyValue={setKeyValue}
        userCredentials={userCredentials}
        deleteAllPopUp={deleteAllPopUp}
        setDeleteAllPopUp={setDeleteAllPopUp}
        error={error}
        setError={setError}
        setLoading={setLoading}
      />
      {keyValue?.length > 0 && !loading ? (
        <div
          className={`w-full ${
            editPopUp || deletePopUp || addKeyValuePopUp ? "blur-sm" : ""
          }`}
        >
          {keyValue.map((item, index) => (
            <div
              key={item._id}
              className={`bg-white rounded-xl shadow-lg p-4 mx-4 my-2 flex   items-center justify-between relative key-value-items first:mt-58  sm:first:mt-36 last:mb-20 ${
                deleteAllPopUp ? "blur-sm" : ""
              }`}
            >
              <div className="key-container flex items-center justify-between gap-3 w-full sm:w-auto">
                <div className="w-6 h-8 flex items-center justify-center rounded-full bg-slate-600 text-white font-bold text-sm shadow-md relative">
                  {index + 1}
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900">{item.key}</p>
                  <p className="text-xs text-gray-500">
                    {format(new Date(item.createdAt), "dd MMM yyyy, hh:mm a")}
                  </p>
                </div>
              </div>

              <div className=" value-container">
                <input
                  type={showValue[item._id] ? "text" : "password"}
                  readOnly={true}
                  value={item.value}
                  className="border-none outline-none"
                />
                <button
                  onClick={() =>
                    setShowValue((prev) => ({
                      ...prev,
                      [item._id]: !prev[item._id],
                    }))
                  }
                  className="text-sm mr-4 ml-[-4] cursor-pointer"
                >
                  {showValue[item._id] ? (
                    <VisibilityOffOutlinedIcon sx={{ fontSize: 20 }} />
                  ) : (
                    <RemoveRedEyeOutlinedIcon sx={{ fontSize: 20 }} />
                  )}
                </button>
                {copied[item._id] ? (
                  <DoneOutlinedIcon sx={{ fontSize: 23 }} />
                ) : (
                  <ContentCopyIcon
                    sx={{ fontSize: 15 }}
                    onClick={() => handleCopy(item.value, item._id)}
                    className="mr-2 cursor-pointer text-xs font-extralight"
                  />
                )}
                <EditIcon
                  onClick={() => {
                    setEditPopUp(true);
                    setKeyValueToEdit(item);
                    setError(false);
                  }}
                  sx={{ fontSize: 20 }}
                  className=" cursor-pointer text-xs font-extralight mr-2 text-orange-400"
                />
                <DeleteForeverIcon
                  onClick={() => {
                    setDeletePopUp(true);
                    setKeyValueToDelete(item);
                    setError(false);
                  }}
                  sx={{ fontSize: 20 }}
                  className=" cursor-pointer text-xs font-extralight text-red-500"
                />
              </div>
            </div>
          ))}
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center h-screen w-full">
          <div className="w-12 h-12 border-4 border-slate-800 border-dotted rounded-full animate-spin"></div>
        </div>
      ) : (
        <NoKeyValueFound
          addKeyValuePopUp={addKeyValuePopUp}
          setAddKeyValuePopUp={setAddKeyValuePopUp}
        />
      )}

      <DeletePopUp
        deletePopUp={deletePopUp}
        setDeletePopUp={setDeletePopUp}
        setKeyValue={setKeyValue}
        keyValueToDelete={keyValueToDelete}
        setKeyValueToDelete={setKeyValueToDelete}
        userCredentials={userCredentials}
        error={error}
        setError={setError}
      />
      <EditPopUp
        editPopUp={editPopUp}
        setEditPopUp={setEditPopUp}
        setKeyValue={setKeyValue}
        keyValueToEdit={keyValueToEdit}
        setKeyValueToEdit={setKeyValueToEdit}
        userCredentials={userCredentials}
        error={error}
        setError={setError}
      />
      <AddKeyValuePopUp
        addKeyValuePopUp={addKeyValuePopUp}
        setAddKeyValuePopUp={setAddKeyValuePopUp}
        setKeyValue={setKeyValue}
        userCredentials={userCredentials}
        error={error}
        setError={setError}
      />

      {/* add button */}
      <div
        className={`fixed bottom-6 right-6 z-50  ${
          editPopUp || deletePopUp || addKeyValuePopUp ? "blur-sm" : ""
        } `}
      >
        {/* Ripple Effect */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="absolute w-12 h-12 rounded-full bg-slate-700 animate-ping opacity-75"></span>
        </div>
        <button
          onClick={() => {
            setAddKeyValuePopUp(true);
            setError(false);
          }}
          className="relative w-14 h-14 rounded-full bg-slate-700 text-white text-xl font-bold shadow-lg hover:bg-slate-600 transition duration-300 flex items-center justify-center"
        >
          <Plus size={24} />
        </button>
      </div>
    </>
  );
};

export default KeyValue;
