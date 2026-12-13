
"use client";


// Reusable shimmer skeleton
function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`
        relative overflow-hidden rounded-lg
        bg-[#17343B]

        after:absolute after:inset-0
        after:-translate-x-full
        after:bg-gradient-to-r
        after:from-transparent
        after:via-[#2DD4BF]/10
        after:to-transparent
        after:animate-[vault-shimmer_1.8s_infinite]

        motion-reduce:after:animate-none

        ${className}
      `}
    />
  );
}


// Chatbot skeleton
function ChatSkeleton() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">

      {/* Background glow */}
      <div
        className="
          pointer-events-none absolute -inset-5
          rounded-[40px] bg-[#2DD4BF]/5 blur-3xl
        "
      />

      <div
        className="
          relative overflow-hidden rounded-2xl
          border border-[#234047]
          bg-gradient-to-br from-[#10282E]
          to-[#0A2025]
          shadow-[0_25px_80px_rgba(0,0,0,0.4)]
          sm:rounded-3xl
        "
      >

        {/* Chat header */}
        <div
          className="
            flex items-center justify-between
            gap-3 border-b border-[#234047]
            p-4 sm:p-5
          "
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">

            <Skeleton
              className="
                h-11 w-11 shrink-0 rounded-xl
                sm:h-12 sm:w-12
              "
            />

            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-3 w-full max-w-40" />
            </div>

          </div>

          <Skeleton className="h-8 w-8 shrink-0" />
          <Skeleton className="h-6 w-12 shrink-0 rounded-full" />

        </div>


        {/* Conversation skeleton */}
        <div className="min-h-[365px] space-y-5 p-4 sm:min-h-[385px] sm:p-5">

          {/* User message */}
          <div className="flex items-start justify-end gap-2">

            <Skeleton
              className="
                h-16 w-[78%]
                rounded-2xl rounded-tr-sm
              "
            />

            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />

          </div>


          {/* AI response */}
          <div className="flex items-start gap-2.5">

            <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />

            <div className="min-w-0 flex-1">

              <Skeleton className="mb-3 h-3 w-16" />

              <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-[75%]" />
              </div>


              {/* File response skeleton */}
              <div
                className="
                  mt-4 overflow-hidden rounded-xl
                  border border-[#234047]
                  bg-[#07191E]/80
                "
              >
                <div className="p-3 sm:p-4">

                  <div
                    className="
                      rounded-lg border border-[#234047]
                      bg-[#10282E] p-3
                    "
                  >
                    <Skeleton className="h-3 w-[65%]" />

                    <div className="mt-4 flex items-center gap-3">

                      <Skeleton
                        className="
                          h-16 w-14 shrink-0
                          sm:h-20 sm:w-16
                        "
                      />

                      <div className="min-w-0 flex-1 space-y-3">
                        <Skeleton className="h-3 w-[85%]" />
                        <Skeleton className="h-3 w-[65%]" />
                        <Skeleton className="h-2 w-[50%]" />
                      </div>

                    </div>

                    <Skeleton className="mt-4 h-2 w-full" />

                  </div>

                </div>


                {/* File details and download */}
                <div
                  className="
                    flex items-center justify-between
                    gap-3 border-t border-[#234047] p-3
                  "
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3 w-[80%]" />
                    <Skeleton className="h-2 w-[45%]" />
                  </div>

                  <Skeleton className="h-8 w-20 shrink-0" />

                </div>
              </div>

            </div>
          </div>

        </div>


        {/* AI example selector */}
        <div className="px-4 pb-4 sm:px-5">

          <Skeleton className="mb-3 h-3 w-40" />

          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>

        </div>


        {/* Chat input */}
        <div className="border-t border-[#234047] p-4 sm:p-5">

          <div
            className="
              flex items-center gap-3 rounded-xl
              border border-[#234047]
              bg-[#07191E]/70 p-3
            "
          >
            <Skeleton className="h-5 w-5 shrink-0" />
            <Skeleton className="h-3 flex-1" />
            <Skeleton className="h-8 w-8 shrink-0" />
          </div>

          <Skeleton className="mx-auto mt-3 h-2 w-[75%]" />

        </div>

      </div>

      <Skeleton className="mx-auto mt-4 h-3 w-36" />

    </div>
  );
}


// Feature card skeleton
function FeatureCardSkeleton() {
  return (
    <div
      className="
        rounded-2xl border border-[#234047]
        bg-[#10282E]/60 p-5 sm:p-7
      "
    >
      <Skeleton className="mb-5 h-12 w-12 rounded-xl" />

      <Skeleton className="h-5 w-[80%]" />

      <div className="mt-4 space-y-3">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-[95%]" />
        <Skeleton className="h-3 w-[75%]" />
        <Skeleton className="h-3 w-[55%]" />
      </div>

      <div className="mt-5 border-t border-[#234047] pt-4">
        <Skeleton className="h-3 w-[65%]" />
      </div>

    </div>
  );
}


// Main homepage skeleton
export default function HomePageSkeletonLoader() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="
        relative isolate flex min-h-dvh
        flex-col overflow-hidden
        bg-[#07191E]
      "
    >
      <span className="sr-only">
        Loading Secret Docs workspace...
      </span>

    
     


      {/* Background grid */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          -z-10 opacity-25
          [background-image:linear-gradient(to_right,#234047_1px,transparent_1px),linear-gradient(to_bottom,#234047_1px,transparent_1px)]
          [background-size:48px_48px]
          [mask-image:linear-gradient(to_bottom,black,transparent_80%)]
        "
      />


      {/* Background glow */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-40 -top-40 -z-10
          h-[550px] w-[550px]
          rounded-full bg-[#2DD4BF]/5
          blur-[140px]
        "
      />


      {/* ================= NAVBAR ================= */}

      <header className="border-b border-[#234047]/70">

        <div
          className="
            mx-auto flex max-w-[1440px]
            items-center justify-between gap-3
            px-4 py-4 sm:px-8 lg:px-12
          "
        >
          <div className="flex items-center gap-3">

            <Skeleton
              className="
                h-10 w-10 shrink-0 rounded-xl
                sm:h-11 sm:w-11
              "
            />

            <div className="space-y-2">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="hidden h-2 w-36 sm:block" />
            </div>

          </div>

          <div className="flex items-center gap-3">
            <Skeleton className="hidden h-10 w-20 sm:block" />
            <Skeleton className="h-10 w-24 sm:w-32" />
          </div>

        </div>

      </header>


      {/* ================= HERO SECTION ================= */}

      <main className="flex flex-1 flex-col">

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

          {/* Left hero skeleton */}
          <div className="min-w-0">

            {/* AI badge */}
            <Skeleton
              className="
                mb-6 h-8 w-[85%] max-w-72
                rounded-full
              "
            />


            {/* Main heading */}
            <div className="space-y-3">

              <Skeleton
                className="
                  h-[clamp(2.5rem,5vw,4.8rem)]
                  w-[85%] rounded-xl
                "
              />

              <Skeleton
                className="
                  h-[clamp(2.5rem,5vw,4.8rem)]
                  w-[60%] rounded-xl
                "
              />

              <Skeleton
                className="
                  h-[clamp(2.5rem,5vw,4.8rem)]
                  w-[90%] rounded-xl
                "
              />

            </div>


            {/* Description */}
            <div className="mt-6 max-w-xl space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[95%]" />
              <Skeleton className="h-4 w-[85%]" />
              <Skeleton className="h-4 w-[55%]" />
            </div>


            {/* Authentication buttons */}
            <div
              className="
                mt-8 flex flex-col gap-3
                min-[480px]:flex-row sm:mt-10
              "
            >
              <Skeleton
                className="
                  h-12 w-full rounded-xl
                  min-[480px]:w-56
                "
              />

              <Skeleton
                className="
                  h-12 w-full rounded-xl
                  min-[480px]:w-36
                "
              />

            </div>


            {/* Supporting information */}
            <div className="mt-8 flex flex-wrap gap-4">

              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-3 w-36" />
              </div>

              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-3 w-28" />
              </div>

            </div>


            {/* Supported data types */}
            <div
              className="
                mt-9 flex flex-wrap gap-2
                border-t border-[#234047]/70 pt-6
              "
            >
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-32" />
            </div>

          </div>


          {/* Right chatbot skeleton */}
          <ChatSkeleton />

        </section>


        {/* ================= FEATURES ================= */}

        <section
          className="
            mx-auto w-full max-w-[1440px]
            px-4 pb-16 sm:px-8
            lg:px-12 lg:pb-24
          "
        >

          <div
            className="
              mb-8 border-t border-[#234047]/70
              pt-10 sm:mb-10 sm:pt-14
            "
          >
            <Skeleton className="h-3 w-44" />

            <Skeleton
              className="
                mt-4 h-8 w-full max-w-xl
                sm:h-10
              "
            />

            <div className="mt-4 max-w-2xl space-y-3">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-[70%]" />
            </div>

          </div>

          <div
            className="
              grid grid-cols-1 gap-4
              sm:grid-cols-2 xl:grid-cols-4
              lg:gap-6
            "
          >
            {Array.from({ length: 4 }).map((_, index) => (
              <FeatureCardSkeleton key={index} />
            ))}
          </div>

        </section>

      </main>

    </div>
  );
}
