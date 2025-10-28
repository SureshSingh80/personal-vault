import React from "react";

const NoImageFound = () => {
  return (
    <div className={`flex justify-center items-center w-full h-screen `}>
      <div className="flex flex-col items-center justify-center  text-center py-10 px-4 bg-slate-100 rounded-2xl shadow-md">
        <div className="mb-4 animate-bounce text-slate-500">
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
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-slate-700 mb-2">
          No Image Found
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          You haven't added any data yet. Click the{" "}
          <span className="font-semibold text-slate-700">"Add +"</span> button
          to get started.
        </p>
        {/* Add some content to show no exist state for pdf */}
       
      </div>
    </div>
  );
};

export default NoImageFound;
