'use client'
import React, { useEffect, useState } from 'react'
import UploadBtn from "./Upload";

import { toast } from 'react-toastify';

import { searchPdf } from '@/utils/searchPdf';
import { fetchFilteredPdf } from '@/utils/fetchFilterPdf';
export const PdfToolBar = ({setUrl,setPdf,userCredentials,loading,setLoading}) => {

    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [filter, setFilter] = useState("");

      useEffect(() => {
        const handler = setTimeout(() => {
          setDebouncedSearchTerm(searchTerm);
        }, 1000);
        return () => clearTimeout(handler);
      }, [searchTerm]);

      useEffect(() => {
          const handleSearch = async () => {
            setLoading("fetchingPdf");
            const res = await searchPdf(userCredentials, debouncedSearchTerm);
            console.log("res= ", res);
      
            if (res.success) {
              if (res.data?.data?.length > 0)
                setPdf(res?.data?.data);
              else setPdf([]);
            } else {
              toast.error(res.error);
            }
            setLoading("fetchedPdf");
          };
          userCredentials._id && handleSearch();
        }, [debouncedSearchTerm]);

      useEffect(() => {
        const handleFilter = async () => {
            setLoading("fetchingPdf");
          
          const res = await fetchFilteredPdf(userCredentials, filter);
          console.log("res from filter= ", res);
          if (res.success) {
            if (res.data?.data?.length > 0) 
                setPdf(res?.data?.data);
            else 
                setPdf([]);
          } else {
            toast.error(res.error + "from filter");
          }
          setLoading("fetchedPdf");
        };
    
        userCredentials._id && handleFilter();
      }, [filter]);

  return (
    <div className=' fixed left-5 right-5 z-50 mt-18
          bg-white shadow-sm p-4
          flex flex-col sm:flex-row sm:items-center sm:justify-between
          gap-3 sm:gap-4'>
        {/* Search Input */}
        <div className=" w-full   md:flex justify-between ">
           <div className=' '>
              <input
            className="
            w-full md:w-auto
            border-2 border-gray-300 rounded-md
            px-2 py-1 
            focus:outline-none focus:border-blue-500
            text-gray-500 
          "
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        
            placeholder="Type for Search..."
           />
           </div>

          {/* Filter Dropdown */}
        <div className="mt-2 md:mt-0">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="
            w-full md:w-auto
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
         <div className='mt-2 md:mt-0'>
             <UploadBtn  setUrl={setUrl} type="image" />
         </div>
        </div>
    </div>
  )
}
