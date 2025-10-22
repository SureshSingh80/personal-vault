import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { addKeyValue } from "@/utils/addKeyValue";
import { toast } from "react-toastify";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";

const AddKeyValuePopUp = ({
  addKeyValuePopUp,
  setAddKeyValuePopUp,
  setKeyValue,
  userCredentials,
  error,
  setError,
}) => {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [sheetSaveState, setSheetSaveState] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleAddKeyValue = async () => {
    if (!key || !value) {
      setError("Please enter key and value");
      return;
    }
    setLoading(true);
    setError(false);
    const res = await addKeyValue(key, value, sheetSaveState, userCredentials);
    console.log("res== ", res);
    if (res.success) {
      setAddKeyValuePopUp(false);
      setLoading(false);
      setKey("");
      setValue("");
    } else {
      setLoading(false);
      setError(res.error);
    }
  };

  // fetch data after each addition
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
    <div
      className={`fixed inset-0 z-50 flex justify-center items-center transition-all duration-500  ${
        addKeyValuePopUp
          ? "opacity-100 scale-100"
          : "opacity-0 scale-95 pointer-events-none"
      }`}
    >
      {/* creating a form */}
      <div
        className={`max-w-lg  bg-white rounded-xl shadow-lg p-8 flex flex-col items-center relative `}
      >
        <CloseIcon
          onClick={() => setAddKeyValuePopUp(false)}
          sx={{ fontSize: 25 }}
          className="mr-2 text-slate-700 cursor-pointer absolute top-4 right-4"
        />
        <h1 className="text-2xl font-bold mb-2 text-gray-800">Add </h1>
        <p className="text-gray-600 mb-6 text-center">
          Please Add Key and Value
        </p>
        <input
          type="text"
          placeholder="Enter Key"
          className="w-full p-2 border border-gray-300 rounded-md mb-4"
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
        <input
          type="text"
          placeholder="Enter Value"
          className="w-full p-2 border border-gray-300 rounded-md mb-4"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        {/* checkbox for selecting options to save in sheet also using n8n */}
        <div className="flex justify-start items-center mb-4">
          <span>
            <input
              checked={sheetSaveState}
              onChange={(e) => setSheetSaveState(e.target.checked)}
              id="sheetdata"
              type="checkbox"
              className="relative right-6 w-4 h-4 cursor-pointer"
            />
          </span>
          <span>
            <label
              htmlFor="sheetdata"
              className="float-left ml-2 text-sm relative right-6 "
            >
              Save in Google Sheet
            </label>
          </span>
        </div>
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
        <button
          onClick={handleAddKeyValue}
          className="bg-slate-700 text-white py-2 px-4 rounded-md mr-2 cursor-pointer w-full"
        >
          {loading ? <p>please wait...</p> : <p>Add and Save</p>}
        </button>
      </div>
    </div>
  );
};

export default AddKeyValuePopUp;
