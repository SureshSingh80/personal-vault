import { Upload } from "lucide-react";
import { CldUploadButton } from "next-cloudinary";
import React from "react";

const UploadImage = ({ setImageUrl }) => {
  return (
    <div className="flex justify-end items-center left-5 right-5 p-4 gap-4 fixed z-50 mt-20">
      <CldUploadButton
        className="px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-900 transition-all "
        uploadPreset="personal_vault"
        onSuccess={(result) => {
          console.log("result = ", result.info.secure_url);
          setImageUrl(result.info.secure_url);
        }}
      >
        <span className="flex items-center gap-1 cursor-pointer">Upload  <Upload size={18} /></span>
      </CldUploadButton>
    </div>
  );
};

export default UploadImage;
