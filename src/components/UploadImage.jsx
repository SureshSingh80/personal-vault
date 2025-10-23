import { CldUploadButton } from "next-cloudinary";
import React from "react";

const UploadImage = ({setImageUrl}) => {
  return (
    <div className="flex justify-end items-center bg-white  left-5 right-5  text-white p-4 shadow-sm    gap-4  fixed       z-50  mt-20">
      <CldUploadButton
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-all"
        uploadPreset="personal_vault"
        onSuccess={(result) => {
          console.log("result = ", result.info.secure_url);
          setImageUrl(result.info.secure_url);
        }}
      >
        Upload Image
      </CldUploadButton>
    </div>
  );
};

export default UploadImage;
