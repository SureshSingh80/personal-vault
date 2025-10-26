// If using Next.js App Router, uncomment the next line:
// "use client";
import { useEffect, useState } from "react";

export default function ImageWithModal({ src, alt = "Image preview", thumbClass = "w-full h-64 object-cover rounded-t-xl cursor-pointer" }) {
  const [open, setOpen] = useState(false);

  // Close on Escape
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* Thumbnail */}
      <img
        src={src}
        alt={alt}
        className={thumbClass}
        onClick={() => setOpen(true)}
      />

      {/* Modal */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setOpen(false)} // click backdrop to close
        >
          {/* Prevent closing when clicking inside content */}
          <div
            className="relative max-w-[90vw] max-h-[90vh] bg-white rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white/80 hover:bg-white shadow"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Image container (object-contain) */}
            <div className="w-[min(90vw,1200px)] h-[min(80vh,900px)] flex items-center justify-center bg-gray-100">
              <img src={src} alt={alt} className="max-h-[80vh] max-w-[90vw] object-contain" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
