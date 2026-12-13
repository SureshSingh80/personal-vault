"use client";

import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  KeyRound,
  ImageIcon,
  FileText,
  Copy,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  User,
  SearchX,
  AlertCircle,
  MessageSquarePlus,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

import { askAI } from "@/utils/askAI";
import { createNewUser } from "@/utils/createNewUser";

import {
  toast,
  ToastContainer,
} from "react-toastify";


// ==========================================
// Suggested prompts
// ==========================================

const suggestions = [
  {
    icon: KeyRound,
    title: "Find a password",
    prompt: "What is my Email-ID password?",
  },
  {
    icon: ImageIcon,
    title: "Retrieve an image",
    prompt: "Show my hospital image",
  },
  {
    icon: FileText,
    title: "Find a document",
    prompt: "Show my MCA marksheet PDF",
  },
  {
    icon: KeyRound,
    title: "Find saved information",
    prompt: "Show github password",
  },
];


// ==========================================
// Shared button styles
// ==========================================

const primaryButton = `
  flex min-h-11 min-w-0
  cursor-pointer items-center justify-center
  gap-2 rounded-xl bg-[#2DD4BF]
  px-3 py-2.5
  text-sm font-semibold text-[#07191E]
  transition-colors duration-200
  hover:bg-[#5EEAD4]
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[#2DD4BF]
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

const secondaryButton = `
  flex min-h-11 min-w-0
  cursor-pointer items-center justify-center
  gap-2 rounded-xl
  border border-[#234047]
  bg-[#07191E]/60
  px-3 py-2.5
  text-sm font-medium text-[#94B8BC]
  transition-colors duration-200
  hover:border-[#2DD4BF]/30
  hover:bg-[#17343B]
  hover:text-[#2DD4BF]
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[#2DD4BF]
  disabled:cursor-not-allowed
  disabled:opacity-50
`;


// ==========================================
// Assistant avatar
// ==========================================

const AssistantAvatar = () => (
  <div
    aria-hidden="true"
    className="
      flex h-9 w-9 shrink-0
      items-center justify-center
      rounded-xl
      border border-[#2DD4BF]/20
      bg-[#2DD4BF]/10
      sm:h-10 sm:w-10
    "
  >
    <Sparkles
      className="h-[18px] w-[18px] text-[#2DD4BF]"
    />
  </div>
);


// ==========================================
// Response card heading
// ==========================================

const ResponseHeading = ({
  icon: Icon,
  title,
}) => (
  <div className="mb-4 flex items-center gap-2.5">
    <div
      className="
        flex h-9 w-9 shrink-0
        items-center justify-center
        rounded-lg bg-[#2DD4BF]/10
      "
    >
      <Icon className="h-4 w-4 text-[#2DD4BF]" />
    </div>

    <p
      className="
        min-w-0 flex-1
        text-sm font-semibold
        text-[#F0FDFA]
      "
    >
      {title}
    </p>

    <Check
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-[#2DD4BF]"
    />
  </div>
);


// ==========================================
// KEY-VALUE RESPONSE CARD
// ==========================================

const KeyValueResponse = ({
  item,
  index,
  copiedIndex,
  handleCopy,
}) => {
  const [showValue, setShowValue] =
    useState(false);

  const copied = copiedIndex === index;

  const hasValue =
    item.value !== null &&
    item.value !== undefined &&
    String(item.value).length > 0;

  return (
    <div className="w-full min-w-0">
      <ResponseHeading
        icon={KeyRound}
        title="Secret found"
      />

      <div
        className="
          space-y-4
          border-t border-[#234047]
          pt-4
        "
      >
        {/* Key */}
        <div className="space-y-1.5">
          <p
            className="
              text-[10px] font-medium
              uppercase tracking-[0.14em]
              text-[#94B8BC]
            "
          >
            Secret name
          </p>

          <p
            className="
              break-words text-sm
              font-semibold text-[#F0FDFA]
            "
          >
            {item.key}
          </p>
        </div>

        {/* Value */}
        <div className="space-y-2">
          <p
            className="
              text-[10px] font-medium
              uppercase tracking-[0.14em]
              text-[#94B8BC]
            "
          >
            Secret value
          </p>

          <div
            className="
              flex min-w-0 items-center gap-2
              rounded-xl
              border border-[#234047]
              bg-[#07191E] p-2
            "
          >
            <div
              className="
                min-w-0 flex-1
                whitespace-pre-wrap
                break-all px-2 py-2
                font-mono text-sm
                text-[#F0FDFA]
              "
            >
              {showValue
                ? String(item.value ?? "")
                : "••••••••••••"}
            </div>

            {/* Reveal value */}
            <button
              type="button"
              title={
                showValue
                  ? "Hide value"
                  : "Show value"
              }
              aria-label={
                showValue
                  ? "Hide secret value"
                  : "Show secret value"
              }
              aria-pressed={showValue}
              onClick={() =>
                setShowValue((prev) => !prev)
              }
              className="
                flex h-9 w-9 shrink-0
                cursor-pointer
                items-center justify-center
                rounded-lg text-[#94B8BC]
                transition-colors
                hover:bg-[#17343B]
                hover:text-[#2DD4BF]
                focus-visible:outline-2
                focus-visible:outline-[#2DD4BF]
              "
            >
              {showValue ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>

            {/* Copy value */}
            <button
              type="button"
              disabled={!hasValue}
              title="Copy value"
              aria-label={
                copied
                  ? "Value copied"
                  : "Copy secret value"
              }
              onClick={() =>
                handleCopy(
                  String(item.value),
                  index
                )
              }
              className={`
                flex h-9 w-9 shrink-0
                cursor-pointer
                items-center justify-center
                rounded-lg transition-colors
                focus-visible:outline-2
                focus-visible:outline-[#2DD4BF]
                disabled:cursor-not-allowed
                disabled:opacity-50

                ${
                  copied
                    ? "bg-[#2DD4BF]/15 text-[#2DD4BF]"
                    : "text-[#94B8BC] hover:bg-[#17343B] hover:text-[#2DD4BF]"
                }
              `}
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Copy feedback */}
        <p
          role="status"
          className="
            flex items-center gap-1.5
            text-xs text-[#94B8BC]
          "
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#2DD4BF]" />

              <span className="text-[#2DD4BF]">
                Value copied to clipboard
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-3.5 w-3.5" />

              {showValue
                ? "Secret value is visible"
                : "Value hidden for privacy"}
            </>
          )}
        </p>
      </div>
    </div>
  );
};


// ==========================================
// IMAGE RESPONSE CARD
// ==========================================

const ImageResponse = ({
  item,
  index,
  downloadingIndex,
  handleFileDownload,
}) => {
  const [imageStatus, setImageStatus] =
    useState("loading");

  const isDownloading =
    downloadingIndex === index;

  return (
    <div className="w-full min-w-0">
      <ResponseHeading
        icon={ImageIcon}
        title="Image found"
      />

      <div
        className="
          overflow-hidden rounded-xl
          border border-[#234047]
          bg-[#07191E]
        "
      >
        {/* Image preview */}
        <div
          className="
            relative flex aspect-[4/3]
            w-full items-center
            justify-center overflow-hidden
          "
        >
          {imageStatus === "loading" &&
            item.imageUrl && (
              <div
                className="
                  absolute inset-0
                  flex animate-pulse
                  items-center justify-center
                  bg-[#17343B]
                  motion-reduce:animate-none
                "
              >
                <ImageIcon
                  className="
                    h-10 w-10
                    text-[#94B8BC]/30
                  "
                />
              </div>
            )}

          {imageStatus === "error" ||
          !item.imageUrl ? (
            <div
              className="
                flex flex-col items-center
                justify-center gap-2 p-4
                text-center
              "
            >
              <AlertCircle
                className="h-7 w-7 text-[#94B8BC]"
              />

              <p className="text-xs text-[#94B8BC]">
                Unable to load image
              </p>
            </div>
          ) : (
            <img
              src={item.imageUrl}
              alt={
                item.description ||
                "Saved vault image"
              }
              loading="lazy"
              decoding="async"
              onLoad={() =>
                setImageStatus("loaded")
              }
              onError={() =>
                setImageStatus("error")
              }
              className={`
                h-full w-full object-contain
                transition-opacity duration-300
                motion-reduce:transition-none

                ${
                  imageStatus === "loaded"
                    ? "opacity-100"
                    : "opacity-0"
                }
              `}
            />
          )}
        </div>

        {/* Image description */}
        <div
          className="
            space-y-1 border-t
            border-[#234047] p-3
          "
        >
          <p
            className="
              text-[10px] uppercase
              tracking-wider text-[#94B8BC]
            "
          >
            Image description
          </p>

          <p
            className="
              break-words text-sm
              font-medium text-[#F0FDFA]
            "
          >
            {item.description ||
              "Saved image"}
          </p>
        </div>
      </div>

      {/* Download image */}
      <button
        type="button"
        disabled={
          downloadingIndex !== null ||
          !item.imageUrl
        }
        onClick={() =>
          handleFileDownload(
            item.imageUrl,
            item.description,
            index
          )
        }
        className={`${primaryButton} mt-3 w-full`}
      >
        {isDownloading ? (
          <Loader2
            className="
              h-4 w-4 animate-spin
              motion-reduce:animate-none
            "
          />
        ) : (
          <Download className="h-4 w-4" />
        )}

        {isDownloading
          ? "Downloading..."
          : "Download Image"}
      </button>
    </div>
  );
};


// ==========================================
// PDF RESPONSE CARD
// ==========================================

const PdfResponse = ({
  item,
  index,
  downloadingIndex,
  handleFileDownload,
}) => {
  const isDownloading =
    downloadingIndex === index;

  const fileName = item.title || "document";

  const downloadName = fileName
    .toLowerCase()
    .endsWith(".pdf")
    ? fileName
    : `${fileName}.pdf`;

  return (
    <div className="w-full min-w-0">
      <ResponseHeading
        icon={FileText}
        title="Document found"
      />

      <div
        className="
          flex min-w-0 items-center gap-3
          rounded-xl
          border border-[#234047]
          bg-[#07191E] p-3 sm:p-4
        "
      >
        <div
          className="
            flex h-14 w-12 shrink-0
            flex-col items-center
            justify-center gap-1
            rounded-lg
            border border-[#F87171]/20
            bg-[#F87171]/10
          "
        >
          <FileText
            className="h-6 w-6 text-[#F87171]"
          />

          <span
            className="
              text-[9px] font-bold
              tracking-wider text-[#F87171]
            "
          >
            PDF
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p
            className="
              break-words text-sm
              font-semibold text-[#F0FDFA]
            "
          >
            {item.title || "PDF document"}
          </p>

          <p className="mt-1 text-xs text-[#94B8BC]">
            PDF Document
          </p>
        </div>
      </div>

      {/* Document actions */}
      <div
        className="
          mt-3 grid grid-cols-1 gap-2
          min-[420px]:grid-cols-2
        "
      >
        {item.pdfUrl ? (
          <a
            href={item.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryButton}
          >
            <ExternalLink className="h-4 w-4" />
            Open PDF
          </a>
        ) : (
          <button
            type="button"
            disabled
            className={primaryButton}
          >
            PDF unavailable
          </button>
        )}

        <button
          type="button"
          disabled={
            downloadingIndex !== null ||
            !item.pdfUrl
          }
          onClick={() =>
            handleFileDownload(
              item.pdfUrl,
              downloadName,
              index
            )
          }
          className={secondaryButton}
        >
          {isDownloading ? (
            <Loader2
              className="
                h-4 w-4 animate-spin
                motion-reduce:animate-none
              "
            />
          ) : (
            <Download className="h-4 w-4" />
          )}

          {isDownloading
            ? "Downloading..."
            : "Download"}
        </button>
      </div>
    </div>
  );
};


// ==========================================
// NOT-FOUND RESPONSE
// ==========================================

const NotFoundResponse = ({ item }) => {
  const title =
    item.type === "IMAGE_NOT_FOUND"
      ? "Image not found"
      : item.type === "PDF_NOT_FOUND"
      ? "Document not found"
      : "Secret not found";

  return (
    <div className="flex items-start gap-3">
      <div
        className="
          flex h-10 w-10 shrink-0
          items-center justify-center
          rounded-xl bg-[#17343B]
        "
      >
        <SearchX
          className="h-5 w-5 text-[#94B8BC]"
        />
      </div>

      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold text-[#F0FDFA]">
          {title}
        </p>

        <p
          className="
            whitespace-pre-wrap break-words
            text-sm leading-relaxed
            text-[#94B8BC]
          "
        >
          {item.content}
        </p>

        <p className="pt-1 text-xs text-[#94B8BC]/80">
          Try using a more specific name or title.
        </p>
      </div>
    </div>
  );
};


// ==========================================
// ERROR RESPONSE
// ==========================================

const ErrorResponse = ({ content }) => (
  <div className="flex items-start gap-3">
    <AlertCircle
      className="
        mt-0.5 h-5 w-5 shrink-0
        text-[#F87171]
      "
    />

    <div className="min-w-0 space-y-1">
      <p className="text-sm font-semibold text-[#F87171]">
        Unable to complete request
      </p>

      <p
        className="
          whitespace-pre-wrap break-words
          text-sm leading-relaxed
          text-[#94B8BC]
        "
      >
        {content}
      </p>
    </div>
  </div>
);


// ==========================================
// WELCOME SCREEN
// ==========================================

const WelcomeScreen = ({
  setMessage,
  inputRef,
  disabled,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="
      relative mx-auto flex w-full
      max-w-3xl flex-col
      items-center justify-center
      py-8 text-center sm:py-12
    "
  >
    {/* Decorative glow */}
    <div
      aria-hidden="true"
      className="
        pointer-events-none absolute
        left-1/2 top-0
        h-56 w-56 -translate-x-1/2
        rounded-full bg-[#2DD4BF]/5
        blur-[80px]
      "
    />

    {/* AI illustration */}
    <div
      className="
        relative mb-6 flex
        h-28 w-28 items-center
        justify-center
      "
    >
      <div
        aria-hidden="true"
        className="
          absolute inset-0 rounded-full
          border border-dashed
          border-[#234047]
        "
      />

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          duration: 0.4,
          delay: 0.1,
        }}
        className="
          relative flex h-20 w-20
          items-center justify-center
          rounded-[26px]
          border border-[#2DD4BF]/25
          bg-[#17343B]
          shadow-xl shadow-[#2DD4BF]/5
        "
      >
        <Sparkles
          className="h-10 w-10 text-[#2DD4BF]"
          strokeWidth={1.5}
        />
      </motion.div>

      <span
        aria-hidden="true"
        className="
          absolute right-1 top-3
          h-2 w-2 rounded-full
          bg-[#2DD4BF]/70
        "
      />

      <span
        aria-hidden="true"
        className="
          absolute bottom-3 left-1
          h-1.5 w-1.5 rounded-full
          bg-[#2DD4BF]/40
        "
      />
    </div>

    <div className="relative space-y-3">
      <p
        className="
          text-xs font-semibold uppercase
          tracking-[0.2em] text-[#2DD4BF]
        "
      >
        Your personal vault assistant
      </p>

      <h2
        className="
          text-2xl font-bold
          tracking-tight text-[#F0FDFA]
          sm:text-4xl
        "
      >
        What can I find for you?
      </h2>

      <p
        className="
          mx-auto max-w-lg text-sm
          leading-relaxed text-[#94B8BC]
          sm:text-base
        "
      >
        Your secrets, images and documents
        are just a question away.
        Ask naturally and find what you need.
      </p>
    </div>

    {/* Supported categories */}
    <div
      className="
        mt-5 flex flex-wrap
        items-center justify-center gap-2
      "
    >
      {[
        { icon: KeyRound, label: "Secrets" },
        { icon: ImageIcon, label: "Images" },
        { icon: FileText, label: "PDF documents" },
      ].map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="
            flex items-center gap-1.5
            rounded-full
            border border-[#234047]
            bg-[#10282E]
            px-3 py-1.5
            text-xs text-[#94B8BC]
          "
        >
          <Icon className="h-3.5 w-3.5 text-[#2DD4BF]" />

          {label}
        </div>
      ))}
    </div>

    {/* Suggested prompts */}
    <div className="relative mt-10 w-full">
      <p
        className="
          mb-3 text-left text-xs
          font-semibold uppercase
          tracking-[0.14em] text-[#94B8BC]
        "
      >
        Try asking
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {suggestions.map(
          ({ icon: Icon, title, prompt }, index) => (
            <motion.button
              key={prompt}
              type="button"
              disabled={disabled}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: 0.15 + index * 0.06,
              }}
              whileHover={
                disabled ? undefined : { y: -3 }
              }
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setMessage(prompt);
                inputRef.current?.focus();
              }}
              className="
                group flex min-w-0
                cursor-pointer flex-col
                items-start gap-3
                rounded-2xl
                border border-[#234047]
                bg-[#10282E] p-4
                text-left transition-colors
                hover:border-[#2DD4BF]/40
                hover:bg-[#17343B]
                focus-visible:outline-2
                focus-visible:outline-[#2DD4BF]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <div className="flex w-full items-center justify-between">
                <div
                  className="
                    flex h-9 w-9
                    items-center justify-center
                    rounded-lg bg-[#2DD4BF]/10
                  "
                >
                  <Icon className="h-[18px] w-[18px] text-[#2DD4BF]" />
                </div>

                <ArrowUpRight
                  className="
                    h-4 w-4 text-[#94B8BC]
                    transition-colors
                    group-hover:text-[#2DD4BF]
                  "
                />
              </div>

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-[#F0FDFA]">
                  {title}
                </p>

                <p
                  className="
                    break-words text-xs
                    leading-relaxed
                    text-[#94B8BC]
                  "
                >
                  {prompt}
                </p>
              </div>
            </motion.button>
          )
        )}
      </div>
    </div>
  </motion.div>
);


// ==========================================
// AI PROCESSING INDICATOR
// ==========================================

const ThinkingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    role="status"
    className="flex items-start gap-2 sm:gap-3"
  >
    <AssistantAvatar />

    <div className="min-w-0 space-y-2">
      <p className="text-xs font-medium text-[#94B8BC]">
        Vault AI
      </p>

      <div
        className="
          flex flex-wrap items-center gap-3
          rounded-2xl rounded-tl-md
          border border-[#234047]
          bg-[#10282E] px-4 py-3
        "
      >
        <div
          aria-hidden="true"
          className="flex items-center gap-1"
        >
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              style={{
                animationDelay: `${index * 150}ms`,
              }}
              className="
                h-1.5 w-1.5
                animate-bounce rounded-full
                bg-[#2DD4BF]
                motion-reduce:animate-none
              "
            />
          ))}
        </div>

        <span className="text-sm text-[#94B8BC]">
          Searching your vault...
        </span>
      </div>
    </div>
  </motion.div>
);


// ==========================================
// MAIN ASK AI COMPONENT
// ==========================================

const AskAI = () => {
  const { user, isLoaded } = useUser();

  const router = useRouter();

  const shouldReduceMotion = useReducedMotion();

  const [userCredentials, setUserCredentials] =
    useState(null);

  const [userError, setUserError] =
    useState(false);

  const [retryCount, setRetryCount] =
    useState(0);

  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([]);

  const [isLoading, setIsLoading] =
    useState(false);

  const [copiedIndex, setCopiedIndex] =
    useState(null);

  const [downloadingIndex, setDownloadingIndex] =
    useState(null);

  const chatEndRef = useRef(null);

  const inputRef = useRef(null);

  const copyTimeoutRef = useRef(null);

  const requestInProgressRef = useRef(false);

  const downloadInProgressRef = useRef(false);

  const isReady = Boolean(
    isLoaded && user && userCredentials
  );

  const isInitializing =
    !isLoaded ||
    Boolean(user && !userCredentials && !userError);


  // ========================================
  // Existing user initialization
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const createAndFetchUser = async () => {
      setUserError(false);
      setUserCredentials(null);

      try {
        const res = await createNewUser(user);

        if (cancelled) return;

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
          setUserError(true);
          toast.error(res.error);
        }
      } catch (error) {
        if (cancelled) return;

        setUserError(true);

        toast.error(
          "Unable to initialize your vault."
        );
      }
    };

    if (user) {
      createAndFetchUser();
    } else {
      setUserCredentials(null);
    }

    return () => {
      cancelled = true;
    };
  }, [user, retryCount]);


  // ========================================
  // Auto-scroll
  // ========================================

  useEffect(() => {
    if (messages.length > 0 || isLoading) {
      chatEndRef.current?.scrollIntoView({
        behavior: shouldReduceMotion
          ? "instant"
          : "smooth",
        block: "end",
      });
    }
  }, [messages, isLoading, shouldReduceMotion]);


  // ========================================
  // Auto-resize textarea
  // ========================================

  useEffect(() => {
    const textarea = inputRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height = `${Math.min(
      textarea.scrollHeight,
      144
    )}px`;
  }, [message]);


  // ========================================
  // Cleanup clipboard feedback timer
  // ========================================

  useEffect(() => {
    return () => {
      clearTimeout(copyTimeoutRef.current);
    };
  }, []);


  // ========================================
  // Existing file download functionality
  // ========================================

  const handleFileDownload = async (
    fileUrl,
    fileName,
    index
  ) => {
    if (downloadInProgressRef.current) return;

    downloadInProgressRef.current = true;

    setDownloadingIndex(index);

    let blobUrl;

    try {
      const response = await fetch(fileUrl);

      if (!response.ok) {
        throw new Error(
          "Failed to download file"
        );
      }

      const blob = await response.blob();

      blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = blobUrl;
      link.download = fileName || "vault-file";

      document.body.appendChild(link);

      link.click();

      link.remove();
    } catch (error) {
      toast.error("Unable to download file");
    } finally {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }

      downloadInProgressRef.current = false;

      setDownloadingIndex(null);
    }
  };


  // ========================================
  // Existing clipboard functionality
  // ========================================

  const handleCopy = async (content, index) => {
    try {
      await navigator.clipboard.writeText(content);

      clearTimeout(copyTimeoutRef.current);

      setCopiedIndex(index);

      copyTimeoutRef.current = setTimeout(() => {
        setCopiedIndex(null);
      }, 1500);
    } catch (error) {
      toast.error("Unable to copy response");
    }
  };


  // ========================================
  // Append assistant message
  // ========================================

  const appendAssistantMessage = (data) => {
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        ...data,
      },
    ]);
  };


  // ========================================
  // Existing AI request functionality
  // ========================================

  const handleSend = async () => {
    const currentMessage = message.trim();

    if (!currentMessage) return;

    if (!isReady) {
      toast.error(
        "User information is still loading."
      );

      return;
    }

    if (
      isLoading ||
      requestInProgressRef.current
    ) {
      return;
    }

    requestInProgressRef.current = true;

    setMessage("");

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: currentMessage,
      },
    ]);

    setIsLoading(true);

    try {
      // Existing API function and argument
      const res = await askAI(currentMessage);

      if (res.success) {
        const data = res.data;

        switch (data.type) {

          // KEY-VALUE FOUND
          case "KEY_FOUND":
            appendAssistantMessage({
              type: "KEY_FOUND",
              key: data.key,
              value: data.response,
              content: `Key: ${data.key}\nValue: ${data.response}`,
            });
            break;


          // IMAGE FOUND
          case "IMAGE_FOUND":
            appendAssistantMessage({
              type: "IMAGE_FOUND",
              description: data.image.description,
              imageUrl: data.image.imageUrl,
              content: `Image found: ${data.image.description}`,
            });
            break;


          // PDF FOUND
          case "PDF_FOUND":
            appendAssistantMessage({
              type: "PDF_FOUND",
              title: data.pdf.title,
              pdfUrl: data.pdf.pdfUrl,
              content: `PDF found: ${data.pdf.title}`,
            });
            break;


          // IMAGE NOT FOUND
          case "IMAGE_NOT_FOUND":
            appendAssistantMessage({
              type: "IMAGE_NOT_FOUND",
              content:
                data.message ||
                "No matching image found.",
            });
            break;


          // PDF NOT FOUND
          case "PDF_NOT_FOUND":
            appendAssistantMessage({
              type: "PDF_NOT_FOUND",
              content:
                data.message ||
                "No matching PDF found.",
            });
            break;


          // NORMAL / KEY NOT FOUND / AI RESPONSE
          default:
            appendAssistantMessage({
              type: data.type || "AI_RESPONSE",
              content:
                data.message ||
                data.response ||
                "No matching data found.",
            });
        }
      } else {
        appendAssistantMessage({
          type: "ERROR",
          content:
            res.error ||
            "Sorry, I couldn't process your request.",
        });
      }
    } catch (error) {
      appendAssistantMessage({
        type: "ERROR",
        content:
          "Something went wrong while contacting AI. Please try again.",
      });
    } finally {
      requestInProgressRef.current = false;

      setIsLoading(false);
    }
  };


  // ========================================
  // New conversation
  // ========================================

  const handleNewChat = () => {
    if (
      requestInProgressRef.current ||
      downloadInProgressRef.current
    ) {
      return;
    }

    clearTimeout(copyTimeoutRef.current);

    setMessages([]);
    setMessage("");
    setCopiedIndex(null);

    inputRef.current?.focus();
  };


  // ========================================
  // Render structured assistant response
  // ========================================

  const renderResponse = (item, index) => {
    switch (item.type) {
      case "KEY_FOUND":
        return (
          <KeyValueResponse
            item={item}
            index={index}
            copiedIndex={copiedIndex}
            handleCopy={handleCopy}
          />
        );

      case "IMAGE_FOUND":
        return (
          <ImageResponse
            item={item}
            index={index}
            downloadingIndex={downloadingIndex}
            handleFileDownload={handleFileDownload}
          />
        );

      case "PDF_FOUND":
        return (
          <PdfResponse
            item={item}
            index={index}
            downloadingIndex={downloadingIndex}
            handleFileDownload={handleFileDownload}
          />
        );

      case "IMAGE_NOT_FOUND":
      case "PDF_NOT_FOUND":
      case "KEY_NOT_FOUND":
        return <NotFoundResponse item={item} />;

      case "ERROR":
        return (
          <ErrorResponse content={item.content} />
        );

      default:
        return (
          <p
            className="
              whitespace-pre-wrap break-words
              text-sm leading-relaxed
              text-[#F0FDFA] sm:text-[15px]
            "
          >
            {item.content}
          </p>
        );
    }
  };


  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          flex h-dvh w-full min-w-0
          flex-col overflow-hidden
          bg-[#07191E]
          font-sans text-[#F0FDFA]
          selection:bg-[#2DD4BF]/30
        "
      >
        <ToastContainer
          theme="dark"
          position="top-right"
        />


        {/* ================================= */}
        {/* HEADER                            */}
        {/* ================================= */}

        <header
          className="
            relative z-20 flex shrink-0
            items-center justify-between
            gap-3 border-b border-[#234047]
            bg-[#0B2026]/95
            px-3 py-3 backdrop-blur-xl
            sm:px-6 sm:py-4
          "
        >
          <div className="flex min-w-0 items-center gap-3">

            {/* Back to dashboard */}
            <button
              type="button"
              title="Back to dashboard"
              aria-label="Back to dashboard"
              onClick={() =>
                router.push("/dashboard")
              }
              className="
                flex h-10 w-10 shrink-0
                cursor-pointer
                items-center justify-center
                rounded-xl
                border border-[#234047]
                bg-[#10282E]
                text-[#94B8BC]
                transition-colors
                hover:bg-[#17343B]
                hover:text-[#2DD4BF]
                focus-visible:outline-2
                focus-visible:outline-[#2DD4BF]
              "
            >
              <ArrowLeft className="h-[18px] w-[18px]" />
            </button>

            <div
              className="
                hidden h-11 w-11 shrink-0
                items-center justify-center
                rounded-xl
                border border-[#2DD4BF]/20
                bg-[#2DD4BF]/10 sm:flex
              "
            >
              <Sparkles className="h-6 w-6 text-[#2DD4BF]" />
            </div>

            <div className="min-w-0">
              <h1
                className="
                  truncate text-lg font-bold
                  tracking-tight text-[#F0FDFA]
                  sm:text-xl
                "
              >
                Vault AI
              </h1>

              <p
                className="
                  truncate text-[11px]
                  text-[#94B8BC] sm:text-xs
                "
              >
                Your personal information assistant
              </p>
            </div>
          </div>


          {/* Header actions */}
          <div className="flex shrink-0 items-center gap-2">

            <div
              className="
                hidden items-center gap-2
                rounded-full
                border border-[#234047]
                bg-[#10282E] px-3 py-2
                lg:flex
              "
            >
              <ShieldCheck className="h-4 w-4 text-[#2DD4BF]" />

              <span className="text-xs text-[#94B8BC]">
                Vault lookup
              </span>
            </div>

            <button
              type="button"
              title="New chat"
              aria-label="Start a new chat"
              disabled={
                messages.length === 0 ||
                isLoading ||
                downloadingIndex !== null
              }
              onClick={handleNewChat}
              className="
                flex h-10 shrink-0
                cursor-pointer
                items-center justify-center
                gap-2 rounded-xl
                border border-[#234047]
                bg-[#10282E] px-3
                text-[#94B8BC]
                transition-colors
                hover:bg-[#17343B]
                hover:text-[#2DD4BF]
                focus-visible:outline-2
                focus-visible:outline-[#2DD4BF]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <MessageSquarePlus className="h-[18px] w-[18px]" />

              <span className="hidden text-xs font-medium sm:inline">
                New chat
              </span>
            </button>
          </div>
        </header>


        {/* ================================= */}
        {/* CHAT AREA                         */}
        {/* ================================= */}

        <main
          className="
            min-h-0 flex-1
            overflow-y-auto
            overscroll-contain
            [scrollbar-color:#234047_transparent]
            [scrollbar-width:thin]
          "
        >
          <div
            className="
              mx-auto flex min-h-full
              w-full max-w-4xl
              flex-col
              px-3 py-5
              sm:px-6 sm:py-8
              lg:px-8
            "
          >

            {/* Welcome screen */}
            {messages.length === 0 &&
              !isLoading ? (
                <div
                  className="
                    flex flex-1 flex-col
                    justify-center
                  "
                >
                  <WelcomeScreen
                    setMessage={setMessage}
                    inputRef={inputRef}
                    disabled={!isReady}
                  />
                </div>
              ) : (

                /* Conversation */
                <div
                  role="log"
                  aria-label="Vault AI conversation"
                  aria-live="polite"
                  className="flex flex-col gap-6 sm:gap-8"
                >
                  {messages.map((item, index) => {
                    const isUser =
                      item.role === "user";

                    const isStructured =
                      item.type === "KEY_FOUND" ||
                      item.type === "IMAGE_FOUND" ||
                      item.type === "PDF_FOUND";

                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`
                          flex min-w-0 items-start
                          gap-2 sm:gap-3

                          ${
                            isUser
                              ? "justify-end"
                              : "justify-start"
                          }
                        `}
                      >
                        {!isUser && <AssistantAvatar />}

                        {/* Message container */}
                        <div
                          className={`
                            min-w-0 space-y-2

                            ${
                              isUser
                                ? "max-w-[88%] sm:max-w-[75%]"
                                : isStructured
                                ? "w-full max-w-[440px]"
                                : "max-w-[calc(100%_-_44px)] sm:max-w-[80%]"
                            }
                          `}
                        >
                          <p
                            className={`
                              text-xs font-medium
                              text-[#94B8BC]

                              ${
                                isUser
                                  ? "text-right"
                                  : "text-left"
                              }
                            `}
                          >
                            {isUser ? "You" : "Vault AI"}
                          </p>

                          <div
                            className={`
                              min-w-0 rounded-2xl

                              ${
                                isUser
                                  ? `
                                    rounded-tr-md
                                    border border-[#2DD4BF]/20
                                    bg-[#17343B]
                                    px-4 py-3
                                  `
                                  : `
                                    rounded-tl-md
                                    border border-[#234047]
                                    bg-[#10282E]
                                    p-3 sm:p-4
                                  `
                              }
                            `}
                          >
                            {renderResponse(item, index)}
                          </div>
                        </div>

                        {/* User avatar */}
                        {isUser && (
                          <div
                            aria-hidden="true"
                            className="
                              hidden h-10 w-10
                              shrink-0 items-center
                              justify-center
                              rounded-xl
                              border border-[#234047]
                              bg-[#17343B] sm:flex
                            "
                          >
                            <User className="h-5 w-5 text-[#94B8BC]" />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}

                  <AnimatePresence>
                    {isLoading && (
                      <ThinkingIndicator />
                    )}
                  </AnimatePresence>
                </div>
              )}

            <div
              ref={chatEndRef}
              className="h-2 shrink-0"
            />
          </div>
        </main>


        {/* ================================= */}
        {/* CHAT INPUT AREA                   */}
        {/* ================================= */}

        <footer
          className="
            shrink-0
            border-t border-[#234047]
            bg-[#0B2026]
            px-3 pt-3
            pb-[max(12px,env(safe-area-inset-bottom))]
            sm:px-6 sm:pt-4
          "
        >
          <div className="mx-auto w-full max-w-4xl">

            {/* User initialization status */}
            {isInitializing && (
              <div
                role="status"
                className="
                  mb-3 flex items-center
                  justify-center gap-2
                  text-xs text-[#94B8BC]
                "
              >
                <Loader2
                  className="
                    h-3.5 w-3.5 animate-spin
                    text-[#2DD4BF]
                    motion-reduce:animate-none
                  "
                />

                Connecting to your vault...
              </div>
            )}


            {/* User initialization failure */}
            {userError && (
              <div
                role="alert"
                className="
                  mb-3 flex flex-wrap
                  items-center justify-between
                  gap-2 rounded-xl
                  border border-[#F87171]/20
                  bg-[#F87171]/5 p-3
                "
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-[#F87171]" />

                  <p className="text-xs text-[#F87171]">
                    Unable to connect to your vault.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRetryCount((prev) => prev + 1)
                  }
                  className="
                    cursor-pointer text-xs
                    font-semibold text-[#2DD4BF]
                    hover:underline
                  "
                >
                  Try again
                </button>
              </div>
            )}


            {/* Signed-out state */}
            {isLoaded && !user && (
              <div
                className="
                  mb-3 flex flex-wrap
                  items-center justify-between
                  gap-2 rounded-xl
                  border border-[#234047]
                  bg-[#10282E] p-3
                "
              >
                <p className="text-xs text-[#94B8BC]">
                  Sign in to access your vault.
                </p>

                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="
                    cursor-pointer text-xs
                    font-semibold text-[#2DD4BF]
                    hover:underline
                  "
                >
                  Go to homepage
                </button>
              </div>
            )}


            {/* Message composer */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleSend();
              }}
              className="
                flex items-end gap-2
                rounded-2xl
                border border-[#234047]
                bg-[#10282E] p-2
                transition-all duration-200
                focus-within:border-[#2DD4BF]/50
                focus-within:ring-2
                focus-within:ring-[#2DD4BF]/10
                sm:p-2.5
              "
            >
              <textarea
                ref={inputRef}
                rows={1}
                aria-label="Ask Vault AI"
                value={message}
                disabled={isLoading || !isReady}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  isLoading
                    ? "Searching your vault..."
                    : "Ask anything about your vault..."
                }
                className="
                  min-h-11 max-h-36
                  min-w-0 flex-1
                  resize-none overflow-y-auto
                  bg-transparent
                  px-2 py-3
                  text-sm leading-5
                  text-[#F0FDFA]
                  outline-none
                  placeholder:text-[#94B8BC]/70
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  sm:px-3 sm:text-[15px]
                "
              />

              <motion.button
                type="submit"
                title="Send message"
                aria-label="Send message"
                disabled={
                  !message.trim() ||
                  isLoading ||
                  !isReady
                }
                whileTap={{ scale: 0.94 }}
                className="
                  flex h-11 w-11 shrink-0
                  cursor-pointer
                  items-center justify-center
                  rounded-xl bg-[#2DD4BF]
                  text-[#07191E]
                  shadow-lg shadow-[#2DD4BF]/10
                  transition-colors
                  hover:bg-[#5EEAD4]
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#2DD4BF]
                  disabled:cursor-not-allowed
                  disabled:bg-[#234047]
                  disabled:text-[#94B8BC]
                  disabled:shadow-none
                "
              >
                {isLoading ? (
                  <Loader2
                    className="
                      h-5 w-5 animate-spin
                      motion-reduce:animate-none
                    "
                  />
                ) : (
                  <ArrowUp
                    className="h-5 w-5"
                    strokeWidth={2.5}
                  />
                )}
              </motion.button>
            </form>


            {/* Composer footer */}
            <div
              className="
                mt-2.5 flex flex-wrap
                items-center justify-center
                gap-x-4 gap-y-1
              "
            >
              <p
                className="
                  text-center text-[10px]
                  leading-relaxed
                  text-[#94B8BC]/80
                  sm:text-xs
                "
              >
                Vault AI may return incorrect matches.
                Verify important information.
              </p>

              <p
                className="
                  hidden text-[10px]
                  text-[#94B8BC]/70
                  lg:block
                "
              >
                Enter to send · Shift + Enter for new line
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};

export default AskAI;