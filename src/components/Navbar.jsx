
"use client";

import React, { useState } from "react";
import { UserButton } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

import {
  ShieldCheck,
  LayoutDashboard,
  KeyRound,
  Images,
  FileText,
  Music,
  Video,
  Sparkles,
  Menu,
  X,
  ChevronRight,
  LockKeyhole,
  ArrowUpRight,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  MotionConfig,
} from "framer-motion";

const navigationItems = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "keyValue",
    label: "Personal Secrets",
    icon: KeyRound,
  },
  {
    id: "image",
    label: "Image Vault",
    icon: Images,
  },
  {
    id: "pdf",
    label: "PDF Documents",
    icon: FileText,
  },
  {
    id: "audio",
    label: "Audio Vault",
    icon: Music,
  },
  {
    id: "video",
    label: "Video Vault",
    icon: Video,
  },
];

const Navbar = ({
  setActiveKeyValue,
  setActiveImage,
  setActivePdf,
  setActiveAudio,
  setActiveVideo,
  activeTab,
  setActiveTab,
  setAIActive
}) => {
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const currentTab = activeTab || "overview";

  const currentPage =
    navigationItems.find(
      (item) => item.id === currentTab
    )?.label || "Overview";

  const handleNavigation = (tab) => {
    setActiveKeyValue(tab === "keyValue");
    setActiveImage(tab === "image");
    setActivePdf(tab === "pdf");
    setActiveAudio(tab === "audio");
    setActiveVideo(tab === "video");
  
    setAIActive(false);

    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleAiNavigation = (tab) => {
    setActiveKeyValue(false);
    setActiveImage(false);
    setActivePdf(false);
    setActiveAudio(false);
    setActiveVideo(false);

    setAIActive(tab === "askAi");
    setActiveTab(tab);

    setMobileMenuOpen(false);
};

  const renderBrand = () => (
    <button
      type="button"
      onClick={() => handleNavigation("overview")}
      className="flex cursor-pointer items-center gap-3 text-left"
    >
      <div
        className="
          flex h-11 w-11 shrink-0 items-center
          justify-center rounded-xl
          border border-[#2DD4BF]/20
          bg-[#2DD4BF]/10
        "
      >
        <ShieldCheck className="h-6 w-6 text-[#2DD4BF]" />
      </div>

      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#F0FDFA]">
          Secret
          <span className="text-[#2DD4BF]">Docs</span>
        </h1>

        <p className="text-[11px] tracking-wide text-[#94B8BC]">
          Your intelligent vault
        </p>
      </div>
    </button>
  );

  const renderNavigation = () => (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6">
      <p
        className="
          mb-3 px-3 text-[10px] font-semibold
          uppercase tracking-[0.18em]
          text-[#94B8BC]
        "
      >
        Workspace
      </p>

      <nav
        aria-label="Workspace navigation"
        className="space-y-1.5"
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <motion.button
              type="button"
              key={item.id}
              onClick={() => handleNavigation(item.id)}
              aria-current={isActive ? "page" : undefined}
              whileTap={{ scale: 0.98 }}
              className={`
                relative flex w-full cursor-pointer
                items-center gap-3 rounded-xl
                border px-3 py-3 text-left
                text-sm font-medium
                transition-colors duration-200
                focus-visible:outline-2
                focus-visible:outline-[#2DD4BF]
                ${
                  isActive
                    ? "border-[#2DD4BF]/20 bg-[#2DD4BF]/10 text-[#5EEAD4]"
                    : "border-transparent text-[#94B8BC] hover:bg-[#17343B] hover:text-[#F0FDFA]"
                }
              `}
            >
              {isActive && (
                <span
                  className="
                    absolute left-0 top-1/2
                    h-6 w-[3px] -translate-y-1/2
                    rounded-r-full bg-[#2DD4BF]
                  "
                />
              )}

              <Icon className="h-[19px] w-[19px] shrink-0" />

              <span className="flex-1">
                {item.label}
              </span>

              {isActive && (
                <ChevronRight className="h-4 w-4" />
              )}
            </motion.button>
          );
        })}
      </nav>

      <div className="my-6 border-t border-[#234047]" />

      <p
        className="
          mb-3 px-3 text-[10px] font-semibold
          uppercase tracking-[0.18em]
          text-[#94B8BC]
        "
      >
        Intelligence
      </p>

      <motion.button
        type="button"
        onClick={()=>handleAiNavigation("askAi")}
        whileTap={{ scale: 0.98 }}
        className="
          group flex w-full cursor-pointer
          items-center gap-3 rounded-xl
          border border-[#2DD4BF]/15
          bg-[#2DD4BF]/5 px-3 py-3
          text-sm font-medium text-[#2DD4BF]
          transition-colors
          hover:bg-[#2DD4BF]/10
          focus-visible:outline-2
          focus-visible:outline-[#2DD4BF]
        "
      >
        <Sparkles className="h-5 w-5 shrink-0" />

        <span className="flex-1 text-left">
          Vault AI
        </span>

        <ArrowUpRight
          className="
            h-4 w-4 transition-transform
            group-hover:-translate-y-0.5
            group-hover:translate-x-0.5
          "
        />
      </motion.button>

      <div className="mt-auto pt-10">
        <div
          className="
            rounded-xl border border-[#234047]
            bg-[#10282E] p-4
          "
        >
          <div className="mb-2 flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-[#2DD4BF]" />

            <span className="text-xs font-semibold text-[#F0FDFA]">
              Personal workspace
            </span>
          </div>

          <p className="text-[11px] leading-relaxed text-[#94B8BC]">
            Your important information, organized
            in one place.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      {/* Desktop sidebar */}
      <aside
        className="
          fixed inset-y-0 left-0 z-40
          hidden w-64 flex-col
          border-r border-[#234047]
          bg-[#0B2026] lg:flex
        "
      >
        <div className="border-b border-[#234047] px-5 py-6">
          {renderBrand()}
        </div>

        {renderNavigation()}
      </aside>

      {/* Top navigation */}
      <header
        className="
          fixed left-0 right-0 top-0 z-40
          flex h-[72px] items-center
          justify-between gap-3
          border-b border-[#234047]
          bg-[#07191E]/95 px-4
          backdrop-blur-xl sm:px-6
          lg:left-64 lg:px-8
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileMenuOpen}
            className="
              flex h-10 w-10 shrink-0
              cursor-pointer items-center
              justify-center rounded-xl
              border border-[#234047]
              bg-[#10282E] text-[#F0FDFA]
              hover:bg-[#17343B] lg:hidden
            "
          >
            <Menu size={21} />
          </button>

          {/* Mobile brand */}
          <div className="flex items-center gap-2 lg:hidden">
            <ShieldCheck className="h-6 w-6 text-[#2DD4BF]" />

            <span className="font-bold tracking-tight text-[#F0FDFA]">
              Secret
              <span className="text-[#2DD4BF]">Docs</span>
            </span>
          </div>

          {/* Desktop breadcrumb */}
          <div className="hidden items-center gap-2 text-sm lg:flex">
            <span className="text-[#94B8BC]">
              Workspace
            </span>

            <ChevronRight className="h-4 w-4 text-[#507D80]" />

            <span className="font-medium text-[#F0FDFA]">
              {currentPage}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={()=>handleAiNavigation("askAi")}
            className="
              hidden cursor-pointer items-center
              gap-2 rounded-lg px-3 py-2
              text-sm font-medium text-[#2DD4BF]
              transition-colors
              hover:bg-[#2DD4BF]/10 sm:flex
            "
          >
            <Sparkles className="h-4 w-4" />
            Ask AI
          </button>

          <div className="hidden h-7 w-px bg-[#234047] sm:block" />

          <UserButton
            appearance={{
              elements: {
                avatarBox: "h-9 w-9 ring-2 ring-[#2DD4BF]/20",
              },
            }}
          />
        </div>
      </header>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="
                fixed inset-0 z-[60]
                bg-black/60 backdrop-blur-sm
                lg:hidden
              "
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "tween",
                duration: 0.25,
              }}
              className="
                fixed inset-y-0 left-0 z-[70]
                flex w-[min(290px,85vw)]
                flex-col border-r
                border-[#234047] bg-[#0B2026]
                shadow-2xl lg:hidden
              "
            >
              <div
                className="
                  flex items-center justify-between
                  gap-2 border-b border-[#234047]
                  px-4 py-5
                "
              >
                {renderBrand()}

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation"
                  className="
                    shrink-0 cursor-pointer rounded-lg
                    p-2 text-[#94B8BC]
                    hover:bg-[#17343B]
                    hover:text-white
                  "
                >
                  <X size={20} />
                </button>
              </div>

              {renderNavigation()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default Navbar;
