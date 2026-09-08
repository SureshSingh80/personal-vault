import React from "react";
import { UserButton } from "@clerk/nextjs";
import '../app/globals.css'

const Navbar = ({ setActiveKeyValue, setActiveImage, setActivePdf,activeTab,setActiveTab }) => {
  return (
    <div className="flex justify-between items-center bg-slate-800 text-white p-4 shadow-sm gap-4 h-16 w-full fixed z-50">
      <div className="flex justify-center items-center ml-4 gap-2">
        {/* KeyValue */}
        <button
          onClick={() => {
            setActiveKeyValue(true);
            setActiveImage(false);
            setActivePdf(false);
            setActiveTab("keyValue");
          }}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all duration-200 cursor-pointer text-sm
            ${activeTab === "keyValue"
              ? "bg-white text-slate-800 shadow-inner scale-105"
              : "bg-slate-700 hover:bg-slate-600"
            }`}
        >
          KeyValue
        </button>

        {/* Image */}
        <button
          onClick={() => {
            setActiveKeyValue(false);
            setActiveImage(true);
            setActivePdf(false);
            setActiveTab("image");
          }}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all duration-200 cursor-pointer text-sm
            ${activeTab === "image"
              ? "bg-white text-slate-800 shadow-inner scale-105"
              : "bg-slate-700 hover:bg-slate-600"
            }`}
        >
          Image
        </button>

        {/* PDF */}
        <button
          onClick={() => {
            setActiveKeyValue(false);
            setActiveImage(false);
            setActivePdf(true);
            setActiveTab("pdf");
          }}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all duration-200 cursor-pointer text-sm
            ${activeTab === "pdf"
              ? "bg-white text-slate-800 shadow-inner scale-105"
              : "bg-slate-700 hover:bg-slate-600"
            }`}
        >
          Pdf
        </button>

    
      </div>

      <div className="mr-4">
        <UserButton />
      </div>
    </div>
  );
};

export default Navbar;
