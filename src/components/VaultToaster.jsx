"use client";

import { Toaster } from "sonner";

import {
    CircleCheck,
    CircleX,
    TriangleAlert,
    Info,
    LoaderCircle
} from "lucide-react";

export default function VaultToaster() {

    return (
        <Toaster
            theme="dark"
            position="bottom-right"
            closeButton
            expand={false}
            visibleToasts={3}
            duration={4000}
            offset={24}
            mobileOffset={16}

            icons={{
                success: <CircleCheck size={21} color="#2DD4BF" />,
                error: <CircleX size={21} color="#F87171" />,
                warning: <TriangleAlert size={21} color="#FBBF24" />,
                info: <Info size={21} color="#60A5FA" />,
                loading: (
                    <LoaderCircle
                        size={21}
                        className="animate-spin text-[#2DD4BF]"
                    />
                )
            }}

            toastOptions={{
                style: {
                    background: "#10282E",
                    border: "1px solid #234047",
                    color: "#F0FDFA",
                    borderRadius: "14px",
                    padding: "16px",
                    boxShadow: "0 12px 32px rgba(0,0,0,0.25)"
                },

                classNames: {
                    toast: "gap-3!",
                    title: "text-sm! font-semibold!",
                    description: "text-[#94B8BC]! text-xs!",
                    icon: "shrink-0!",
                    closeButton: "bg-[#17343B]! border-[#234047]! text-[#94B8BC]! hover:text-white!"
                }
            }}
        />
    );
}