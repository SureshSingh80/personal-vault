"use client";

import React, { useEffect, useState } from "react";

import {
  Trash2,
  KeyRound,
  Sheet,
  LockKeyhole,
  AlertTriangle,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";

import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";
import { deleteKeyValue } from "@/utils/deleteKeyValue";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Switch } from "@/components/ui/switch";

const DeletePopUp = ({
  deletePopUp,
  setDeletePopUp,
  setKeyValue,
  keyValueToDelete,
  setKeyValueToDelete,
  userCredentials,
  error,
  setError,
}) => {
  const [loading, setLoading] = useState(false);

  const [sheetDeleteState, setSheetDeleteState] =
    useState(false);

  // Existing delete functionality
  const handleDelete = async () => {
    if (loading) return;

    setLoading(true);
    setError(false);

    try {
      const res = await deleteKeyValue(
        keyValueToDelete,
        sheetDeleteState
      );

      if (res.success) {
        toast.success("Secret deleted successfully.");
        setDeletePopUp(false);
      } else {
        toast.error("Unable to delete your secret. Please try again."
        );
        setError(res.error);
      }
    } catch (error) {
      setError(
        "Unable to delete your secret. Please try again."
      );
      toast.error(
        "Unable to delete your secret. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Existing data fetching after deletion
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetchKeyValueWithUserId(
          userCredentials._id
        );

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

  // Prevent closing during deletion
  const handleClose = () => {
    if (loading) return;

    setDeletePopUp(false);
    setError(false);
  };

  return (
    <Dialog
      open={deletePopUp}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent
        onEscapeKeyDown={(event) => {
          if (loading) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          // Prevent accidental dismissal
          event.preventDefault();
        }}
        className="
          z-[100]
          max-h-[90dvh]
          w-[calc(100%-2rem)]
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

          [&>button]:rounded-lg
          [&>button]:text-[#94B8BC]
          [&>button]:hover:bg-[#17343B]
          [&>button]:hover:text-[#2DD4BF]
          [&>button]:transition-colors
          [&>button]:duration-200
        "
      >
        {/* Modal header */}
        <DialogHeader
          className="
            space-y-3
            border-b border-[#234047]
            px-5 pb-5 pt-6
            text-left
            sm:px-7
          "
        >
          {/* Destructive action icon */}
          <div
            className="
              flex h-12 w-12
              items-center justify-center
              rounded-xl
              border border-[#F87171]/20
              bg-[#F87171]/10
            "
          >
            <Trash2 className="h-6 w-6 text-[#F87171]" />
          </div>

          <div className="space-y-1.5">
            <DialogTitle
              className="
                text-xl font-bold
                tracking-tight
                text-[#F0FDFA]
                sm:text-2xl
              "
            >
              Delete secret?
            </DialogTitle>

            <DialogDescription
              className="
                text-sm leading-relaxed
                text-[#94B8BC]
              "
            >
              Are you sure you want to delete this
              secret from your personal vault?
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Modal body */}
        <div className="space-y-5 px-5 pb-6 sm:px-7">

          {/* Selected secret preview */}
          <div
            className="
              flex min-w-0 items-center
              gap-3 rounded-xl
              border border-[#234047]
              bg-[#07191E] p-4
            "
          >
            <div
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-lg
                border border-[#2DD4BF]/15
                bg-[#2DD4BF]/10
              "
            >
              <KeyRound className="h-5 w-5 text-[#2DD4BF]" />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="
                  mb-1 text-[10px]
                  font-medium uppercase
                  tracking-[0.12em]
                  text-[#94B8BC]
                "
              >
                Secret to delete
              </p>

              <p
                className="
                  break-all text-sm
                  font-semibold
                  text-[#F0FDFA]
                  sm:text-base
                "
              >
                {keyValueToDelete?.key ||
                  "Selected secret"}
              </p>
            </div>

            <LockKeyhole
              className="
                h-4 w-4 shrink-0
                text-[#94B8BC]
              "
            />
          </div>

          {/* Deletion warning */}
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

            <div className="space-y-1">
              <p
                className="
                  text-sm font-semibold
                  text-[#F87171]
                "
              >
                This action cannot be undone
              </p>

              <p
                className="
                  text-xs leading-relaxed
                  text-[#94B8BC]
                "
              >
                The selected secret will be deleted
                from your personal vault.
              </p>
            </div>
          </div>

          {/* Google Sheets integration */}
          <div
            className={`
              rounded-xl border
              bg-[#07191E]/60 p-4
              transition-colors
              ${
                sheetDeleteState
                  ? "border-[#F87171]/30"
                  : "border-[#234047]"
              }
            `}
          >
            <div className="flex items-center gap-3">

              {/* Google Sheets icon */}
              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-lg
                  bg-[#2DD4BF]/10
                "
              >
                <Sheet className="h-5 w-5 text-[#2DD4BF]" />
              </div>

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="delete-sheet-data"
                  className="
                    cursor-pointer
                    text-sm font-medium
                    text-[#F0FDFA]
                  "
                >
                  Delete from Google Sheets
                </label>

                <p
                  className="
                    mt-1 text-[11px]
                    text-[#94B8BC]
                  "
                >
                  Optional · n8n integration
                </p>
              </div>

              {/* Delete from Google Sheets switch */}
              <Switch
                id="delete-sheet-data"
                checked={sheetDeleteState}
                disabled={loading}
                onCheckedChange={setSheetDeleteState}
                className="
                  shrink-0 cursor-pointer
                  border-[#234047]
                  data-[state=checked]:bg-[#F87171]
                  data-[state=unchecked]:bg-[#234047]
                  [&_[data-slot=switch-thumb]]:bg-[#F0FDFA]
                "
              />
            </div>

            {/* Additional Google Sheets warning */}
            {sheetDeleteState && (
              <div
                className="
                  mt-3 flex items-start gap-2
                  rounded-lg
                  border border-[#F87171]/15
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
                    text-xs leading-relaxed
                    text-[#F87171]
                  "
                >
                  Deletion will also be requested
                  for the corresponding record
                  in Google Sheets.
                </p>
              </div>
            )}
          </div>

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
            {/* Cancel button */}
            <button
              type="button"
              autoFocus
              disabled={loading}
              onClick={handleClose}
              className="
                flex h-12 flex-1
                cursor-pointer items-center
                justify-center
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
              Cancel
            </button>

            {/* Delete button */}
            <button
              type="button"
              disabled={loading}
              aria-busy={loading}
              onClick={handleDelete}
              className="
                flex h-12 flex-[1.6]
                cursor-pointer items-center
                justify-center gap-2
                rounded-xl
                bg-red-600 px-5
                text-sm font-semibold
                text-white
                shadow-lg shadow-red-600/10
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
              {loading ? (
                <>
                  <Loader2
                    className="
                      h-4 w-4 animate-spin
                      motion-reduce:animate-none
                    "
                  />

                  Deleting secret...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />

                  Delete Secret
                </>
              )}
            </button>
          </div>

          {/* Footer information */}
          <div
            className="
              flex items-center
              justify-center gap-1.5
            "
          >
            <LockKeyhole className="h-3.5 w-3.5 text-[#94B8BC]/70" />

            <p className="text-[11px] text-[#94B8BC]/70">
              Your personal vault workspace
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeletePopUp;