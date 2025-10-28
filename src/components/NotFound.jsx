import React from "react";

const NotFound = ({ type  }) => {
  const isPdf = type === "pdf";

  return (
    <div className="flex justify-center items-center w-full h-screen">
      <div className="flex flex-col items-center justify-center text-center py-10 px-6 bg-slate-100 rounded-2xl shadow-md border border-slate-200">
        <div className="mb-4 animate-bounce text-slate-500">
          {isPdf ? (
            // PDF Icon
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-12 h-12 mx-auto"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-5.25a2.25 2.25 0 00-2.25-2.25h-7.5m0 0l-3 3m3-3v3h3.75m6 11.25h-12a2.25 2.25 0 01-2.25-2.25v-7.5a2.25 2.25 0 012.25-2.25H9"
              />
            </svg>
          ) : (
            // Image Icon
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5l6-6 4.5 4.5L21 9m-2.25-4.5H5.25A2.25 2.25 0 003 6.75v10.5A2.25 2.25 0 005.25 19.5h13.5A2.25 2.25 0 0021 17.25V6.75A2.25 2.25 0 0018.75 4.5z"
              />
            </svg>
          )}
        </div>

        <h2 className="text-2xl font-semibold text-slate-700 mb-2">
          {isPdf ? "No PDF Found" : "No Image Found"}
        </h2>

        <p className="text-sm text-slate-500 mb-4">
          You haven't added any {isPdf ? "PDF documents" : "images"} yet. Click{" "}
          <span className="font-semibold text-slate-700">Upload</span> to get started.
        </p>

        <div className="text-xs text-slate-400 italic">
          {isPdf
            ? "Tip: You can upload PDFs up to 10MB."
            : "Tip: Only 'jpg', 'jpeg', 'png', 'webp', 'gif' images are supported. Max File Size 10MB."}
        </div>
      </div>
    </div>
  );
};

export default NotFound;
