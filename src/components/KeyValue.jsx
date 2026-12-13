"use client";

import React, { useEffect, useState } from "react";

import {
  KeyRound,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Check,
  Pencil,
  Trash2,
  CalendarDays,
  LockKeyhole,
} from "lucide-react";

import {
  motion,
  MotionConfig,
} from "framer-motion";

import { format } from "date-fns";
import { toast } from "react-toastify";

import DeletePopUp from "@/components/DeletePopUp";
import EditPopUp from "@/components/EditPopUp";
import AddKeyValuePopUp from "@/components/AddKeyValuePopUp";
import NoKeyValueFound from "@/components/NoKeyValueFound";

import { copyToClipBoard } from "@/utils/copyToClipBoard";
import { fetchKeyValueWithUserId } from "@/utils/fetchKeyValueWithUserId";

import SearchBar from "./SearchBar";

// Reusable action button
const ActionButton = ({
  children,
  onClick,
  label,
  danger = false,
  success = false,
}) => {
  return (
    <motion.button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      className={`
        flex h-10 w-10 shrink-0
        cursor-pointer items-center
        justify-center rounded-lg
        border transition-colors duration-200
        focus-visible:outline-2
        focus-visible:outline-[#2DD4BF]
        ${
          danger
            ? `
              border-[#F87171]/15
              bg-[#F87171]/5
              text-[#F87171]
              hover:bg-[#F87171]/15
            `
            : success
            ? `
              border-[#2DD4BF]/20
              bg-[#2DD4BF]/10
              text-[#2DD4BF]
            `
            : `
              border-[#234047]
              bg-[#17343B]/50
              text-[#94B8BC]
              hover:border-[#2DD4BF]/30
              hover:bg-[#2DD4BF]/10
              hover:text-[#5EEAD4]
            `
        }
      `}
    >
      {children}
    </motion.button>
  );
};

// Skeleton primitive
const Skeleton = ({ className = "" }) => (
  <div
    aria-hidden="true"
    className={`
      animate-pulse rounded-lg
      bg-[#17343B]
      motion-reduce:animate-none
      ${className}
    `}
  />
);

// Content-specific skeleton
const KeyValueSkeleton = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      className="space-y-3"
    >
      <span className="sr-only">
        Loading your secrets
      </span>

      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="
            flex flex-col gap-5 rounded-2xl
            border border-[#234047]
            bg-[#10282E] p-4
            sm:p-5 xl:flex-row
            xl:items-center
          "
        >
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />

            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-3/4 max-w-48" />
              <Skeleton className="h-3 w-2/3 max-w-36" />
            </div>
          </div>

          <div
            className="
              flex flex-wrap items-center
              gap-2 xl:w-[48%]
            "
          >
            <Skeleton className="h-11 min-w-[120px] flex-1" />

            <div className="flex gap-2">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-10 w-10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const KeyValue = ({
  keyValue,
  setKeyValue,
  userCredentials,
}) => {
  const [showValue, setShowValue] = useState({});
  const [copied, setCopied] = useState({});

  const [editPopUp, setEditPopUp] = useState(false);
  const [keyValueToEdit, setKeyValueToEdit] =
    useState({});

  const [deletePopUp, setDeletePopUp] =
    useState(false);

  const [keyValueToDelete, setKeyValueToDelete] =
    useState({});

  const [addKeyValuePopUp, setAddKeyValuePopUp] =
    useState(false);

  const [error, setError] = useState(false);

  const [deleteAllPopUp, setDeleteAllPopUp] =
    useState(false);

  const [loading, setLoading] = useState(true);

  // Existing copy functionality
  const handleCopy = (value, id) => {
    copyToClipBoard(value, id, setCopied);
  };

  // Existing database fetching functionality
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);

      try {
        const res = await fetchKeyValueWithUserId(
          userCredentials._id
        );

        if (res.success) {
          if (res?.data?.data) {
            setKeyValue(res.data.data);
          }
        } else {
          toast.error(res.error);
        }
      } catch (error) {
        toast.error("Unable to load your secrets.");
      } finally {
        setLoading(false);
      }
    };

    userCredentials._id && fetchUserData();
  }, [userCredentials]);

  const handleAddSecret = () => {
    setAddKeyValuePopUp(true);
    setError(false);
  };

  const isPopupOpen =
    editPopUp ||
    deletePopUp ||
    addKeyValuePopUp ||
    deleteAllPopUp;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          mx-auto w-full max-w-[1500px]
          px-4 py-7 sm:px-6 sm:py-9
          lg:px-8 xl:px-10
        "
      >
        {/* Page header */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-7"
        >
          <div
            className="
              flex flex-col gap-5
              sm:flex-row sm:items-center
              sm:justify-between
            "
          >
            <div className="flex min-w-0 items-center gap-4">
              <div
                className="
                  flex h-14 w-14 shrink-0
                  items-center justify-center
                  rounded-2xl border
                  border-[#2DD4BF]/20
                  bg-[#2DD4BF]/10
                  sm:h-16 sm:w-16
                "
              >
                <KeyRound
                  className="
                    h-7 w-7 text-[#2DD4BF]
                    sm:h-8 sm:w-8
                  "
                />
              </div>

              <div className="min-w-0">
                <h1
                  className="
                    text-2xl font-bold
                    tracking-tight
                    text-[#F0FDFA]
                    sm:text-3xl
                  "
                >
                  Personal Secrets
                </h1>

                <p
                  className="
                    mt-1 text-xs
                    leading-relaxed
                    text-[#94B8BC]
                    sm:text-sm
                  "
                >
                  Manage your private key-value
                  information.
                </p>
              </div>
            </div>

            {/* Add secret button */}
            <motion.button
              type="button"
              onClick={handleAddSecret}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="
                flex h-12 w-full shrink-0
                cursor-pointer items-center
                justify-center gap-2
                rounded-xl bg-[#2DD4BF]
                px-5 text-sm font-semibold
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
              <Plus className="h-5 w-5" />

              Add Secret
            </motion.button>
          </div>
        </motion.section>

        {/* Search, filter and delete all */}
        <SearchBar
          setKeyValue={setKeyValue}
          userCredentials={userCredentials}
          deleteAllPopUp={deleteAllPopUp}
          setDeleteAllPopUp={setDeleteAllPopUp}
          error={error}
          setError={setError}
          setLoading={setLoading}
        />

        {/* Results section */}
        <section
          className={`
            mt-6 transition-all duration-200
            ${
              isPopupOpen
                ? "pointer-events-none blur-sm"
                : ""
            }
          `}
        >
          {/* Results header */}
          <div
            className="
              mb-4 flex flex-wrap
              items-center justify-between gap-3
            "
          >
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-[#2DD4BF]" />

              <h2 className="text-sm font-semibold text-[#F0FDFA]">
                Saved Secrets
              </h2>

              {!loading && (
                <span
                  className="
                    rounded-md border
                    border-[#234047]
                    bg-[#10282E] px-2 py-0.5
                    text-xs text-[#94B8BC]
                  "
                >
                  {keyValue?.length || 0}
                </span>
              )}
            </div>

            <span className="text-xs text-[#94B8BC]">
              Values hidden by default
            </span>
          </div>

          {/* Loading state */}
          {loading ? (
            <KeyValueSkeleton />
          ) : keyValue?.length > 0 ? (
            <div className="space-y-3">
              {keyValue.map((item, index) => (
                <motion.article
                  key={item._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(index, 6) * 0.035,
                  }}
                  className="
                    group flex min-w-0
                    flex-col gap-5 rounded-2xl
                    border border-[#234047]
                    bg-[#10282E] p-4
                    transition-colors
                    hover:border-[#2DD4BF]/25
                    sm:p-5 xl:flex-row
                    xl:items-center
                  "
                >
                  {/* Secret information */}
                  <div
                    className="
                      flex min-w-0 flex-1
                      items-center gap-3 sm:gap-4
                    "
                  >
                    <div
                      className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-xl border
                        border-[#2DD4BF]/15
                        bg-[#2DD4BF]/10
                        sm:h-12 sm:w-12
                      "
                    >
                      <KeyRound className="h-5 w-5 text-[#2DD4BF]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3
                        className="
                          break-words text-sm
                          font-semibold
                          text-[#F0FDFA]
                          sm:text-base
                        "
                      >
                        {item.key}
                      </h3>

                      <div
                        className="
                          mt-1.5 flex items-center
                          gap-1.5 text-[11px]
                          text-[#94B8BC]
                          sm:text-xs
                        "
                      >
                        <CalendarDays className="h-3.5 w-3.5 shrink-0" />

                        <span>
                          {format(
                            new Date(item.createdAt),
                            "dd MMM yyyy, hh:mm a"
                          )}
                        </span>
                      </div>
                    </div>

                    <span
                      className="
                        shrink-0 text-xs
                        tabular-nums
                        text-[#94B8BC]/60
                      "
                    >
                      {String(index + 1).padStart(
                        2,
                        "0"
                      )}
                    </span>
                  </div>

                  {/* Value and action buttons */}
                  <div
                    className="
                      flex min-w-0 flex-col
                      gap-3 min-[480px]:flex-row
                      min-[480px]:items-center
                      xl:w-[48%]
                    "
                  >
                    {/* Secret value */}
                    <div
                      className="
                        flex h-11 min-w-0 flex-1
                        items-center rounded-xl
                        border border-[#234047]
                        bg-[#07191E] px-3
                        transition-colors
                        focus-within:border-[#2DD4BF]/40
                      "
                    >
                      <input
                        type={
                          showValue[item._id]
                            ? "text"
                            : "password"
                        }
                        readOnly
                        aria-label={`Value for ${item.key}`}
                        value={item.value}
                        className="
                          w-full min-w-0 flex-1
                          bg-transparent
                          font-mono text-sm
                          text-[#F0FDFA]
                          outline-none
                        "
                      />

                      <button
                        type="button"
                        aria-label={
                          showValue[item._id]
                            ? "Hide value"
                            : "Show value"
                        }
                        title={
                          showValue[item._id]
                            ? "Hide value"
                            : "Show value"
                        }
                        aria-pressed={
                          !!showValue[item._id]
                        }
                        onClick={() =>
                          setShowValue((prev) => ({
                            ...prev,
                            [item._id]:
                              !prev[item._id],
                          }))
                        }
                        className="
                          ml-2 shrink-0
                          cursor-pointer rounded-md
                          p-1.5 text-[#94B8BC]
                          transition-colors
                          hover:bg-[#17343B]
                          hover:text-[#2DD4BF]
                        "
                      >
                        {showValue[item._id] ? (
                          <EyeOff className="h-[18px] w-[18px]" />
                        ) : (
                          <Eye className="h-[18px] w-[18px]" />
                        )}
                      </button>
                    </div>

                    {/* Action buttons */}
                    <div
                      className="
                        flex shrink-0
                        items-center justify-end
                        gap-2
                      "
                    >
                      {/* Copy */}
                      <ActionButton
                        label={
                          copied[item._id]
                            ? "Copied"
                            : "Copy value"
                        }
                        success={!!copied[item._id]}
                        onClick={() =>
                          handleCopy(
                            item.value,
                            item._id
                          )
                        }
                      >
                        {copied[item._id] ? (
                          <Check className="h-[18px] w-[18px]" />
                        ) : (
                          <Copy className="h-[17px] w-[17px]" />
                        )}
                      </ActionButton>

                      {/* Edit */}
                      <ActionButton
                        label="Edit secret"
                        onClick={() => {
                          setEditPopUp(true);
                          setKeyValueToEdit(item);
                          setError(false);
                        }}
                      >
                        <Pencil className="h-[17px] w-[17px]" />
                      </ActionButton>

                      {/* Delete */}
                      <ActionButton
                        label="Delete secret"
                        danger
                        onClick={() => {
                          setDeletePopUp(true);
                          setKeyValueToDelete(item);
                          setError(false);
                        }}
                      >
                        <Trash2 className="h-[18px] w-[18px]" />
                      </ActionButton>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div
              className="
                rounded-2xl border
                border-dashed border-[#234047]
                bg-[#10282E]/40 p-4
                sm:p-8
              "
            >
              <NoKeyValueFound
                addKeyValuePopUp={addKeyValuePopUp}
                setAddKeyValuePopUp={
                  setAddKeyValuePopUp
                }
              />
            </div>
          )}
        </section>

        {/* Existing Delete Popup */}
        <DeletePopUp
          deletePopUp={deletePopUp}
          setDeletePopUp={setDeletePopUp}
          setKeyValue={setKeyValue}
          keyValueToDelete={keyValueToDelete}
          setKeyValueToDelete={setKeyValueToDelete}
          userCredentials={userCredentials}
          error={error}
          setError={setError}
        />

        {/* Existing Edit Popup */}
        <EditPopUp
          editPopUp={editPopUp}
          setEditPopUp={setEditPopUp}
          setKeyValue={setKeyValue}
          keyValueToEdit={keyValueToEdit}
          setKeyValueToEdit={setKeyValueToEdit}
          userCredentials={userCredentials}
          error={error}
          setError={setError}
        />

        {/* Existing Add Popup */}
        <AddKeyValuePopUp
          addKeyValuePopUp={addKeyValuePopUp}
          setAddKeyValuePopUp={setAddKeyValuePopUp}
          setKeyValue={setKeyValue}
          userCredentials={userCredentials}
          error={error}
          setError={setError}
        />
      </div>
    </MotionConfig>
  );
};

export default KeyValue;