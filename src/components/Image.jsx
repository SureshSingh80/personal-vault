"use client";
import React, { useEffect, useState } from "react";
import UploadImage from "./UploadImage";
import { addImage } from "@/utils/addImage";
import { fetchImageWithUserId } from "@/utils/fetchImageWithUserId";
import { toast } from "react-toastify";
import NoImageFound from "./NoImageFound";
import { deleteImage } from "@/utils/deleteImage";
import { CircularProgress } from "@mui/material";


const Image = ({ images, setImages, userCredentials }) => {
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState('');


  useEffect(() => {
    const uploadImage = async () => {
      setLoading('uploadingImage');
      const res = await addImage(imageUrl, userCredentials);
      if (res.success) {
        toast.success(res.data.message);
        setLoading('');
      } else {
        console.log("Error uploading image: ", res.error);
        toast.error(res.error);
        setLoading('');
      }
    };

    imageUrl && uploadImage();
  }, [imageUrl]);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading('fetchingImages');
      // Fetch images logic here
      const res = await fetchImageWithUserId(userCredentials._id);
      if (res.success) {
        console.log("res.data.data = ", res.data.data);
        setImages(res.data.data);
      } else {
        toast.error(res.error);
        console.log("Error in fetching images: ", res.error);
      }
      setLoading('fetchedImages');
    };

    userCredentials._id && !loading && fetchUserData();
  }, [loading, userCredentials]);

  const handleDownload = async (url) => {
  try {
    const response = await fetch(url); 
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    const blob = await response.blob();

    // Create a temporary download link
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "image.jpg"; // or extract filename dynamically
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


  const handleDelete = async (id,imageUrl) =>{
     setLoading("deletingImage");
     const parts = imageUrl.split("/");
     const fileWithExt = parts.pop(); 
     const publicId = fileWithExt.split(".")[0]; 
     const res = await deleteImage(userCredentials,id,publicId);
     if (res.success) {
        toast.success(res.data.message);
      } else {
        console.log("Error deleting image: ", res.error);
        toast.error(res.error);
      }
      setLoading("");
  }


  return (
    <div className="">
      <UploadImage setImageUrl={setImageUrl} />
      <div className="">
        {/* grid system for show all images */}
        {images && images.length > 0 ? (
          <div className="img-container mt-40 relative left-5 mr-10">
            {images.map((image) => (
              <div
                key={image._id}
                className="relative group bg-white rounded-xl overflow-hidden border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300"
              >
                {/* Image */}
                <img
                  src={image.imageUrl}
                  alt="Uploaded"
                  className="w-full  object-cover rounded-t-xl"
                />

                {/* Overlay Buttons */}
                <div
                  className="
                  absolute top-2 right-2 flex gap-2
                  opacity-100 sm:opacity-0 sm:group-hover:opacity-100
                  transition-opacity duration-300
        "
                >
                  {/* Download */}
                  <button
                  onClick={() => handleDownload(image.imageUrl)}
                  className="p-2 rounded-full bg-white/90 backdrop-blur-md shadow-md hover:bg-blue-100 active:scale-95 transition"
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
                    onClick={() => handleDelete(image._id,image.imageUrl)}
                    className="p-2 rounded-full bg-white/90 backdrop-blur-md shadow-md hover:bg-red-100 active:scale-95 transition"
                    title="Delete"
                  >
                    {
                      loading === "deletingImage" ? (
                         <CircularProgress size={18} sx={{ color: '#ef4444' }} />
                      ):(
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
                      )
                    }
                  </button>
                </div>

                {/* Footer */}
                <div className="p-2 text-center text-sm text-gray-600">
                  Uploaded on {new Date(image.createdAt).toLocaleDateString()}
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
            <NoImageFound setImageUrl={setImageUrl} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Image;
