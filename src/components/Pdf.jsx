"use client";
import React, { useEffect, useState } from "react";


import { toast } from "react-toastify";


import { CircularProgress } from "@mui/material";

import {
 
  DownloadIcon,
  Pencil,
  Save,
 
  Trash2,
} from "lucide-react";

import { addPdf } from "@/utils/addPdf";
import { fetchPdfWithUserId } from "@/utils/fetchPdfWithUserId";
import { deletePdf } from "@/utils/deletePdf";
import { editPdf } from "@/utils/editPdf";
import NotFound from "./NotFound";
import {PdfToolBar} from "./PdfToolBar";



const Image = ({ pdf, setPdf, userCredentials }) => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState("");

  const [editMode, setEditMode] = useState(null);

  useEffect(() => {
    const uploadPdf = async () => {
      setLoading("uploadingPdf");
      const res = await addPdf(url, userCredentials);
      if (res.success) {
        toast.success(res?.data?.message);
        setLoading("");
      } else {
        console.log("Error uploading image: ", res.error);
        toast.error(res.error);
        setLoading("");
      }
    };

    url && uploadPdf();
  }, [url]);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading("fetchingPdf");

      const res = await fetchPdfWithUserId(userCredentials._id);
      if (res.success) {
        // console.log("res.data.data = ", res?.data?.data);
        setPdf(res?.data?.data);
      } else {
        toast.error(res.error);
        console.log("Error in fetching pdfs: ", res.error);
      }
      setLoading("fetchedPdf");
    };

    userCredentials._id && !loading && fetchUserData();
  }, [loading, userCredentials]);

  const handleDownload = async (url, title) => {
    try {
      const response = await fetch(url); // url should point to the PDF file
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const blob = await response.blob();
      // Create and set up download link
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = title ? title : "document.pdf"; // use the title as the filename
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      toast.error("Failed to download PDF.");
      console.error("Download failed:", error);
    }
  };

  const handleDelete = async (id, pdfUrl) => {
    setLoading(id);
    const parts = pdfUrl.split("/");
    console.log("Pdf URL parts: ", pdfUrl, parts);
    const fileWithExt = parts.pop();
    const publicId = fileWithExt.split(".")[0];
    console.log("Public ID: ", publicId);
    const res = await deletePdf(userCredentials, id, publicId);
    if (res.success) {
      toast.success(res?.data?.message);
    } else {
      console.log("Error deleting pdf: ", res.error);
      toast.error(res.error);
    }
    setLoading("");
  };

  const handleEdit = async (id, title) => {
    // validation
    if (!id || !title) {
      toast.error("Please provide a id and title.");
      return;
    }
    setEditMode(false);
    setLoading("editingPdf");
    const res = await editPdf(userCredentials, id, title);
    if (res.success) {
      toast.success(res?.data?.message);
    } else {
      console.log("Error editing pdf: ", res.error);
      toast.error(res.error);
    }
    setLoading("");
  };

  return (
    <div className="">
     <div>
       <PdfToolBar 
        setUrl={setUrl}
        setPdf={setPdf}
        userCredentials={userCredentials}
        loading={loading}
        setLoading={setLoading}
       />
     </div>
      <div className="">
        {/* grid system for show all images */}
        {pdf && pdf.length > 0 && loading!="fetchingPdf" ? (
          <div className="docs-container mt-60 md:mt-40 relative left-5 mr-10  ">
            {pdf.map((file) => (
            
                <div
                  key={file._id}
                  onClick={() => window.open(file.pdfUrl, "_blank", "noopener,noreferrer")}
                  className="relative cursor-pointer group w-full p-4 mr-2  bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  
                  {/* edit and delete buttons Overlay */}
                  <div
                    className="
                      absolute top-3 right-3 z-10 flex gap-2
                      opacity-100
                      lg:opacity-0 lg:group-hover:opacity-100
                      transition-opacity duration-200
                      pointer-events-auto
                    "
                  >
                    {/* Edit / Save Button */}
                    {editMode === file?._id ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleEdit(file?._id, file?.title);
                        }}
                        className="p-2 bg-white/90 rounded-full shadow hover:bg-gray-100 transition"
                        title="Save"
                      >
                        <Save className="w-5 h-5 text-gray-600 hover:text-gray-800" />
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setEditMode(file?._id);
                        }}
                        className="p-2 bg-white/90 hover:bg-orange-100 rounded-full shadow transition"
                        title="Edit"
                      >
                        <Pencil className="text-orange-500" size={18} />
                      </button>
                    )}

                    {/* Delete Button */}
                    {loading === file?._id ? (
                      <div className="p-2 bg-white/90 rounded-full shadow flex items-center justify-center">
                        <CircularProgress size={18} sx={{ color: "#ef4444" }} />
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleDelete(file?._id, file?.pdfUrl);
                        }}
                        className="
                          p-2 bg-white/90 hover:bg-red-100 rounded-full shadow
                          transition-all duration-150 active:scale-95
                        "
                        title="Delete"
                      >
                        <Trash2 className="text-red-500" size={18} />
                      </button>
                    )}
                  </div>


                  <div className="mt-12 flex flex-col   items-center justify-center">
                    {/* PDF Icon */}
                    <div className="flex items-center justify-center mb-3 mt-2">
                      <div className="w-16 h-16   rounded-full flex items-center justify-center  transition">
                        <img
                          src="/pdf.png"
                          alt="PDF"
                          className="w-24 h-24 object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </div>

                    {/* Title or Input */}
                    <div onClick={(e)=>{
                          e.stopPropagation();
                          e.preventDefault();
                    }} className="w-full flex justify-center mb-3">
                      {editMode === file?._id ? (
                        <input
                          type="text"
                          placeholder="Enter Title"
                          value={file?.title}
                          onChange={(e) =>
                            setPdf((prev) =>
                              prev.map((doc) =>
                                doc._id === file?._id
                                  ? { ...doc, title: e.target.value }
                                  : doc
                              )
                            )
                          }
                          className="bg-transparent border border-gray-300 rounded-md text-center text-black focus:outline-none w-60 py-1/2 px-1 mb-6 transition-all duration-200"
                        />
                      ) : (
                        <p className="text-gray-800 text-sm w-60 text-center font-semibold mb-4">
                          {file.title || "No Title Provided"}
                        </p>
                      )}
                    </div>

                    {/* download button */}
                    <div className=" flex  text-center absolute bottom-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleDownload(file?.pdfUrl, file?.title);
                        }}
                        className=" flex px-2 py-1  bg-slate-800 cursor-pointer text-white rounded-lg shadow hover:bg-slate-900 active:scale-95 transition text-sm"
                      >
                        <span className="mr-2 ">
                          <DownloadIcon size={18} />
                        </span>{" "}
                        Download
                      </button>
                    </div>
                  </div>
                  {/* Edit button */}
                </div>
             
            ))}
          </div>
        ) : loading === "fetchingPdf" ? (
          <div className="flex items-center justify-center h-screen w-full">
            <div className="w-12 h-12 border-4 border-slate-800 border-dotted rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-screen w-full">
          
            <NotFound type="pdf"/>
          </div>
        )}
      </div>
    </div>
  );
};

export default Image;
