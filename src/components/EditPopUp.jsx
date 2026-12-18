"use client";

import React, { useEffect, useState } from "react";

import {
  SquarePen,
  Eye,
  EyeOff,
  Save,
  Loader2,
  Sheet,
  LockKeyhole,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import { editKeyValue } from "@/utils/editKeyValue";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Switch } from "@/components/ui/switch";

const EditPopUp = ({
  editPopUp,
  setEditPopUp,
  setKeyValue,
  keyValueToEdit,
  setKeyValueToEdit,
  userCredentials,
  error,
  setError,
}) => {
  const [loading, setLoading] = useState(false);

  const [sheetSaveState, setSheetSaveState] =
    useState(false);

  // UI state for secret visibility
  const [showValue, setShowValue] = useState(false);

  // Existing edit functionality
  const handleEditKeyValue = async () => {
    if (loading) return;

    if (!keyValueToEdit.key || !keyValueToEdit.value) {
      setError("Please enter key and value");
      return;
    }

    setLoading(true);
    setError(false);

    try {
      const res = await editKeyValue(
        keyValueToEdit,
        sheetSaveState,

      );

      if (res.success) {
        setEditPopUp(false);
        setShowValue(false);
        toast.success("Secret updated successfully!");
      } else {
        toast.error(
          "Unable to update your secret. Please try again."
        );
        setError(res.error);
      }
    } catch (error) {
      toast.error(
        "Unable to update your secret. Please try again."
      );
      setError(
        "Unable to update your secret. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Existing data fetching after updation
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

  // Close modal safely
  const handleClose = () => {
    if (loading) return;

    setEditPopUp(false);
    setShowValue(false);
    setError(false);
  };

  return (
    <Dialog
      open={editPopUp}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent
        onEscapeKeyDown={(event) => {
          if (loading) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (loading) event.preventDefault();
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
          {/* Header icon */}
          <div
            className="
              flex h-12 w-12
              items-center justify-center
              rounded-xl
              border border-[#2DD4BF]/20
              bg-[#2DD4BF]/10
            "
          >
            <SquarePen className="h-6 w-6 text-[#2DD4BF]" />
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
              Edit secret
            </DialogTitle>

            <DialogDescription
              className="
                text-sm leading-relaxed
                text-[#94B8BC]
              "
            >
              Update your saved information in
              your personal vault.
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Edit form */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleEditKeyValue();
          }}
          className="space-y-5 px-5 pb-6 sm:px-7"
        >
          {/* Secret name */}
          <div className="space-y-2">
            <label
              htmlFor="edit-secret-key"
              className="
                block text-sm font-medium
                text-[#F0FDFA]
              "
            >
              Secret name{" "}
              <span className="text-[#2DD4BF]">
                *
              </span>
            </label>

            <input
              id="edit-secret-key"
              type="text"
              placeholder="Enter secret name"
              value={keyValueToEdit?.key || ""}
              disabled={loading}
              autoComplete="off"
              onChange={(event) =>
                setKeyValueToEdit({
                  ...keyValueToEdit,
                  key: event.target.value,
                })
              }
              className="
                h-12 w-full
                rounded-xl
                border border-[#234047]
                bg-[#07191E]
                px-4
                text-sm text-[#F0FDFA]
                outline-none
                transition-all
                placeholder:text-[#94B8BC]/60
                focus:border-[#2DD4BF]/60
                focus:ring-2
                focus:ring-[#2DD4BF]/10
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            />

            <p className="text-xs leading-relaxed text-[#94B8BC]">
              Choose a name that makes your secret
              easy to find.
            </p>
          </div>

          {/* Secret value */}
          <div className="space-y-2">
            <label
              htmlFor="edit-secret-value"
              className="
                block text-sm font-medium
                text-[#F0FDFA]
              "
            >
              Secret value{" "}
              <span className="text-[#2DD4BF]">
                *
              </span>
            </label>

            <div className="relative">
              <input
                id="edit-secret-value"
                type={showValue ? "text" : "password"}
                placeholder="Enter secret value"
                value={keyValueToEdit?.value || ""}
                disabled={loading}
                autoComplete="off"
                onChange={(event) =>
                  setKeyValueToEdit({
                    ...keyValueToEdit,
                    value: event.target.value,
                  })
                }
                className="
                  h-12 w-full
                  rounded-xl
                  border border-[#234047]
                  bg-[#07191E]
                  pl-4 pr-12
                  text-sm text-[#F0FDFA]
                  outline-none
                  transition-all
                  placeholder:text-[#94B8BC]/60
                  focus:border-[#2DD4BF]/60
                  focus:ring-2
                  focus:ring-[#2DD4BF]/10
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              />

              {/* Show / hide secret value */}
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  setShowValue((prev) => !prev)
                }
                aria-label={
                  showValue
                    ? "Hide secret value"
                    : "Show secret value"
                }
                aria-pressed={showValue}
                title={
                  showValue
                    ? "Hide value"
                    : "Show value"
                }
                className="
                  absolute right-3
                  top-1/2 -translate-y-1/2
                  cursor-pointer
                  rounded-lg p-1.5
                  text-[#94B8BC]
                  transition-colors
                  hover:bg-[#17343B]
                  hover:text-[#2DD4BF]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {showValue ? (
                  <EyeOff className="h-[18px] w-[18px]" />
                ) : (
                  <Eye className="h-[18px] w-[18px]" />
                )}
              </button>
            </div>
          </div>

          {/* Google Sheets integration */}
          <div
            className={`
              rounded-xl border
              bg-[#07191E]/60 p-4
              transition-colors
              ${
                sheetSaveState
                  ? "border-[#2DD4BF]/30"
                  : "border-[#234047]"
              }
            `}
          >
            <div className="flex items-center gap-3">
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
                  htmlFor="edit-sheet-data"
                  className="
                    cursor-pointer
                    text-sm font-medium
                    text-[#F0FDFA]
                  "
                >
                  Update in Google Sheets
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

              <Switch
                id="edit-sheet-data"
                checked={sheetSaveState}
                disabled={loading}
                onCheckedChange={setSheetSaveState}
                className="
                  shrink-0 cursor-pointer
                  border-[#234047]
                  data-[state=checked]:bg-[#2DD4BF]
                  data-[state=unchecked]:bg-[#234047]
                  [&_[data-slot=switch-thumb]]:bg-[#F0FDFA]
                "
              />
            </div>

            {/* Google Sheets warning */}
            {sheetSaveState && (
              <div
                className="
                  mt-3 flex items-start gap-2
                  rounded-lg
                  border border-amber-400/15
                  bg-amber-400/5
                  p-3
                "
              >
                <AlertCircle
                  className="
                    mt-0.5 h-4 w-4
                    shrink-0 text-amber-300
                  "
                />

                <p
                  className="
                    text-xs leading-relaxed
                    text-amber-200
                  "
                >
                  Your updated secret will also be
                  sent to Google Sheets. Enable this
                  only if you want to update the
                  information outside your vault.
                </p>
              </div>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="
                flex items-start gap-2.5
                rounded-xl
                border border-[#F87171]/20
                bg-[#F87171]/5
                p-3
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
                transition-all
                hover:bg-[#17343B]
                hover:text-[#F0FDFA]
                active:scale-[0.98]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            {/* Save changes button */}
            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="
                flex h-12 flex-[1.6]
                cursor-pointer items-center
                justify-center gap-2
                rounded-xl
                bg-[#2DD4BF] px-5
                text-sm font-semibold
                text-[#07191E]
                shadow-lg shadow-[#2DD4BF]/10
                transition-all
                hover:bg-[#5EEAD4]
                active:scale-[0.98]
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

                  Saving changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />

                  Save Changes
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
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditPopUp;