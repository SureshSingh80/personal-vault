import React from 'react'
import UploadBtn from './Upload'

const PdfToolBar = ({setUrl}) => {
  return (
     <div className='fixed left-5 right-5 z-50 mt-18 bg-white shadow-sm p-4'>
        {/* Search Input */}
        <div className="w-full sm:w-auto flex justify-between">
          <input
            className="
            w-full sm:w-auto
            border-2 border-gray-300 rounded-md
            px-2 py-1
            focus:outline-none focus:border-blue-500
            text-gray-500
          "
            type="text"
         
        
            placeholder="Type for Search..."
          />
          {/* Filter Dropdown */}
        <div className="w-full sm:w-auto">
          <select
           
            className="
            w-full sm:w-auto
            border-2 border-gray-300 rounded-md
            px-4 py-2
            focus:outline-none focus:border-blue-500
            text-gray-500
          "
          >
            <option value="" disabled>
              Filter By
            </option>
            <option value="latest">Latest Created</option>
            <option value="oldest">Oldest Created</option>
            <option value="random">Random</option>
          </select>
        </div>
        {/* Upload button */}
         <div>
             <UploadBtn setUrl={setUrl} type="pdf" />
         </div>
        </div>
    </div>
  )
}

export default PdfToolBar