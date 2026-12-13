"use client";

import React from "react";

import {
  LockKeyhole,
  KeyRound,
  Plus,
  ShieldCheck,
} from "lucide-react";

import {
  motion,
  MotionConfig,
} from "framer-motion";

export default function NoKeyValueFound({
  addKeyValuePopUp,
  setAddKeyValuePopUp,
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="
          relative flex w-full min-w-0
          flex-col items-center justify-center
          overflow-hidden rounded-2xl
          px-4 py-10
          text-center
          sm:px-8 sm:py-14
          lg:py-16
        "
      >
        {/* Subtle background glow */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute left-1/2 top-0
            h-64 w-64
            -translate-x-1/2
            rounded-full
            bg-[#2DD4BF]/5
            blur-[80px]
          "
        />

        {/* Vault illustration */}
        <div
          aria-hidden="true"
          className="
            relative mb-7
            flex h-[160px] w-[220px]
            shrink-0 items-center justify-center
          "
        >
          {/* Outer decorative circle */}
          <div
            className="
              absolute h-[150px] w-[150px]
              rounded-full
              bg-[#2DD4BF]/[0.025]
            "
          />

          {/* Dashed orbit */}
          <div
            className="
              absolute h-[120px] w-[120px]
              rounded-full
              border border-dashed
              border-[#234047]
            "
          />

          {/* Main lock icon */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              duration: 0.4,
              delay: 0.1,
            }}
            className="
              relative z-10
              flex h-[88px] w-[88px]
              items-center justify-center
              rounded-full
              border border-[#2DD4BF]/20
              bg-[#17343B]
              shadow-xl shadow-[#2DD4BF]/5
            "
          >
            <LockKeyhole
              className="
                h-10 w-10
                text-[#2DD4BF]
              "
              strokeWidth={1.5}
            />
          </motion.div>

          {/* Floating key icon */}
          <motion.div
            initial={{
              opacity: 0,
              x: -10,
              rotate: -20,
            }}
            animate={{
              opacity: 1,
              x: 0,
              rotate: -12,
            }}
            transition={{
              duration: 0.4,
              delay: 0.2,
            }}
            className="
              absolute left-3 top-7
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              border border-[#234047]
              bg-[#10282E]
              shadow-lg shadow-black/10
            "
          >
            <KeyRound
              className="
                h-5 w-5
                text-[#94B8BC]
              "
              strokeWidth={1.7}
            />
          </motion.div>

          {/* Floating plus icon */}
          <motion.div
            initial={{
              opacity: 0,
              x: 10,
              rotate: 20,
            }}
            animate={{
              opacity: 1,
              x: 0,
              rotate: 10,
            }}
            transition={{
              duration: 0.4,
              delay: 0.3,
            }}
            className="
              absolute bottom-6 right-3
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              border border-[#2DD4BF]/30
              bg-[#10282E]
              shadow-lg shadow-black/10
            "
          >
            <Plus
              className="
                h-5 w-5
                text-[#2DD4BF]
              "
            />
          </motion.div>

          {/* Decorative dots */}
          <span
            className="
              absolute right-10 top-3
              h-1.5 w-1.5
              rounded-full bg-[#2DD4BF]/60
            "
          />

          <span
            className="
              absolute bottom-10 left-5
              h-1 w-1
              rounded-full bg-[#2DD4BF]/40
            "
          />

          <span
            className="
              absolute bottom-1 right-20
              h-1 w-1
              rounded-full bg-[#94B8BC]/40
            "
          />
        </div>

        {/* Empty-state content */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            delay: 0.15,
          }}
          className="relative max-w-md space-y-3"
        >
          <h2
            className="
              text-xl font-bold
              tracking-tight
              text-[#F0FDFA]
              sm:text-2xl
            "
          >
            No secrets found
          </h2>

          <p
            className="
              mx-auto max-w-sm
              text-sm leading-relaxed
              text-[#94B8BC]
              sm:text-[15px]
            "
          >
            Add passwords, important notes, access
            keys and other private information to
            your personal vault.
          </p>
        </motion.div>

        {/* Add secret CTA */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          disabled={addKeyValuePopUp}
          onClick={() => setAddKeyValuePopUp(true)}
          className="
            relative mt-7
            flex h-12 w-full max-w-[200px]
            cursor-pointer
            items-center justify-center gap-2
            rounded-xl
            bg-[#2DD4BF] px-6
            text-sm font-semibold
            text-[#07191E]
            shadow-lg shadow-[#2DD4BF]/10
            transition-colors duration-200
            hover:bg-[#5EEAD4]
            focus-visible:outline-2
            focus-visible:outline-offset-4
            focus-visible:outline-[#2DD4BF]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >
          <Plus className="h-5 w-5" />

          Add Secret
        </motion.button>

        {/* Footer information */}
        <div
          className="
            relative mt-5
            flex items-center
            justify-center gap-1.5
          "
        >
          <ShieldCheck
            className="
              h-3.5 w-3.5
              text-[#94B8BC]/70
            "
          />

          <p className="text-[11px] text-[#94B8BC]/70">
            Your personal vault workspace
          </p>
        </div>
      </motion.div>
    </MotionConfig>
  );
}