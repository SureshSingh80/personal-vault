"use client";

import { SignInButton, SignUpButton, useUser, useClerk } from "@clerk/nextjs";
import HomePageSkeletonLoader from "@/components/HomePageSkeletonLoader";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";

import {
  ShieldCheck,
  LockKeyhole,
  KeyRound,
  FileText,
  Image as ImageIcon,
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Loader2,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Download,
  Fingerprint,
  Bot,
  Send,
  MessageSquare,
  Database,
  Search,
  UserRound,
  Copy,
  Check,
  Pause,
  Play,
} from "lucide-react";

// ======================================================
// FEATURE CONFIGURATION
// ======================================================

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered Retrieval",
    description:
      "Find your stored information using natural language. Simply ask your AI assistant instead of searching manually.",
    label: "Intelligent assistance",
  },
  {
    icon: KeyRound,
    title: "Personal Secrets",
    description:
      "Organize your important credentials, personal information and key-value data in one dedicated workspace.",
    label: "Key-value storage",
  },
  {
    icon: FileText,
    title: "Document Vault",
    description:
      "Store, organize and retrieve your important PDF documents whenever you need them.",
    label: "PDF documents",
  },
  {
    icon: ImageIcon,
    title: "Private Gallery",
    description:
      "Manage your personal images and retrieve matching files through simple AI-powered conversations.",
    label: "Image storage",
  },
];

// ======================================================
// STATIC AI DEMO DATA
// No API calls or actual private information
// ======================================================

const demoExamples = [
  {
    id: "image",
    label: "Images",
    icon: ImageIcon,
    question: "John Doe ka Aadhaar card image dikhao.",
    response: "I found a matching image in your personal vault.",
    fileName: "aadhaar_card.jpg",
  },
  {
    id: "key-value",
    label: "Key-value",
    icon: KeyRound,
    question: "Mere Wi-Fi network ka naam kya hai?",
    response: "Here is the information I found in your saved secrets.",
    key: "Wi-Fi Network",
    value: "Home_Network",
  },
  {
    id: "pdf",
    label: "PDFs",
    icon: FileText,
    question: "Meri MCA marksheet PDF dikhao.",
    response: "I found a matching PDF document in your vault.",
    fileName: "MCA_Marksheet.pdf",
  },
];

// ======================================================
// ANIMATION CONFIGURATION
// ======================================================

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

// ======================================================
// BUTTON STYLES
// ======================================================

const primaryButton = `
  group inline-flex min-h-12 items-center justify-center
  gap-2 rounded-xl bg-[#2DD4BF] px-6 py-3.5
  text-sm font-bold text-[#07191E]
  shadow-[0_4px_25px_rgba(45,212,191,0.12)]
  transition-all duration-300
  hover:bg-[#5EEAD4]
  hover:shadow-[0_6px_30px_rgba(45,212,191,0.25)]
  active:scale-[0.98]
  focus-visible:outline-2
  focus-visible:outline-offset-4
  focus-visible:outline-[#2DD4BF]
  disabled:cursor-not-allowed disabled:opacity-60
  cursor-pointer
`;

const secondaryButton = `
  group inline-flex min-h-12 items-center justify-center
  gap-2 rounded-xl border border-[#234047]
  bg-[#10282E]/70 px-6 py-3.5
  text-sm font-semibold text-[#F0FDFA]
  transition-all duration-300
  hover:border-[#2DD4BF]/50
  hover:bg-[#10282E]
  active:scale-[0.98]
  focus-visible:outline-2
  focus-visible:outline-offset-4
  focus-visible:outline-[#2DD4BF]
  disabled:cursor-not-allowed disabled:opacity-60
  cursor-pointer
`;

// ======================================================
// BRAND COMPONENT
// ======================================================

