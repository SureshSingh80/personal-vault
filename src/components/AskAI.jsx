"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Send,
  Sparkles,
  ShieldCheck,
  User,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { askAI } from "@/utils/askAI";
import { createNewUser } from "@/utils/createNewUser";
import { toast } from "react-toastify";

const AskAI = () => {
  const { user, isLoaded } = useUser();

  const [userCredentials, setUserCredentials] = useState(null);

  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! Ask me about any key-value data saved in your vault.",
    },
  ]);

  // AI response loading
  const [isLoading, setIsLoading] = useState(false);

  // Store copied message index
  const [copiedIndex, setCopiedIndex] = useState(null);

  const chatEndRef = useRef(null);

  useEffect(() => {
    const createAndFetchUser = async () => {
      const res = await createNewUser(user);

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
        console.log(
          "Error in creating or fetching user:",
          res.error
        );

        toast.error(res.error);
      }
    };

    if (user) {
      createAndFetchUser();
    }
  }, [user]);

  // Auto scroll when new message/loading appears
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  const suggestions = [
    "What is my Email-ID password?",
    "Show github password",
    "Tell me my database URL",
    "What is my API key?",
  ];

  // ----------------------------------------
  // Copy AI Response
  // ----------------------------------------

  const handleCopy = async (content, index) => {
    try {
      await navigator.clipboard.writeText(content);

      setCopiedIndex(index);

      setTimeout(() => {
        setCopiedIndex(null);
      }, 1500);
    } catch (error) {
      console.error("Copy failed:", error);
      toast.error("Unable to copy response");
    }
  };

  // ----------------------------------------
  // Send Message
  // ----------------------------------------

  const handleSend = async () => {
    const currentMessage = message.trim();

    if (!currentMessage) return;

    if (!userCredentials) {
      toast.error("User information is still loading.");
      return;
    }

    if (isLoading) return;

    // ----------------------------------------
    // Immediately clear input
    // ----------------------------------------

    setMessage("");

    // Add user message immediately
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: currentMessage,
      },
    ]);

    // Start loading
    setIsLoading(true);

    try {
      const res = await askAI(
        currentMessage,
      );

      if (res.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            key: res.data.key,
            value: res.data.response,
            content: `Key: ${res.data.key}\nValue: ${res.data.response}`,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              res.error ||
              "Sorry, I couldn't process your request.",
          },
        ]);
      }
    } catch (error) {
      console.error("Ask AI error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Something went wrong while contacting AI. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-100 text-slate-800">

      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-slate-600 bg-slate-700 px-2 py-1 shadow-sm sm:px-6 sm:py-4">

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700 shadow-inner sm:h-11 sm:w-11">
            <Sparkles className="h-5 w-5" />
          </div>

          <div className="min-w-0">

            <h1 className="text-base font-bold text-white sm:text-sm">
              Ask AI
            </h1>

            <p className="truncate text-xs text-slate-300 sm:text-sm">
              Find your saved key-value data instantly
            </p>

          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-inner sm:flex">

          <ShieldCheck className="h-4 w-4" />

          Vault Lookup

        </div>

      </header>

      {/* Info Banner */}
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6 sm:py-3">

        <div className="mx-auto flex max-w-5xl items-start gap-2.5">

          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-700 sm:h-5 sm:w-5" />

          <p className="text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">

            Ask AI can search only your

            <span className="font-semibold text-slate-800">
              {" "}
              saved key-value data.
            </span>

            {" "}
            Images and PDFs are not searched here.

          </p>

        </div>

      </div>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto bg-slate-100">

        <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-3 py-5 sm:px-6 sm:py-7 lg:px-8">

          <div className="flex flex-col gap-4 sm:gap-5">

            {messages.map((item, index) => (

              <div
                key={index}
                className={`flex items-end gap-2 sm:gap-3 ${
                  item.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >

                {/* AI Icon */}
                {item.role === "assistant" && (

                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-700 text-white shadow-sm sm:h-9 sm:w-9">

                    <Bot className="h-4 w-4 sm:h-5 sm:w-5" />

                  </div>

                )}

                {/* Message */}
                <div
                  className={`group relative max-w-[85%] rounded-2xl px-2.5 py-1.5 text-sm leading-6 shadow-sm sm:max-w-[75%] sm:px-3 sm:py-2 ${
                    item.role === "user"
                      ? "rounded-br-md bg-slate-700 text-white"
                      : "rounded-bl-md border border-slate-200 bg-white text-slate-800"
                  }`}
                >

                  <p className="break-words whitespace-pre-wrap">
                    {item.content}
                  </p>

                  {/* Copy button only for AI messages */}
                  {(item.role === "assistant" || item.role === "user") && item.value && index !== 0 && (

                    <button
                      onClick={() =>
                        handleCopy(item.value, index)
                      }
                      title="Copy response"
                      className="mt-0 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >

                      {copiedIndex === index ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}

                    </button>

                  )}

                </div>

                {/* User Icon */}
                {item.role === "user" && (

                  <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 sm:flex sm:h-9 sm:w-9">

                    <User className="h-4 w-4 sm:h-5 sm:w-5" />

                  </div>

                )}

              </div>

            ))}

            {/* AI Loading Bubble */}
            {isLoading && (

              <div className="flex items-end gap-2 sm:gap-3">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-700 text-white shadow-sm sm:h-9 sm:w-9">

                  <Bot className="h-4 w-4 sm:h-5 sm:w-5" />

                </div>

                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">

                  <Loader2 className="h-4 w-4 animate-spin" />

                  <span>
                    Searching your vault...
                  </span>

                </div>

              </div>

            )}

            {/* Suggestions */}
            {messages.length === 1 && !isLoading && (

              <div className="mx-auto mt-4 w-full max-w-3xl sm:mt-7">

                <div className="mb-3 text-center">

                  <p className="text-sm font-semibold text-slate-700">
                    Try asking
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Ask naturally. AI will identify your saved key.
                  </p>

                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">

                  {suggestions.map((suggestion) => (

                    <button
                      key={suggestion}
                      onClick={() =>
                        setMessage(suggestion)
                      }
                      className="
                        group flex items-center gap-3
                        rounded-xl
                        border border-slate-200
                        bg-white
                        px-3 py-2
                        text-left text-sm text-slate-700
                        shadow-sm
                        transition-all
                        hover:bg-slate-700
                        hover:text-white
                        hover:shadow-md
                      "
                    >

                      <div
                        className="
                          flex h-8 w-8 shrink-0
                          items-center justify-center
                          rounded-lg
                          bg-slate-100
                          text-slate-700
                          transition
                          group-hover:bg-white
                          group-hover:text-slate-700
                        "
                      >

                        <KeyRound className="h-4 w-4" />

                      </div>

                      <span className="truncate">
                        {suggestion}
                      </span>

                    </button>

                  ))}

                </div>

              </div>

            )}

            {/* Auto-scroll target */}
            <div ref={chatEndRef} />

          </div>

        </div>

      </main>

      {/* Input Area */}
      <footer className="shrink-0 border-t border-slate-200 bg-white px-3 py-3 sm:px-6 sm:py-4">

        <div className="mx-auto w-full max-w-7xl">

          <div
            className="
              flex items-end gap-2
              rounded-2xl
              border border-slate-300
              bg-slate-50
              p-2
              transition
              focus-within:border-slate-500
              focus-within:bg-white
              focus-within:ring-2
              focus-within:ring-slate-200
            "
          >

            <textarea
              value={message}
              disabled={isLoading}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              onKeyDown={(e) => {

                if (
                  e.key === "Enter" &&
                  !e.shiftKey
                ) {

                  e.preventDefault();

                  handleSend();

                }

              }}
              rows={1}
              placeholder={
                isLoading
                  ? "Searching your vault..."
                  : "Ask for a saved key..."
              }
              className="
                max-h-25
                min-h-[41px]
                flex-1
                resize-none
                bg-transparent
                px-2 py-2.5
                text-sm
                text-slate-800
                outline-none
                placeholder:text-slate-400
                disabled:cursor-not-allowed
                disabled:opacity-60
                sm:px-3
              "
            />

            <button
              onClick={handleSend}
              disabled={
                !message.trim() ||
                isLoading ||
                !userCredentials
              }
              className="
                flex h-11 w-11
                shrink-0
                items-center justify-center
                rounded-xl
                bg-slate-700
                text-white
                transition
                hover:bg-slate-600
                disabled:cursor-not-allowed
                disabled:bg-slate-300
              "
            >

              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}

            </button>

          </div>

          <p className="mt-1.5 hidden text-center text-xs text-slate-400 sm:block">
            Ask AI searches can be mistaken for a key-value pair. If you don't get the expected result, try rephrasing your question or checking your vault for the exact key.
          </p>

        </div>

      </footer>

    </div>
  );
};

export default AskAI;