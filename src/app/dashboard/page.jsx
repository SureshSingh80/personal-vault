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
import { useRouter } from "next/navigation";

const page = () => {

  const router  = useRouter();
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
                <ShieldCheck className="w-7 h-7 text-center text-slate-700 mx-auto" />
               <h2 className="text-3xl font-bold text-slate-700">
               
                  Welcome {userCredentials?.username}
                </h2>
                 
                <p className="text-gray-700 mt-2">
                  Get started by managing your <strong>Key-Value data</strong>, <strong>Images</strong>, or <strong>PDF documents</strong> using the navigation above.
                </p>

              </motion.div>

              {/* ask Ai */}
              <motion.button
                onClick={() => router.push("/askAi/key-value")}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                whileHover={{
                  scale: 1.06,
                  y: -3,
                }}
                whileTap={{ scale: 0.95 }}
                transition={{
                  duration: 0.3,
                  ease: "easeOut",
                }}
                className="
                  fixed bottom-6 right-6 z-50
                  flex items-center gap-2
                  rounded-full
                  bg-slate-800
                  px-5 py-3
                  font-semibold text-white
                  shadow-lg shadow-slate-200
                  transition-colors
                  hover:bg-slate-900
                  cursor-pointer
                "
              >
                <motion.div
                  animate={{
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.15, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 2,
                  }}
                >
                  <Sparkles className="h-5 w-5" />
                </motion.div>

                <span>AI Mode</span>
              </motion.button>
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
