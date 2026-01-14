"use client";
import React, { useEffect, useState } from "react";

import { addImage } from "@/utils/addImage";
import { fetchImageWithUserId } from "@/utils/fetchImageWithUserId";
import { toast } from "react-toastify";

import { deleteImage } from "@/utils/deleteImage";
import { CircularProgress } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

import { Save } from "lucide-react";
import { editImage } from "@/utils/editImage";
import ImageWithModal from "./ImageWithModal";
import NotFound from "./NotFound";

import {  ImageToolBar } from "./ImageToolBar";

const Image = ({ images, setImages, userCredentials }) => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState("");
  const [description, setDescription] = useState("");
  const [editMode, setEditMode] = useState(null);

  useEffect(() => {
    const uploadImage = async () => {
      setLoading("uploadingImage");
      const res = await addImage(url, userCredentials);
      if (res.success) {
        setLoading("");
      } else {
        console.log("Error uploading image: ", res.error);
        toast.error(res.error);
        setLoading("");
      }
    };

    url && uploadImage();
  }, [url]);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading("fetchingImages");
      // Fetch images logic here
      const res = await fetchImageWithUserId(userCredentials._id);
      if (res.success) {
        // console.log("res.data.data = ", res?.data?.data);
        setImages(res?.data?.data);
      } else {
        toast.error(res.error);
        console.log("Error in fetching images: ", res.error);
      }
      setLoading("fetchedImages");
    };

    userCredentials._id && !loading && fetchUserData();
  }, [loading, userCredentials]);

  const handleDownload = async (url, description) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const blob = await response.blob();

      // Create a temporary download link
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = description ? description : "image.jpg"; // or extract filename dynamically
      document.body.appendChild(link);
      link.click();
      link.remove();

      // Clean up object URL
      URL.revokeObjectURL(link.href);
    } catch (error) {
      toast.error("Failed to download image.");        
      console.error("Download failed:", error);
    }
  };

  const handleDelete = async (id, imageUrl) => {
    setLoading(id);
    console.log("Image Url=", imageUrl);
    const parts = imageUrl.split("/");
    const fileWithExt = parts.pop();
    const publicId = fileWithExt.split(".")[0];
    const res = await deleteImage(userCredentials, id, publicId);
    if (res.success) {
      toast.success(res?.data?.message);
    } else {
      console.log("Error deleting image: ", res.error);
      toast.error(res.error);
    }
    setLoading("");
  };

  const handleEdit = async (id, description) => {
    // validation
    if (!id || !description) {
      toast.error("Please provide a valid description.");
      return;
    }
    setEditMode(false);
    setLoading("editingImage");
    const res = await editImage(userCredentials, id, description);
    if (res.success) {
      toast.success(res?.data?.message);
    } else {
      console.log("Error editing image: ", res.error);
      toast.error(res.error);
    }
    setLoading("");
  };

  return (
    <>
     
      <div className="">
      <div className="flex">
        <ImageToolBar
         setUrl={setUrl}
         setImages={setImages}
         userCredentials={userCredentials}
         loading={loading}
         setLoading={setLoading}
        />       
      </div>
      <div className="">
        {/* grid system for show all images */}
        {images && images.length > 0 && loading!="fetchingImages" ? (
          <div className="docs-container mt-60 md:mt-40 relative left-5 mr-10">
            {images.map((image) => (
              <div
                key={image._id}
                className="relative group w-full  bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300"
              >
                
                {/* On click -> open modal */}
                <ImageWithModal
                  src={image?.imageUrl}
                  alt={image?.description || "Uploaded image"}
                />

                {/* Overlay Buttons */}
                <div
                  className="
                  absolute top-3 right-3 flex gap-2 z-10
                  opacity-100 sm:opacity-0 sm:group-hover:opacity-100
                  transition-opacity duration-300
        "
                >
                  {/* Download */}
                  <button
                    onClick={() => handleDownload(image?.imageUrl,image?.description)}
                    className="p-1 rounded-full bg-white/90 backdrop-blur-md shadow-md hover:bg-blue-100 active:scale-95 transition "
                    title="Download"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5 text-blue-600 cursor-pointer"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4"
                      />
                    </svg>
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(image?._id, image?.imageUrl)}
                    className="p-1 rounded-full bg-white/90 backdrop-blur-md shadow-md hover:bg-red-100 active:scale-95 transition "
                    title="Delete"
                  >
                    {loading === image?._id ? (
                      <CircularProgress size={18} sx={{ color: "#ef4444" }} />
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-5 h-5 text-red-500 cursor-pointer"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Footer */}
                <div className="p-4 text-center text-sm text-gray-600">
                  <div className="flex justify-between ">
                    {editMode == image?._id ? (
                      <input
                        type="text"
                        placeholder="Enter description"
                        value={image?.description}
                        onChange={(e) =>
                          setImages((prev) =>
                            prev.map((img) =>
                              img._id === image._id
                                ? { ...img, description: e.target.value }
                                : img
                            )
                          )
                        }
                        className="bg-transparent border-none  text-center text-black focus:outline-none w-60"
                      />
                    ) : (
                      <p className="flex  items-center gap-1 w-60">
                        <span className="font-semibold">
                          {image?.description
                            ? image.description
                            : "No description"}
                        </span>
                      </p>
                    )}

                    {/* Edit */}
                    {editMode === image._id ? (
                      <button
                        onClick={() => handleEdit(image?._id, image?.description)}
                      >
                        <Save className="w-5 h-5 text-gray-600 cursor-pointer hover:text-gray-800 transition" />
                      </button>
                    ) : (
                      <button
                        onClick={() => setEditMode(image?._id)}
                        className="p-1 rounded-full bg-white/90 backdrop-blur-md shadow-md hover:bg-blue-100 active:scale-95 transition "
                        title="Edit"
                      >
                        <EditIcon
                          sx={{ fontSize: 20 }}
                          className="text-orange-700 text-xs"
                        />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : loading === "fetchingImages" ? (
          <div className="flex items-center justify-center h-screen w-full">
            <div className="w-12 h-12 border-4 border-slate-800 border-dotted rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-screen w-full">
            {/* <NoImageFound  /> */}
            <NotFound type="image"/>
          </div>
        )}
      </div>
    </div>
    </>
   
  );
};

export default Image;