function Brand() {
  return (
    <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
      <div
        className="
          flex h-10 w-10 shrink-0 items-center
          justify-center rounded-xl
          border border-[#2DD4BF]/25
          bg-[#2DD4BF]/10 text-[#2DD4BF]
          sm:h-11 sm:w-11
        "
      >
        <ShieldCheck size={24} strokeWidth={1.8} />
      </div>

      <div>
        <span className="text-lg font-bold tracking-tight sm:text-xl">
          Secret<span className="text-[#2DD4BF]">Docs.</span>
        </span>

        <p
          className="
            hidden text-[10px] tracking-wider
            text-[#94B8BC] sm:block
          "
        >
          AI-POWERED PERSONAL VAULT
        </p>
      </div>
    </div>
  );
}

// ======================================================
// DEMO IMAGE RESPONSE
// Illustrative document, not a real identity card
// ======================================================

function ImageResponse({ example }) {
  return (
    <div
      className="
        overflow-hidden rounded-xl
        border border-[#234047] bg-[#07191E]/80
      "
    >
      <div className="p-3 sm:p-4">
        <div
          className="
            relative overflow-hidden rounded-lg
            border border-[#C6DAD5]
            bg-gradient-to-br from-[#EAF5F1] to-[#CDE5DF]
            p-3 text-[#173C39] sm:p-4
          "
        >
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -right-10 -top-10 h-36 w-36
              rounded-full border-[20px]
              border-[#173C39]/5
            "
          />

          <div
            className="
              flex items-center gap-2
              border-b border-[#173C39]/15 pb-2
            "
          >
            <Fingerprint size={19} />

            <span
              className="
                text-[9px] font-bold
                tracking-widest sm:text-[10px]
              "
            >
              SAMPLE IDENTITY DOCUMENT
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3 sm:gap-4">
            <div
              className="
                flex h-16 w-14 shrink-0 items-center
                justify-center rounded-md
                border border-[#173C39]/10
                bg-[#173C39]/10
                sm:h-20 sm:w-16
              "
            >
              <UserRound size={32} strokeWidth={1.3} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold sm:text-sm">John Doe</p>

              <p className="mt-1 text-[10px] sm:text-xs">XXXX XXXX XXXX</p>

              <p className="mt-1 text-[9px] opacity-70">
                Illustrative image preview
              </p>
            </div>
          </div>

          <div
            className="
              mt-3 border-t border-[#173C39]/15
              pt-2 text-center text-[8px]
              font-semibold tracking-wider
            "
          >
            DEMO ONLY — NOT A REAL ID
          </div>
        </div>
      </div>

      <div
        className="
          flex items-center justify-between gap-2
          border-t border-[#234047] p-3
        "
      >
        <div className="flex min-w-0 items-center gap-2">
          <ImageIcon size={18} className="shrink-0 text-[#2DD4BF]" />

          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{example.fileName}</p>

            <p className="mt-1 text-[10px] text-[#94B8BC]">Sample image</p>
          </div>
        </div>

        <span
          title="Download preview — available in the actual vault"
          className="
            inline-flex shrink-0 items-center gap-1.5
            rounded-lg bg-[#2DD4BF]/10
            px-2.5 py-2 text-[10px]
            font-semibold text-[#5EEAD4]
            sm:px-3 sm:text-xs
          "
        >
          <Download size={14} />
          Download
        </span>
      </div>
    </div>
  );
}

// ======================================================
// DEMO KEY-VALUE RESPONSE
// ======================================================

function KeyValueResponse({ example }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;

    const timeout = setTimeout(() => {
      setCopied(false);
    }, 1800);

    return () => clearTimeout(timeout);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(example.value);
      setCopied(true);
    } catch (error) {
      console.error("Unable to copy demo value:", error);
    }
  };

  return (
    <div
      className="
        rounded-xl border border-[#234047]
        bg-[#07191E]/80 p-4
      "
    >
      <div className="flex items-center gap-2 text-[#2DD4BF]">
        <KeyRound size={17} />

        <span className="text-[10px] font-semibold tracking-wider">
          SAVED INFORMATION
        </span>
      </div>

      <div
        className="
          mt-4 rounded-lg border border-[#234047]
          bg-[#10282E] p-3 sm:p-4
        "
      >
        <p className="text-xs text-[#94B8BC]">{example.key}</p>

        <div className="mt-2 flex items-center justify-between gap-3">
          <p
            className="
              min-w-0 break-all font-mono
              text-sm font-semibold text-[#5EEAD4]
              sm:text-base
            "
          >
            {example.value}
          </p>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Copied" : "Copy sample value"}
            className="
              flex h-8 w-8 shrink-0 cursor-pointer
              items-center justify-center rounded-lg
              border border-[#234047]
              text-[#2DD4BF] transition-colors
              hover:bg-[#2DD4BF]/10
              focus-visible:outline-2
              focus-visible:outline-[#2DD4BF]
            "
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      <div
        className="
          mt-4 flex items-center gap-2
          text-[10px] text-[#94B8BC]
        "
      >
        <Database size={13} />
        Source: Sample key-value data
      </div>
    </div>
  );
}

// ======================================================
// DEMO PDF RESPONSE
// ======================================================

function PdfResponse({ example }) {
  return (
    <div
      className="
        overflow-hidden rounded-xl
        border border-[#234047] bg-[#07191E]/80
      "
    >
      <div className="flex flex-col items-center p-5 sm:p-6">
        <div
          className="
            relative flex h-20 w-16
            flex-col items-center justify-center
            rounded-lg border border-[#2DD4BF]/20
            bg-[#10282E] text-[#2DD4BF]
          "
        >
          <FileText size={34} strokeWidth={1.4} />

          <span
            className="
              mt-1 rounded bg-[#2DD4BF]/10
              px-2 py-0.5 text-[9px] font-bold
            "
          >
            PDF
          </span>
        </div>

        <p className="mt-4 break-all text-center text-sm font-semibold">
          {example.fileName}
        </p>

        <p className="mt-1 text-xs text-[#94B8BC]">Sample PDF document</p>
      </div>

      <div
        className="
          flex items-center justify-between gap-2
          border-t border-[#234047] p-3
        "
      >
        <span
          className="
            flex items-center gap-1.5
            text-[10px] text-[#94B8BC] sm:text-xs
          "
        >
          <FileText size={14} />
          Document preview
        </span>

        <span
          title="Download preview — available in the actual vault"
          className="
            inline-flex shrink-0 items-center gap-1.5
            rounded-lg bg-[#2DD4BF]/10
            px-3 py-2 text-[10px]
            font-semibold text-[#5EEAD4] sm:text-xs
          "
        >
          <Download size={14} />
          Download
        </span>
      </div>
    </div>
  );
}

// ======================================================
// ANIMATED AI CHATBOT DEMONSTRATION
// ======================================================

function AIChatDemo() {
  const reduceMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [typedQuestion, setTypedQuestion] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);

  const example = demoExamples[activeIndex];

  // Typing animation and response reveal
  useEffect(() => {
    setTypedQuestion("");
    setShowResponse(false);

    if (reduceMotion) {
      setTypedQuestion(example.question);
      setShowResponse(true);
      return;
    }

    let position = 0;
    let responseTimeout;

    const typingInterval = setInterval(() => {
      position += 1;

      setTypedQuestion(example.question.slice(0, position));

      if (position >= example.question.length) {
        clearInterval(typingInterval);

        responseTimeout = setTimeout(() => {
          setShowResponse(true);
        }, 650);
      }
    }, 28);

    return () => {
      clearInterval(typingInterval);
      clearTimeout(responseTimeout);
    };
  }, [example, reduceMotion]);

  // Automatically rotate completed conversations
  useEffect(() => {
    if (!autoPlay || !showResponse || reduceMotion) {
      return;
    }

    const timeout = setTimeout(() => {
      setActiveIndex((previous) => (previous + 1) % demoExamples.length);
    }, 6500);

    return () => clearTimeout(timeout);
  }, [autoPlay, showResponse, reduceMotion, activeIndex]);

  // Manual selection pauses automatic rotation
  const handleExampleChange = (index) => {
    setAutoPlay(false);
    setActiveIndex(index);
  };

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute -inset-5
          rounded-[40px] bg-[#2DD4BF]/8 blur-3xl
        "
      />

      <div
        className="
          relative overflow-hidden rounded-2xl
          border border-[#234047]
          bg-gradient-to-br from-[#10282E] to-[#0A2025]
          shadow-[0_25px_80px_rgba(0,0,0,0.4)]
          sm:rounded-3xl
        "
      >
        {/* Top glowing border */}
        <div
          aria-hidden="true"
          className="
            absolute inset-x-12 top-0 h-px
            bg-gradient-to-r from-transparent
            via-[#2DD4BF]/80 to-transparent
          "
        />

        {/* Chat header */}
        <div
          className="
            flex items-center justify-between gap-3
            border-b border-[#234047]
            p-4 sm:p-5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="
                relative flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-xl border border-[#2DD4BF]/25
                bg-[#2DD4BF]/10 text-[#2DD4BF]
                sm:h-12 sm:w-12
              "
            >
              <Bot size={25} strokeWidth={1.7} />

              <span
                className="
                  absolute -bottom-0.5 -right-0.5
                  h-3 w-3 rounded-full
                  border-2 border-[#10282E]
                  bg-[#2DD4BF]
                "
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-semibold sm:text-lg">Vault AI</h2>

              <p className="mt-0.5 text-[10px] text-[#94B8BC] sm:text-xs">
                Your personal AI assistant
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!reduceMotion && (
              <button
                type="button"
                onClick={() => setAutoPlay((previous) => !previous)}
                aria-label={
                  autoPlay
                    ? "Pause automatic examples"
                    : "Play automatic examples"
                }
                className="
                  flex h-8 w-8 cursor-pointer
                  items-center justify-center
                  rounded-lg border border-[#234047]
                  text-[#94B8BC] transition-colors
                  hover:border-[#2DD4BF]/40
                  hover:text-[#2DD4BF]
                  focus-visible:outline-2
                  focus-visible:outline-[#2DD4BF]
                "
              >
                {autoPlay ? <Pause size={14} /> : <Play size={14} />}
              </button>
            )}

            <span
              className="
                rounded-full border border-[#2DD4BF]/20
                bg-[#2DD4BF]/5 px-2.5 py-1.5
                text-[9px] font-semibold
                tracking-wider text-[#5EEAD4]
              "
            >
              DEMO
            </span>
          </div>
        </div>

        {/* Conversation area */}
        <div className="min-h-[365px] p-4 sm:min-h-[385px] sm:p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={example.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              {/* User message */}
              <div className="flex items-start justify-end gap-2">
                <div
                  className="
                    min-w-0 max-w-[88%]
                    rounded-2xl rounded-tr-sm
                    border border-[#2DD4BF]/10
                    bg-[#234047] px-3 py-3
                    text-xs leading-relaxed
                    text-[#F0FDFA] sm:px-4 sm:text-sm
                  "
                >
                  {typedQuestion}

                  {!showResponse && !reduceMotion && (
                    <span
                      aria-hidden="true"
                      className="
                        ml-0.5 inline-block h-3 w-0.5
                        animate-pulse bg-[#2DD4BF]
                        align-middle motion-reduce:animate-none
                      "
                    />
                  )}
                </div>

                <div
                  className="
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-full bg-[#234047]
                    text-[#94B8BC]
                  "
                >
                  <UserRound size={16} />
                </div>
              </div>

              {/* AI response */}
              <div className="flex items-start gap-2.5">
                <div
                  className="
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-lg border border-[#2DD4BF]/20
                    bg-[#2DD4BF]/10 text-[#2DD4BF]
                  "
                >
                  <Sparkles size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="
                      mb-2 text-[10px]
                      font-semibold text-[#5EEAD4]
                    "
                  >
                    Vault AI
                  </p>

                  {showResponse ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      <p
                        className="
                          mb-3 text-xs leading-relaxed
                          text-[#C6DEDB] sm:text-sm
                        "
                      >
                        {example.response}
                      </p>

                      {example.id === "image" && (
                        <ImageResponse example={example} />
                      )}

                      {example.id === "key-value" && (
                        <KeyValueResponse example={example} />
                      )}

                      {example.id === "pdf" && (
                        <PdfResponse example={example} />
                      )}
                    </motion.div>
                  ) : (
                    <div
                      className="
                        inline-flex items-center gap-1.5
                        rounded-xl border border-[#234047]
                        bg-[#07191E]/50 px-4 py-3
                      "
                      aria-label="Preparing demo response"
                    >
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          style={{
                            animationDelay: `${dot * 150}ms`,
                          }}
                          className="
                            h-1.5 w-1.5 animate-bounce
                            rounded-full bg-[#2DD4BF]
                            motion-reduce:animate-none
                          "
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Example selector */}
        <div className="px-4 pb-4 sm:px-5">
          <p
            className="
              mb-2.5 text-[10px] font-medium
              tracking-wide text-[#94B8BC]
            "
          >
            EXPLORE AI CAPABILITIES
          </p>

          <div
            className="grid grid-cols-3 gap-2"
            role="group"
            aria-label="AI demonstration examples"
          >
            {demoExamples.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeIndex === index;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleExampleChange(index)}
                  aria-pressed={isActive}
                  className={`
                    flex min-h-10 cursor-pointer
                    items-center justify-center gap-1.5
                    rounded-lg border px-2 py-2
                    text-[10px] font-medium
                    transition-all duration-200
                    focus-visible:outline-2
                    focus-visible:outline-[#2DD4BF]
                    sm:text-xs
                    ${
                      isActive
                        ? "border-[#2DD4BF]/40 bg-[#2DD4BF]/10 text-[#5EEAD4]"
                        : "border-[#234047] bg-[#07191E]/50 text-[#94B8BC] hover:border-[#2DD4BF]/30"
                    }
                  `}
                >
                  <Icon size={14} className="shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Decorative chatbot input */}
        <div className="border-t border-[#234047] p-4 sm:p-5">
          <div
            className="
              flex items-center gap-3
              rounded-xl border border-[#234047]
              bg-[#07191E]/70 px-3 py-2.5
            "
          >
            <MessageSquare size={17} className="shrink-0 text-[#94B8BC]" />

            <span className="flex-1 text-xs text-[#94B8BC] sm:text-sm">
              Ask anything from your vault...
            </span>

            <span
              aria-hidden="true"
              className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg bg-[#2DD4BF]
                text-[#07191E]
              "
            >
              <Send size={15} />
            </span>
          </div>

          <p
            className="
              mt-3 text-center text-[10px]
              leading-relaxed text-[#94B8BC]
            "
          >
            Interactive demonstration · Sample data only
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        <Sparkles size={13} className="text-[#2DD4BF]" />

        <p className="text-[11px] tracking-wide text-[#94B8BC]">
          Powered by Google Gemini
        </p>
      </div>
    </div>
  );
}

// ======================================================
// HOW IT WORKS SECTION
// ======================================================

function HowItWorks() {
  const steps = [
    {
      icon: Database,
      number: "01",
      title: "Store your information",
      description:
        "Save your personal secrets, images and PDF documents in your vault.",
    },
    {
      icon: MessageSquare,
      number: "02",
      title: "Ask in natural language",
      description:
        "Tell your AI assistant what you are looking for using everyday language.",
    },
    {
      icon: Search,
      number: "03",
      title: "Retrieve what you need",
      description:
        "Get matching information, image previews or downloadable documents.",
    },
  ];

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="
        mx-auto w-full max-w-[1440px]
        px-4 pb-16 sm:px-8
        lg:px-12 lg:pb-24
      "
    >
      <div
        className="
          overflow-hidden rounded-2xl
          border border-[#234047]
          bg-gradient-to-br from-[#10282E]/80
          to-[#07191E] p-5
          sm:rounded-3xl sm:p-8 lg:p-12
        "
      >
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mx-auto mb-10 max-w-xl text-center"
        >
          <span
            className="
              text-xs font-semibold
              tracking-[0.2em] text-[#2DD4BF]
            "
          >
            SIMPLE BY DESIGN
          </span>

          <h2
            id="how-it-works-heading"
            className="
              mt-4 text-2xl font-bold
              tracking-tight sm:text-3xl lg:text-4xl
            "
          >
            From stored to found.
          </h2>

          <p
            className="
              mt-4 text-sm leading-relaxed
              text-[#94B8BC] sm:text-base
            "
          >
            Three simple steps to a smarter and more organized digital life.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.article
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.12,
                }}
                className="
                  relative rounded-2xl
                  border border-[#234047]
                  bg-[#07191E]/60 p-5
                  transition-colors duration-300
                  hover:border-[#2DD4BF]/35
                  sm:p-6
                "
              >
                <span
                  className="
                    absolute right-5 top-4
                    text-3xl font-bold
                    text-[#2DD4BF]/15
                  "
                >
                  {step.number}
                </span>

                <div
                  className="
                    mb-5 flex h-12 w-12
                    items-center justify-center
                    rounded-xl bg-[#2DD4BF]/10
                    text-[#2DD4BF]
                  "
                >
                  <Icon size={23} strokeWidth={1.7} />
                </div>

                <h3 className="font-semibold">{step.title}</h3>

                <p
                  className="
                    mt-3 text-sm leading-7
                    text-[#94B8BC]
                  "
                >
                  {step.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ======================================================
// MAIN HOME COMPONENT
// ======================================================

export default function Home() {
  const { isSignedIn, user, isLoaded } = useUser();
  const { signOut } = useClerk();

  const router = useRouter();

  const [loading, setLoading] = useState(null);
  const [logoutError, setLogoutError] = useState("");

  const reduceMotion = useReducedMotion();

  // Existing dashboard navigation logic
  const handleDashboard = () => {
    setLoading("dashboard-loader");
    router.push("/dashboard");
  };

  // Existing logout logic with UI error recovery
  const handleLogout = async () => {
    setLoading("logout-loader");
    setLogoutError("");

    try {
      await signOut();
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutError("Unable to sign out. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  // Existing Clerk authentication loading state
  if (!isLoaded) {
    return <HomePageSkeletonLoader />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          relative isolate flex min-h-dvh flex-col
          overflow-hidden bg-[#07191E]
          font-sans text-[#F0FDFA]
          selection:bg-[#2DD4BF]/30
          selection:text-white
        "
      >
        {/* ================= BACKGROUND ================= */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            opacity-25
            [background-image:linear-gradient(to_right,#234047_1px,transparent_1px),linear-gradient(to_bottom,#234047_1px,transparent_1px)]
            [background-size:48px_48px]
            [mask-image:linear-gradient(to_bottom,black,transparent_80%)]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-40 -top-40 -z-10
            h-[550px] w-[550px]
            rounded-full bg-[#2DD4BF]/8 blur-[140px]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -left-40 top-[40%] -z-10
            h-[400px] w-[400px]
            rounded-full bg-teal-700/10 blur-[130px]
          "
        />

        {/* ================= NAVBAR ================= */}

        <header
          className="
            relative z-20 border-b
            border-[#234047]/70
            bg-[#07191E]/80 backdrop-blur-xl
          "
        >
          <nav
            aria-label="Main navigation"
            className="
              mx-auto flex max-w-[1440px]
              items-center justify-between gap-3
              px-4 py-4 sm:px-8 lg:px-12
            "
          >
            <Brand />

            {!isSignedIn ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <SignInButton mode="modal" forceRedirectUrl="/dashboard">
                  <button
                    type="button"
                    className="
                      hidden min-h-10 cursor-pointer
                      rounded-lg px-4 py-2 text-sm
                      font-medium text-[#94B8BC]
                      transition-colors
                      hover:text-[#F0FDFA]
                      focus-visible:outline-2
                      focus-visible:outline-[#2DD4BF]
                      sm:inline-flex
                    "
                  >
                    Sign in
                  </button>
                </SignInButton>

                <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
                  <button
                    type="button"
                    className="
                      inline-flex min-h-10 cursor-pointer
                      items-center justify-center gap-1.5
                      rounded-lg border border-[#2DD4BF]/30
                      bg-[#2DD4BF]/10 px-3 py-2
                      text-xs font-semibold text-[#5EEAD4]
                      transition-colors
                      hover:bg-[#2DD4BF]/20
                      focus-visible:outline-2
                      focus-visible:outline-[#2DD4BF]
                      sm:px-4 sm:text-sm
                    "
                  >
                    Get started
                    <ChevronRight size={15} />
                  </button>
                </SignUpButton>
              </div>
            ) : (
              <div
                className="
                  flex min-w-0 items-center gap-2
                  rounded-full border border-[#234047]
                  bg-[#10282E]/70 p-1.5 sm:pr-4
                "
              >
                {user?.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt="Your profile"
                    className="
                      h-8 w-8 shrink-0
                      rounded-full object-cover
                    "
                  />
                ) : (
                  <div
                    className="
                      flex h-8 w-8 shrink-0
                      items-center justify-center
                      rounded-full bg-[#2DD4BF]/15
                      text-[#2DD4BF]
                    "
                  >
                    <UserRound size={18} />
                  </div>
                )}

                <span
                  className="
                    hidden max-w-32 truncate
                    text-sm font-medium sm:block
                  "
                >
                  {user?.firstName || "My account"}
                </span>
              </div>
            )}
          </nav>
        </header>

        {/* ================= MAIN CONTENT ================= */}

        <main className="relative flex flex-1 flex-col">
          {/* ================= HERO SECTION ================= */}

          <section
            className="
              mx-auto grid w-full max-w-[1440px]
              grid-cols-1 items-center gap-12
              px-4 pb-16 pt-14
              sm:px-8 sm:pb-20 sm:pt-20
              lg:grid-cols-[1.05fr_0.95fr]
              lg:gap-14 lg:px-12 lg:py-24
              xl:gap-20 xl:py-28
            "
          >
            {/* Left hero content */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="min-w-0"
            >
              {/* AI badge */}
              <motion.div
                variants={itemVariants}
                className="
                  mb-6 inline-flex max-w-full
                  items-center gap-2 rounded-full
                  border border-[#2DD4BF]/20
                  bg-[#2DD4BF]/5 px-3 py-2
                  text-[10px] font-semibold
                  tracking-widest text-[#5EEAD4]
                  sm:px-4 sm:text-xs
                "
              >
                <Sparkles size={14} className="shrink-0" />
                YOUR INTELLIGENT DIGITAL VAULT
              </motion.div>

              {/* Hero heading */}
              <motion.h1
                variants={itemVariants}
                className="
                  text-[clamp(2.5rem,5vw,4.8rem)]
                  font-bold leading-[1.12]
                  tracking-[-0.045em]
                "
              >
                {isSignedIn ? (
                  <>
                    Welcome back,
                    <br />
                    <span
                      className="
                        break-words bg-gradient-to-r
                        from-[#2DD4BF] to-[#99F6E4]
                        bg-clip-text text-transparent
                      "
                    >
                      {user?.firstName || "Explorer"}.
                    </span>
                  </>
                ) : (
                  <>
                    Don&apos;t just
                    <br />
                    store it.
                    <br />
                    <span
                      className="
                        bg-gradient-to-r
                        from-[#2DD4BF] to-[#99F6E4]
                        bg-clip-text text-transparent
                      "
                    >
                      Ask for it.
                    </span>
                  </>
                )}
              </motion.h1>

              {/* Hero description */}
              <motion.p
                variants={itemVariants}
                className="
                  mt-6 max-w-xl text-sm
                  leading-relaxed text-[#94B8BC]
                  sm:text-base sm:leading-8 lg:text-lg
                "
              >
                {isSignedIn
                  ? "Your intelligent personal workspace is ready. Access your stored secrets, documents and images, or simply ask your AI assistant to find what you need."
                  : "Store your secrets, important documents and personal images in one private vault. Retrieve what you need using everyday language with your intelligent AI assistant."}
              </motion.p>

              {/* Authentication buttons */}
              <motion.div
                variants={itemVariants}
                className="
                  mt-8 flex flex-col gap-3
                  min-[480px]:flex-row sm:mt-10
                "
              >
                {!isSignedIn ? (
                  <>
                    <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
                      <button type="button" className={primaryButton}>
                        <Sparkles size={17} />
                        Create your vault
                        <ArrowRight
                          size={18}
                          className="
                            transition-transform duration-300
                            group-hover:translate-x-1
                          "
                        />
                      </button>
                    </SignUpButton>

                    <SignInButton mode="modal" forceRedirectUrl="/dashboard">
                      <button type="button" className={secondaryButton}>
                        <LockKeyhole size={17} />
                        Sign in
                      </button>
                    </SignInButton>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleDashboard}
                      disabled={Boolean(loading)}
                      aria-busy={loading === "dashboard-loader"}
                      className={primaryButton}
                    >
                      {loading === "dashboard-loader" ? (
                        <>
                          <Loader2
                            size={18}
                            className="animate-spin motion-reduce:animate-none"
                          />
                          Opening dashboard...
                        </>
                      ) : (
                        <>
                          <LayoutDashboard size={18} />
                          Open dashboard
                          <ArrowRight size={18} />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={Boolean(loading)}
                      aria-busy={loading === "logout-loader"}
                      className={secondaryButton}
                    >
                      {loading === "logout-loader" ? (
                        <>
                          <Loader2
                            size={17}
                            className="animate-spin motion-reduce:animate-none"
                          />
                          Logging out...
                        </>
                      ) : (
                        <>
                          <LogOut size={17} />
                          Sign out
                        </>
                      )}
                    </button>
                  </>
                )}
              </motion.div>

              {logoutError && (
                <p
                  role="alert"
                  className="
                    mt-4 rounded-lg border
                    border-red-400/20 bg-red-400/5
                    p-3 text-sm text-red-300
                  "
                >
                  {logoutError}
                </p>
              )}

              {/* Supporting information */}
              <motion.div
                variants={itemVariants}
                className="
                  mt-8 flex flex-wrap items-center
                  gap-x-5 gap-y-3 text-xs
                  text-[#94B8BC] sm:text-sm
                "
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#2DD4BF]" />
                  Natural language search
                </span>

                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#2DD4BF]" />
                  Personal workspace
                </span>
              </motion.div>

              {/* Supported data types */}
              <motion.div
                variants={itemVariants}
                className="
                  mt-9 flex flex-wrap gap-2
                  border-t border-[#234047]/70 pt-6
                "
              >
                {[
                  { icon: KeyRound, label: "Key-value" },
                  { icon: ImageIcon, label: "Images" },
                  { icon: FileText, label: "PDF documents" },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <span
                      key={item.label}
                      className="
                        inline-flex items-center gap-2
                        rounded-lg border border-[#234047]
                        bg-[#10282E]/50 px-3 py-2
                        text-xs text-[#94B8BC]
                      "
                    >
                      <Icon size={14} className="text-[#2DD4BF]" />
                      {item.label}
                    </span>
                  );
                })}
              </motion.div>
            </motion.div>

            {/* Right AI chatbot demonstration */}
            <motion.div
              initial={{
                opacity: 0,
                y: reduceMotion ? 0 : 25,
                scale: reduceMotion ? 1 : 0.97,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              transition={{
                duration: 0.7,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="min-w-0"
            >
              <AIChatDemo />
            </motion.div>
          </section>

          {/* ================= FEATURES ================= */}

          <section
            aria-labelledby="features-heading"
            className="
              mx-auto w-full max-w-[1440px]
              px-4 pb-16 sm:px-8
              lg:px-12 lg:pb-24
            "
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="
                mb-8 border-t border-[#234047]/70
                pt-10 sm:mb-10 sm:pt-14
              "
            >
              <span
                className="
                  text-xs font-semibold
                  tracking-[0.2em] text-[#2DD4BF]
                "
              >
                MORE THAN JUST STORAGE
              </span>

              <h2
                id="features-heading"
                className="
                  mt-4 text-2xl font-bold
                  tracking-tight sm:text-3xl lg:text-4xl
                "
              >
                Everything that matters, together.
              </h2>

              <p
                className="
                  mt-4 max-w-2xl text-sm
                  leading-relaxed text-[#94B8BC]
                  sm:text-base
                "
              >
                An intelligent workspace that brings your personal information
                and AI-powered retrieval together.
              </p>
            </motion.div>

            <div
              className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2 xl:grid-cols-4 lg:gap-6
              "
            >
              {features.map((feature, index) => {
                const Icon = feature.icon;
                const isAI = index === 0;

                return (
                  <motion.article
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.08,
                    }}
                    className={`
                      group relative flex flex-col
                      overflow-hidden rounded-2xl
                      border p-5 sm:p-7
                      transition-all duration-300
                      hover:border-[#2DD4BF]/40
                      hover:shadow-[0_8px_35px_rgba(45,212,191,0.06)]
                      ${
                        isAI
                          ? "border-[#2DD4BF]/30 bg-gradient-to-br from-[#2DD4BF]/10 to-[#10282E]/70"
                          : "border-[#234047] bg-[#10282E]/60 hover:bg-[#10282E]"
                      }
                    `}
                  >
                    <div
                      aria-hidden="true"
                      className="
                        pointer-events-none absolute
                        -right-12 -top-12 h-32 w-32
                        rounded-full bg-[#2DD4BF]/10
                        opacity-0 blur-2xl
                        transition-opacity duration-500
                        group-hover:opacity-100
                      "
                    />

                    <div
                      className="
                        relative mb-5 flex h-12 w-12
                        items-center justify-center
                        rounded-xl border border-[#2DD4BF]/15
                        bg-[#2DD4BF]/10 text-[#2DD4BF]
                        transition-colors
                        group-hover:bg-[#2DD4BF]/20
                      "
                    >
                      <Icon size={24} strokeWidth={1.7} />
                    </div>

                    <h3 className="relative text-lg font-semibold">
                      {feature.title}
                    </h3>

                    <p
                      className="
                        relative mt-3 flex-1
                        text-sm leading-7 text-[#94B8BC]
                      "
                    >
                      {feature.description}
                    </p>

                    <div
                      className="
                        relative mt-5 border-t
                        border-[#234047]/70 pt-4
                        text-[11px] font-medium
                        text-[#5EEAD4]
                      "
                    >
                      {feature.label}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* ================= HOW IT WORKS ================= */}

          <HowItWorks />

          {/* ================= FINAL CTA ================= */}

          <section
            className="
              mx-auto w-full max-w-[1440px]
              px-4 pb-16 sm:px-8
              lg:px-12 lg:pb-24
            "
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="
                relative isolate overflow-hidden
                rounded-2xl border border-[#2DD4BF]/20
                bg-[#10282E]/60 px-5 py-12
                text-center sm:rounded-3xl
                sm:px-10 sm:py-16
              "
            >
              <div
                aria-hidden="true"
                className="
                  pointer-events-none absolute
                  -top-32 left-1/2 -z-10
                  h-64 w-64 -translate-x-1/2
                  rounded-full bg-[#2DD4BF]/15
                  blur-[100px]
                "
              />

              <div
                className="
                  mx-auto mb-6 flex h-14 w-14
                  items-center justify-center
                  rounded-2xl border border-[#2DD4BF]/20
                  bg-[#2DD4BF]/10 text-[#2DD4BF]
                "
              >
                <Sparkles size={27} strokeWidth={1.7} />
              </div>

              <h2
                className="
                  mx-auto max-w-2xl text-2xl
                  font-bold tracking-tight
                  sm:text-3xl lg:text-4xl
                "
              >
                Your information.
                <span className="text-[#2DD4BF]"> One conversation away.</span>
              </h2>

              <p
                className="
                  mx-auto mt-4 max-w-xl
                  text-sm leading-relaxed
                  text-[#94B8BC] sm:text-base
                "
              >
                Experience a smarter way to organize and retrieve your personal
                digital information.
              </p>

              <div className="mt-8 flex justify-center">
                {!isSignedIn ? (
                  <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
                    <button type="button" className={primaryButton}>
                      Create your personal vault
                      <ArrowRight size={18} />
                    </button>
                  </SignUpButton>
                ) : (
                  <button
                    type="button"
                    onClick={handleDashboard}
                    disabled={Boolean(loading)}
                    aria-busy={loading === "dashboard-loader"}
                    className={primaryButton}
                  >
                    {loading === "dashboard-loader" ? (
                      <>
                        <Loader2
                          size={18}
                          className="animate-spin motion-reduce:animate-none"
                        />
                        Opening dashboard...
                      </>
                    ) : (
                      <>
                        <LayoutDashboard size={18} />
                        Open your dashboard
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          </section>
        </main>

        {/* ================= FOOTER ================= */}

        <footer
          className="
            border-t border-[#234047]/70
            bg-[#07191E]/60
          "
        >
          <div
            className="
              mx-auto flex max-w-[1440px]
              flex-col items-center justify-between
              gap-5 px-4 py-7
              sm:flex-row sm:px-8 lg:px-12
            "
          >
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#2DD4BF]" />

              <p className="text-xs text-[#94B8BC]">
                © {new Date().getFullYear()} Secret Docs.
              </p>
            </div>

            <p
              className="
                text-center text-xs
                tracking-wide text-[#94B8BC]
              "
            >
              Your privacy. Your intelligence. Your control.
            </p>

            <div
              className="
                flex items-center gap-1.5
                text-xs text-[#94B8BC]
              "
            >
              <Sparkles size={14} className="text-[#2DD4BF]" />
              AI-powered personal vault
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
