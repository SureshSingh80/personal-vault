"use client";
import { Upload } from "lucide-react";
import { CldUploadButton } from "next-cloudinary";
import React from "react";

const UploadBtn = ({ setUrl, type}) => {
  // Allowed mime types based on section
  const allowedFormats =
    type === "pdf"
      ? ["pdf"] // ✅ restrict to only .pdf
      : ["jpg", "jpeg", "png", "webp", "gif"]; // ✅ restrict to common images

  return (
          <div className="text-center ">

      <CldUploadButton
        className="w-full px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-900 active:scale-95 transition-all text-sm md:text-base text-center "
        uploadPreset="personal_vault"
        options={{
          resource_type: "auto",
          clientAllowedFormats: allowedFormats, // 👈 restricts file types
          multiple: false,
          maxFileSize: 10_000_000, // optional, 10 MB limit
        }}
        onSuccess={(result) => {
          const url = result?.info?.secure_url;
          if (!url) return alert("Upload failed!");
          // console.log("Uploaded URL:", url);
          setUrl(url);
        }}
        onError={(error) => {
          // console.error("Cloudinary Upload Error:", error);
          alert(error?.status ? error.status : "Upload failed!");
        }}
      >
        <span className="flex items-center text-center gap-1 cursor-pointer select-none">
          Upload {type === "pdf" ? "PDF" : "Image"} <Upload size={18} />
        </span>
      </CldUploadButton>
    </div>
  );
};

export default UploadBtn;
