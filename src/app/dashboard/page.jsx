"use client";

import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";


import Navbar from "@/components/Navbar";
import KeyValue from "@/components/KeyValue";
import Image from "@/components/Image";
import Pdf from "@/components/Pdf";

import { createNewUser } from "@/utils/createNewUser";

import {
  ShieldCheck,
  KeyRound,
  Images,
  FileText,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  LockKeyhole,
  LayoutGrid,
  AlertCircle,
} from "lucide-react";
import Audio from "@/components/Audio";
import Video from "@/components/Video";
import AskAI from "@/components/AskAI";

const vaultSections = [
  {
    id: "keyValue",
    title: "Personal Secrets",
    description:
      "Store and manage passwords, notes, credentials and other key-value information.",
    icon: KeyRound,
    action: "Manage secrets",
  },
  {
    id: "image",
    title: "Image Vault",
    description:
      "Organize your personal photos, identity documents and important images.",
    icon: Images,
    action: "Explore images",
  },
  {
    id: "pdf",
    title: "PDF Documents",
    description:
      "Keep your certificates, reports and important PDF documents organized.",
    icon: FileText,
    action: "View documents",
  },
  {
    id: "audio",
    title: "Audio Files",
    description:
      "Store your voice notes, music files and other audio recordings securely.",
    icon: FileText,
    action: "Listen to audio",
  },
  {
    id: "video",
    title: "Video Files", 
    description:
      "Store your videos, movies and other video recordings securely.",
    icon: FileText,
    action: "Watch videos",
  }
];

const Skeleton = ({ className = "" }) => (
  <div
    aria-hidden="true"
    className={`
      animate-pulse rounded-lg bg-[#17343B]
      motion-reduce:animate-none
      ${className}
    `}
  />
);

