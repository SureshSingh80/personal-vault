"use client";

import React, { useEffect, useState } from "react";

import {
  ShieldAlert,
  ShieldCheck,
  Trash2,
  KeyRound,
  AlertTriangle,
  AlertCircle,
  Mail,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  X,
} from "lucide-react";

import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";

import { deleteAllKeyValue } from "@/utils/deleteAllKeyValue";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";

import {
  motion,
  AnimatePresence,
  MotionConfig,
} from "framer-motion";

const DeleteAllPopUp = ({
  deleteAllPopUp,
  setDeleteAllPopUp,
  setKeyValue,
  error,
  setError,
  userCredentials,
}) => {
  const { user, isLoaded } = useUser();

  const [confirmDelete, setConfirmDelete] =
    useState(false);

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  // Registered email address
  const registeredEmail =
    user?.emailAddresses?.[0]?.emailAddress;

  // Derived state instead of separate useState
  const matchedEmail = Boolean(
    isLoaded &&
      registeredEmail &&
      email === registeredEmail
  );

  // Reset confirmation states
  const resetConfirmation = () => {
    setEmail("");
    setConfirmDelete(false);
  };

  // Existing delete all functionality
  const handleDeleteAll = async () => {
    if (
      loading ||
      !confirmDelete ||
      !matchedEmail ||
      !userCredentials?._id
    ) {
      return;
    }

    setLoading(true);
    setError(false);

    try {
      const res = await deleteAllKeyValue(
        userCredentials
      );

      if (res.success) {
        toast.success("Deleted all secrets successfully.");
        setDeleteAllPopUp(false);
      } else {
        toast.error("unable to delete your secrets.");
        setError(res.error);
      }
    } catch (error) {
      setError(
        "Unable to delete your secrets. Please try again."
      );
      toast.error("Unable to delete your secrets. Please try again."
      );
    } finally {
      setLoading(false);
      resetConfirmation();
    }
  };

  // Existing data fetching after deletion
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetchKeyValueWithUserId();

        if (res.success) {
          setKeyValue(res.data.data);
        } else {
          toast.error(res.error);
        }
      } catch (error) {
        toast.error("Unable to refresh your secrets.");
      }
    };

    userCredentials._id &&
      !loading &&
      fetchUserData();
  }, [loading]);

  // Close modal safely
  const handleClose = () => {
    if (loading) return;

    setDeleteAllPopUp(false);
    setError(false);
    resetConfirmation();
  };

  // Return to first confirmation step
  const handleGoBack = () => {
    if (loading) return;

    resetConfirmation();
    setError(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AlertDialog
        open={deleteAllPopUp}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
      >
        <AlertDialogContent
          onEscapeKeyDown={(event) => {
            if (loading) event.preventDefault();
          }}
          className="
            z-[100]
            max-h-[90dvh]
            w-[calc(100%_-_2rem)]
            max-w-[480px]
            overflow-y-auto
            rounded-2xl
            border border-[#234047]
            bg-[#10282E]
            p-0
            text-[#F0FDFA]
            shadow-2xl
            shadow-black/40
            sm:max-w-[480px]
          "
        >
          {/* Modal header */}
          <AlertDialogHeader
            className="
              relative space-y-4
              border-b border-[#234047]
              px-5 pb-5 pt-6
              text-left
              sm:px-7
            "
          >
            {/* Custom close button */}
            <button
              type="button"
              disabled={loading}
              onClick={handleClose}
              aria-label="Close confirmation"
              className="
                absolute right-4 top-4
                flex h-9 w-9
                cursor-pointer
                items-center justify-center
                rounded-lg
                bg-transparent
                text-[#94B8BC]
                transition-colors duration-200
                hover:bg-[#17343B]
                hover:text-[#2DD4BF]
                focus-visible:outline-2
                focus-visible:outline-[#2DD4BF]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header icon and step indicator */}
            <div className="flex items-center justify-between pr-10">
              <div
                className="
                  flex h-12 w-12
                  items-center justify-center
                  rounded-xl
                  border border-[#F87171]/20
                  bg-[#F87171]/10
                "
              >
                <ShieldAlert
                  className="h-6 w-6 text-[#F87171]"
                />
              </div>

              <span
                className="
                  text-[11px] font-medium
                  tracking-wider
                  text-[#94B8BC]
                "
              >
                STEP {confirmDelete ? "2" : "1"} OF 2
              </span>
            </div>

            {/* Step progress indicator */}
           
            <div className="grid w-full grid-cols-2 gap-2">
              <div className="h-1.5 w-full rounded-full bg-[#F87171]" />

              <div
                className={`h-1.5 w-full rounded-full transition-colors duration-300 ${
                  confirmDelete
                    ? "bg-[#F87171]"
                    : "bg-[#234047]"
                }`}
              />
            </div>

            {/* Dynamic title */}
            <div className="space-y-1.5">
              <AlertDialogTitle
                className="
                  text-xl font-bold
                  tracking-tight
                  text-[#F0FDFA]
                  sm:text-2xl
                "
              >
                {confirmDelete
                  ? "Confirm your identity"
                  : "Delete all secrets?"}
              </AlertDialogTitle>

              <AlertDialogDescription
                className="
                  text-sm leading-relaxed
                  text-[#94B8BC]
                "
              >
                {confirmDelete
                  ? "Enter your registered email address to confirm bulk deletion."
                  : "You are about to delete all saved key-value records from your personal vault."}
              </AlertDialogDescription>
            </div>
          </AlertDialogHeader>

          {/* Modal body */}
          <div className="space-y-5 px-5 pb-6 sm:px-7">

            {/* Permanent deletion warning */}
            <div
              className="
                flex items-start gap-3
                rounded-xl
                border border-[#F87171]/20
                bg-[#F87171]/5 p-4
              "
            >
              <AlertTriangle
                className="
                  mt-0.5 h-5 w-5
                  shrink-0 text-[#F87171]
                "
              />

              <div className="space-y-1.5">
                <p
                  className="
                    text-sm font-semibold
                    text-[#F87171]
                  "
                >
                  Permanent deletion
                </p>

                <p
                  className="
                    text-xs leading-relaxed
                    text-[#94B8BC]
                  "
                >
                  All saved secrets in your key-value
                  vault will be affected. This action
                  cannot be undone.
                </p>
              </div>
            </div>

            {/* Animated confirmation steps */}
            <AnimatePresence mode="wait" initial={false}>
              {!confirmDelete ? (
                <motion.div
                  key="initial-confirmation"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  {/* Collection preview */}
                  <div
                    className="
                      flex items-center gap-3
                      rounded-xl
                      border border-[#234047]
                      bg-[#07191E] p-4
                    "
                  >
                    <div
                      className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-lg
                        bg-[#17343B]
                      "
                    >
                      <KeyRound
                        className="
                          h-5 w-5
                          text-[#94B8BC]
                        "
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className="
                          text-sm font-semibold
                          text-[#F0FDFA]
                        "
                      >
                        All personal secrets
                      </p>

                      <p
                        className="
                          mt-1 text-xs
                          text-[#94B8BC]
                        "
                      >
                        Entire key-value collection
                      </p>
                    </div>

                    <Trash2
                      className="
                        h-5 w-5 shrink-0
                        text-[#F87171]
                      "
                    />
                  </div>

                  <p
                    className="
                      text-xs leading-relaxed
                      text-[#94B8BC]
                    "
                  >
                    Email confirmation is required
                    before proceeding with this action.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="email-confirmation"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  {/* Email label */}
                  <label
                    htmlFor="delete-all-email"
                    className="
                      block text-sm font-medium
                      text-[#F0FDFA]
                    "
                  >
                    Registered email address
                    <span className="ml-1 text-[#F87171]">
                      *
                    </span>
                  </label>

                  {/* Email input */}
                  <div className="relative">
                    <Mail
                      className="
                        pointer-events-none
                        absolute left-3.5 top-1/2
                        h-4 w-4 -translate-y-1/2
                        text-[#94B8BC]
                      "
                    />

                    <input
                      id="delete-all-email"
                      type="email"
                      value={email}
                      autoFocus
                      autoComplete="off"
                      spellCheck={false}
                      autoCapitalize="none"
                      disabled={loading || !isLoaded}
                      placeholder="Enter your registered email"
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      aria-invalid={
                        email.length > 0 &&
                        !matchedEmail
                      }
                      aria-describedby="email-match-status"
                      className={`
                        h-12 w-full
                        rounded-xl border
                        bg-[#07191E]
                        pl-10 pr-11
                        text-sm text-[#F0FDFA]
                        outline-none
                        transition-all duration-200
                        placeholder:text-[#94B8BC]/60
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                        ${
                          matchedEmail
                            ? `
                              border-[#2DD4BF]/60
                              focus:ring-2
                              focus:ring-[#2DD4BF]/10
                            `
                            : email.length > 0
                            ? `
                              border-[#F87171]/50
                              focus:ring-2
                              focus:ring-[#F87171]/10
                            `
                            : `
                              border-[#234047]
                              focus:border-[#2DD4BF]/60
                              focus:ring-2
                              focus:ring-[#2DD4BF]/10
                            `
                        }
                      `}
                    />

                    {matchedEmail && (
                      <CheckCircle2
                        className="
                          pointer-events-none
                          absolute right-3.5 top-1/2
                          h-5 w-5 -translate-y-1/2
                          text-[#2DD4BF]
                        "
                      />
                    )}
                  </div>

                  {/* Email validation feedback */}
                  <div
                    id="email-match-status"
                    aria-live="polite"
                    className="min-h-5"
                  >
                    {!isLoaded ? (
                      <p className="text-xs text-[#94B8BC]">
                        Loading account information...
                      </p>
                    ) : !registeredEmail ? (
                      <p className="text-xs text-[#F87171]">
                        Registered email is unavailable.
                      </p>
                    ) : matchedEmail ? (
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-[#2DD4BF]"
                        />

                        <p className="text-xs text-[#2DD4BF]">
                          Email address matched
                        </p>
                      </div>
                    ) : email.length > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <AlertCircle
                          className="h-3.5 w-3.5 text-[#F87171]"
                        />

                        <p className="text-xs text-[#F87171]">
                          Email address does not match
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#94B8BC]">
                        Enter the email associated with
                        your account.
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* API error message */}
            {error && (
              <div
                role="alert"
                className="
                  flex items-start gap-2.5
                  rounded-xl
                  border border-[#F87171]/20
                  bg-[#F87171]/5 p-3
                "
              >
                <AlertCircle
                  className="
                    mt-0.5 h-4 w-4
                    shrink-0 text-[#F87171]
                  "
                />

                <p
                  className="
                    break-words text-sm
                    text-[#F87171]
                  "
                >
                  {error}
                </p>
              </div>
            )}

            {/* Footer actions */}
            <div
              className="
                flex flex-col-reverse gap-3
                border-t border-[#234047]
                pt-5
                min-[400px]:flex-row
              "
            >
              {/* Cancel / Go Back */}
              <button
                type="button"
                disabled={loading}
                onClick={
                  confirmDelete
                    ? handleGoBack
                    : handleClose
                }
                className="
                  flex h-12 flex-1
                  cursor-pointer
                  items-center justify-center gap-2
                  rounded-xl
                  border border-[#234047]
                  bg-transparent px-4
                  text-sm font-medium
                  text-[#94B8BC]
                  transition-all duration-200
                  hover:bg-[#17343B]
                  hover:text-[#F0FDFA]
                  active:scale-[0.98]
                  focus-visible:outline-2
                  focus-visible:outline-[#2DD4BF]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {confirmDelete && (
                  <ArrowLeft className="h-4 w-4" />
                )}

                {confirmDelete ? "Go Back" : "Cancel"}
              </button>

              {/* First step: Continue */}
              {!confirmDelete ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setError(false);
                    setConfirmDelete(true);
                  }}
                  className="
                    flex h-12 flex-[1.6]
                    cursor-pointer
                    items-center justify-center gap-2
                    rounded-xl
                    bg-red-600 px-5
                    text-sm font-semibold text-white
                    transition-all duration-200
                    hover:bg-red-700
                    active:scale-[0.98]
                    focus-visible:outline-2
                    focus-visible:outline-offset-4
                    focus-visible:outline-[#F87171]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                /* Second step: Final deletion */
                <button
                  type="button"
                  disabled={
                    !matchedEmail ||
                    loading ||
                    !userCredentials?._id
                  }
                  aria-busy={loading}
                  onClick={handleDeleteAll}
                  className="
                    flex h-12 flex-[1.6]
                    cursor-pointer
                    items-center justify-center gap-2
                    rounded-xl
                    bg-red-600 px-4
                    text-sm font-semibold text-white
                    shadow-lg shadow-red-600/10
                    transition-all duration-200
                    hover:bg-red-700
                    active:scale-[0.98]
                    focus-visible:outline-2
                    focus-visible:outline-offset-4
                    focus-visible:outline-[#F87171]
                    disabled:cursor-not-allowed
                    disabled:bg-[#234047]
                    disabled:text-[#94B8BC]/60
                    disabled:shadow-none
                    disabled:active:scale-100
                  "
                >
                  {loading ? (
                    <>
                      <Loader2
                        className="
                          h-4 w-4 shrink-0
                          animate-spin
                          motion-reduce:animate-none
                        "
                      />

                      Deleting secrets...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 shrink-0" />

                      Delete All Secrets
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Footer information */}
            <div
              className="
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
                Additional confirmation required
              </p>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </MotionConfig>
  );
};

export default DeleteAllPopUp;