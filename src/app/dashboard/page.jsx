"use client";
import React, { useEffect, useRef, useState } from "react";
import { useAuth, useUser, SignIn } from "@clerk/nextjs";
import axios from "axios";
import { set } from "mongoose";
import Navbar from "@/components/Navbar";
import "../globals.css";
import KeyValue from "@/components/KeyValue";
import Loader from "@/components/Loader";
import { motion } from "framer-motion";
import { createNewUser } from "@/utils/createNewUser";
import { toast, ToastContainer } from "react-toastify";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";
import SearchBar from "@/components/SearchBar";
import Image from "@/components/Image";
import Pdf from "@/components/Pdf";
import { DoorOpen, Hand, ShieldCheck, Sparkles } from "lucide-react";

const page = () => {
  const { user, isLoaded } = useUser();
  const [userCredentials, setUserCredentials] = useState({});
  const [keyValue, setKeyValue] = useState([]);
  const [images, setImages] = useState([]);
  const [pdf,setPdf] = useState([]);
  const [activeKeyValue, setActiveKeyValue] = useState(false);
  const [activePdf, setActivePdf] = useState(false);
  const [activeImage, setActiveImage] = useState(false);
  const [activeTab, setActiveTab] = useState();

  useEffect(() => {
    const createAndFetchUser = async () => {
      const res = await createNewUser(user);
      // console.log("res = ",res);

      if (res.success) {
        let User = {
          _id: res.data.user._id,
          clerkId: res.data.user.clerkId,
          username: res.data.user.username,
          email: res.data.user.email,
          createdAt: res.data.user.createdAt,
        };
        setUserCredentials(User);
      } else {
        console.log("Error in creating or fetching user: ", res.error);
        toast.error(res.error);
      }
    };
    user && createAndFetchUser();
  }, [user]);

  

  return (
    <div className="flex flex-col items-center  min-h-screen bg-gray-50  text-black">
      <ToastContainer />
      {/* Navbar */}
      <Navbar
        setActiveKeyValue={setActiveKeyValue}
        setActiveImage={setActiveImage}
        setActivePdf={setActivePdf}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {userCredentials._id ? (
        <>
          {activeKeyValue ? (
            <KeyValue
              keyValue={keyValue}
              setKeyValue={setKeyValue}
              userCredentials={userCredentials}
              setUserCredentials={setUserCredentials}
            />
          ) : activeImage ? (
            <Image
              images={images}
              setImages={setImages}
              userCredentials={userCredentials}
            />
          ) : activePdf ? (
             <Pdf
              pdf={pdf}
              setPdf={setPdf}
              userCredentials={userCredentials}
            />
          ) : (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md"
              >
                <ShieldCheck className="w-7 h-7 text-center text-indigo-500 mx-auto" />
               <h2 className="text-3xl font-bold text-indigo-600">
               
                  Welcome {userCredentials?.username}
                </h2>
                 
                <p className="text-gray-700 mt-2">
                  Get started by managing your <strong>Key-Value data</strong>, <strong>Images</strong>, or <strong>PDF documents</strong> using the navigation above.
                </p>

              </motion.div>
            </div>
          )}
        </>
      ) : (
        <Loader />
      )}
    </div>
  );
};

export default page;