const DashboardSkeleton = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto w-full max-w-[1500px] space-y-8"
    >
      <span className="sr-only">
        Loading your personal workspace
      </span>

      <div className="space-y-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>

      <div
        className="
          space-y-5 rounded-2xl
          border border-[#234047]
          bg-[#10282E] p-6 sm:p-8
        "
      >
        <Skeleton className="h-12 w-12 rounded-xl" />
        <Skeleton className="h-8 w-full max-w-md" />
        <Skeleton className="h-4 w-full max-w-lg" />
        <Skeleton className="h-4 w-3/4 max-w-sm" />
        <Skeleton className="h-12 w-40 rounded-xl" />
      </div>

      <Skeleton className="h-6 w-44" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="
              space-y-4 rounded-2xl
              border border-[#234047]
              bg-[#10282E] p-5
            "
          >
            <Skeleton className="h-12 w-12 rounded-xl" />
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const router = useRouter();
  const { user, isLoaded } = useUser();

  const [userCredentials, setUserCredentials] =
    useState({});

  const [keyValue, setKeyValue] = useState([]);
  const [images, setImages] = useState([]);
  const [pdf, setPdf] = useState([]);
  const [audio, setAudio] = useState([]);
  const [video, setVideo] = useState([]);
  const [aiActive, setAIActive] = useState(false);

  const [activeKeyValue, setActiveKeyValue] =
    useState(false);

  const [activePdf, setActivePdf] = useState(false);

  const [activeImage, setActiveImage] =
    useState(false);

  const [activeAudio, setActiveAudio] = useState(false);
  const [activeVideo, setActiveVideo] = useState(false);

  const [activeTab, setActiveTab] =
    useState("overview");

  const [fetchError, setFetchError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Existing user creation and fetching functionality
  useEffect(() => {
    const createAndFetchUser = async () => {
      setFetchError("");

      try {
        const res = await createNewUser();

        if (res.success) {
          const User = {
            _id: res.data.user._id,
            clerkId: res.data.user.clerkId,
            username: res.data.user.username,
            email: res.data.user.email,
            createdAt: res.data.user.createdAt,
          };

          setUserCredentials(User);
        } else {
          const message =
            res.error || "Unable to load your workspace.";

          console.log(
            "Error in creating or fetching user:",
            res.error
          );

          setFetchError(message);
          toast.error(message);
        }
      } catch (error) {
        const message =
          "Unable to load your workspace. Please try again.";

        setFetchError(message);
        toast.error(message);
        console.error(error);
      }
    };

    if (user) {
      createAndFetchUser();
    }
  }, [user, retryCount]);

  // Same navigation state used by Navbar
  const handleNavigation = (tab) => {
    setActiveKeyValue(tab === "keyValue");
    setActiveImage(tab === "image");
    setActivePdf(tab === "pdf");
    setActiveAudio(tab === "audio");
    setActiveVideo(tab === "video");
    setActiveTab(tab);
  };

  const handleAiNavigation = () => {
    router.push("/askAi/key-value");
  };

  const renderOverview = () => (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-[1500px]"
    >
      {/* Welcome section */}
      <section className="mb-8 sm:mb-10">
        <div
          className="
            mb-4 inline-flex items-center gap-2
            rounded-full border border-[#2DD4BF]/20
            bg-[#2DD4BF]/5 px-3 py-1.5
          "
        >
          <ShieldCheck className="h-4 w-4 text-[#2DD4BF]" />

          <span className="text-xs font-medium text-[#5EEAD4]">
            Your personal workspace
          </span>
        </div>

        <h1
          className="
            break-words text-3xl font-bold
            leading-tight tracking-tight
            text-[#F0FDFA] sm:text-4xl
            xl:text-5xl
          "
        >
          Welcome back,{" "}
          <span className="text-[#2DD4BF]">
            {userCredentials?.username}
          </span>
          .
        </h1>

        <p
          className="
            mt-3 max-w-2xl text-sm
            leading-relaxed text-[#94B8BC]
            sm:text-base
          "
        >
          Everything important, organized in one
          private space. Manage your secrets,
          images, documents, audio and video files with ease.
        </p>
      </section>

      {/* AI feature banner */}
      <section
        className="
          relative isolate mb-10 overflow-hidden
          rounded-2xl border border-[#2DD4BF]/20
          bg-gradient-to-br from-[#12383D]
          via-[#10282E] to-[#0B2026]
          p-6 sm:p-8 xl:p-10
        "
      >
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-20 -top-24 -z-10
            h-72 w-72 rounded-full
            bg-[#2DD4BF]/10 blur-[90px]
          "
        />

        <div
          className="
            relative grid items-center gap-8
            xl:grid-cols-[1.3fr_0.7fr]
          "
        >
          <div>
            <div
              className="
                mb-5 inline-flex h-12 w-12
                items-center justify-center
                rounded-xl border
                border-[#2DD4BF]/20
                bg-[#2DD4BF]/10
              "
            >
              <Sparkles className="h-6 w-6 text-[#2DD4BF]" />
            </div>

            <p
              className="
                mb-2 text-xs font-semibold
                uppercase tracking-[0.15em]
                text-[#2DD4BF]
              "
            >
              AI-powered assistance
            </p>

            <h2
              className="
                text-2xl font-bold tracking-tight
                text-[#F0FDFA] sm:text-3xl
              "
            >
              Your vault, now intelligent.
            </h2>

            <p
              className="
                mt-3 max-w-xl text-sm
                leading-relaxed text-[#94B8BC]
                sm:text-base
              "
            >
              No more searching through files manually.
              Ask Vault AI to find your saved information,
              images, audio or video files using natural
              language.
            </p>

            <motion.button
              type="button"
              onClick={handleAiNavigation}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="
                mt-6 inline-flex w-full
                cursor-pointer items-center
                justify-center gap-2
                rounded-xl bg-[#2DD4BF]
                px-5 py-3 text-sm font-semibold
                text-[#07191E]
                shadow-lg shadow-[#2DD4BF]/10
                transition-colors
                hover:bg-[#5EEAD4]
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-[#2DD4BF]
                sm:w-auto
              "
            >
              <Sparkles className="h-4 w-4" />
              Ask Vault AI
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>

          {/* Decorative AI examples */}
          <div
            className="
              hidden space-y-3 xl:block
            "
            aria-hidden="true"
          >
            {[
              {
                text: "Find my Wi-Fi password",
                icon: KeyRound,
              },
              {
                text: "Show my Aadhaar card image",
                icon: Images,
              },
              {
                text: "Find my marksheet PDF",
                icon: FileText,
              },
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.text}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: index * 0.12,
                    duration: 0.3,
                  }}
                  className="
                    flex items-center gap-3
                    rounded-xl border
                    border-[#234047]
                    bg-[#07191E]/60 p-3
                  "
                >
                  <div
                    className="
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-lg bg-[#2DD4BF]/10
                    "
                  >
                    <Icon className="h-4 w-4 text-[#2DD4BF]" />
                  </div>

                  <span className="text-xs text-[#94B8BC]">
                    {item.text}
                  </span>

                  <Sparkles className="ml-auto h-3.5 w-3.5 shrink-0 text-[#2DD4BF]" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vault categories */}
      <section>
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-[#2DD4BF]" />

            <h2 className="text-xl font-semibold text-[#F0FDFA]">
              Explore your vault
            </h2>
          </div>

          <p className="mt-1 text-sm text-[#94B8BC]">
            Choose a category to manage your information.
          </p>
        </div>

        <div
          className="
            grid grid-cols-1 gap-4
            sm:grid-cols-2 xl:grid-cols-3
          "
        >
          {vaultSections.map((section, index) => {
            const Icon = section.icon;

            return (
              <motion.button
                type="button"
                key={section.id}
                onClick={() =>
                  handleNavigation(section.id)
                }
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: index * 0.08,
                  duration: 0.35,
                }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                className="
                  group flex min-h-[225px]
                  w-full cursor-pointer flex-col
                  rounded-2xl border
                  border-[#234047]
                  bg-[#10282E] p-5
                  text-left transition-colors
                  hover:border-[#2DD4BF]/40
                  hover:bg-[#123138]
                  focus-visible:outline-2
                  focus-visible:outline-[#2DD4BF]
                  sm:p-6
                "
              >
                <div
                  className="
                    mb-5 flex h-12 w-12
                    items-center justify-center
                    rounded-xl border
                    border-[#2DD4BF]/15
                    bg-[#2DD4BF]/10
                  "
                >
                  <Icon className="h-6 w-6 text-[#2DD4BF]" />
                </div>

                <h3 className="text-lg font-semibold text-[#F0FDFA]">
                  {section.title}
                </h3>

                <p
                  className="
                    mt-2 flex-1 text-sm
                    leading-relaxed text-[#94B8BC]
                  "
                >
                  {section.description}
                </p>

                <div
                  className="
                    mt-6 flex w-full items-center
                    justify-between gap-2
                    border-t border-[#234047]
                    pt-4
                  "
                >
                  <span className="text-sm font-medium text-[#2DD4BF]">
                    {section.action}
                  </span>

                  <ArrowUpRight
                    className="
                      h-4 w-4 shrink-0
                      text-[#2DD4BF]
                      transition-transform
                      group-hover:-translate-y-0.5
                      group-hover:translate-x-0.5
                    "
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Bottom information */}
      <div
        className="
          mt-8 flex flex-wrap items-center
          gap-3 rounded-xl border
          border-[#234047] bg-[#10282E]/50
          p-4
        "
      >
        <div
          className="
            flex h-9 w-9 shrink-0 items-center
            justify-center rounded-lg
            bg-[#2DD4BF]/10
          "
        >
          <LockKeyhole className="h-4 w-4 text-[#2DD4BF]" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[#F0FDFA]">
            Your personal digital vault
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#94B8BC]">
            Access your saved information from one
            organized workspace.
          </p>
        </div>
      </div>

      <footer
        className="
          mt-10 flex flex-wrap items-center
          justify-between gap-2 border-t
          border-[#234047] py-5
          text-xs text-[#94B8BC]
        "
      >
        <span>SecretDocs · Personal Vault</span>
        <span>Designed for your everyday essentials</span>
      </footer>
    </motion.div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          min-h-dvh w-full bg-[#07191E]
          font-sans text-[#F0FDFA]
          selection:bg-[#2DD4BF]/30
        "
      >
        

        <Navbar
          setActiveKeyValue={setActiveKeyValue}
          setActiveImage={setActiveImage}
          setActivePdf={setActivePdf}
          setActiveAudio={setActiveAudio}
          setActiveVideo={setActiveVideo}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setAIActive={setAIActive}
        />

        {/* Main workspace */}
        <main
          className="
            min-h-dvh min-w-0 pt-[72px]
            lg:ml-64
          "
        >
          <div
            className={
              activeKeyValue || activeImage || activePdf || activeAudio || activeVideo
                ? "relative min-w-0"
                : "px-4 py-7 sm:px-6 sm:py-9 lg:px-8 xl:px-10"
            }
          >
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
                ) : activeAudio ? (
                  <Audio
                    audio={audio}
                    setAudio={setAudio}
                    userCredentials={userCredentials}
                  />
                ) : activeVideo ? (
                  <Video
                    video={video}
                    setVideo={setVideo}
                    userCredentials={userCredentials}
                  />
                ) : aiActive ? (
                  <AskAI />
                ) : (
                  renderOverview()
                )}
              </>
            ) : isLoaded && !user ? (
              <div className="flex min-h-[60vh] items-center justify-center p-4">
                <div className="w-full max-w-md rounded-2xl border border-[#234047] bg-[#10282E] p-8 text-center">
                  <LockKeyhole className="mx-auto mb-4 h-9 w-9 text-[#2DD4BF]" />

                  <h2 className="text-xl font-semibold">
                    Sign in required
                  </h2>

                  <p className="mt-2 text-sm text-[#94B8BC]">
                    Please sign in to access your vault.
                  </p>

                  <button
                    type="button"
                    onClick={() => router.push("/")}
                    className="mt-6 w-full cursor-pointer rounded-xl bg-[#2DD4BF] px-4 py-3 font-semibold text-[#07191E] hover:bg-[#5EEAD4]"
                  >
                    Back to homepage
                  </button>
                </div>
              </div>
            ) : fetchError ? (
              <div className="flex min-h-[60vh] items-center justify-center p-4">
                <div className="w-full max-w-md rounded-2xl border border-[#234047] bg-[#10282E] p-8 text-center">
                  <AlertCircle className="mx-auto mb-4 h-10 w-10 text-[#F87171]" />

                  <h2 className="text-xl font-semibold">
                    Unable to load workspace
                  </h2>

                  <p className="mt-3 break-words text-sm text-[#94B8BC]">
                    {fetchError}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setFetchError("");
                      setRetryCount((prev) => prev + 1);
                    }}
                    className="
                      mt-6 w-full cursor-pointer
                      rounded-xl bg-[#2DD4BF]
                      px-4 py-3 text-sm font-semibold
                      text-[#07191E]
                      hover:bg-[#5EEAD4]
                    "
                  >
                    Try again
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={
                  activeKeyValue || activeImage || activePdf || activeAudio || activeVideo
                    ? "p-4 sm:p-8"
                    : ""
                }
              >
                <DashboardSkeleton />
              </div>
            )}
          </div>
        </main>
      </div>
    </MotionConfig>
  );
};

export default DashboardPage;