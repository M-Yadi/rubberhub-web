"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

export default function TopBar() {
    // Hooks: called unconditionally
    const [mounted, setMounted] = useState(false);
    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState<string | null>(null);
    const [displayName, setDisplayName] = useState<string | null>(null);

    // Mark mounted (prevents hydration mismatch by hiding UI until true)
    useEffect(() => {
        setMounted(true);
    }, []);

    // Watch auth state
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (u) => {
            setEmail(u?.email ?? null);
            setDisplayName(u?.displayName ?? null);
        });
        return () => unsub();
    }, []);

    // ESC to close
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    // Lock body scroll when drawer open
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
    }, [open]);

    return (
        <>
            {/* Render nothing until mounted to avoid hydration mismatch */}
            {mounted && (
                <>
                    {/* Top bar (no title text) */}
                    <div className="fixed top-0 right-0 z-[60] h-12 w-full bg-black/40 backdrop-blur-sm border-b border-white/10">
                        {/* absolute button pinned to top-right */}
                        <button
                            aria-label="باز کردن منو"
                            onClick={() => setOpen(true)}
                            className="absolute right-2 top-2 rounded-xl border border-white/10 bg-white/10 hover:bg-white/15 px-3 py-2 text-white"
                        >
                            <span className="block w-5 h-0.5 bg-white mb-1" />
                            <span className="block w-5 h-0.5 bg-white mb-1" />
                            <span className="block w-5 h-0.5 bg-white" />
                        </button>
                    </div>

                    {/* Overlay */}
                    {open && (
                        <div
                            className="fixed inset-0 z-[65] bg-black/60"
                            onClick={() => setOpen(false)}
                            aria-hidden="true"
                        />
                    )}

                    {/* Drawer (from right) */}
                    <nav
                        className={`fixed top-0 right-0 z-[70] h-full w-72 max-w-[80%] bg-neutral-900 border-l border-white/10 transform transition-transform ${open ? "translate-x-0" : "translate-x-full"
                            }`}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="h-12 flex items-center justify-between px-3 border-b border-white/10">
                            <span className="text-white font-semibold">منو</span>
                            <button
                                onClick={() => setOpen(false)}
                                className="rounded-lg border border-white/10 bg-white/10 hover:bg-white/15 px-2 py-1 text-sm text-white"
                                aria-label="بستن منو"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-3 text-white space-y-1">
                            {/* عمومی */}
                            <p className="text-xs text-gray-300 mt-2 mb-1">عمومی</p>
                            <MenuLink href="/" onClick={() => setOpen(false)}>صفحه اصلی</MenuLink>

                            {/* مشتری */}
                            <p className="text-xs text-gray-300 mt-3 mb-1">مشتری</p>
                            <MenuLink href="/customer" onClick={() => setOpen(false)}>داشبورد مشتری</MenuLink>
                            <MenuLink href="/customer/new-request" onClick={() => setOpen(false)}>+ ثبت درخواست جدید</MenuLink>
                            <MenuLink href="/customer/my-requests" onClick={() => setOpen(false)}>درخواست‌های من</MenuLink>

                            {/* مهندس */}
                            <p className="text-xs text-gray-300 mt-3 mb-1">مهندس</p>
                            <MenuLink href="/engineer" onClick={() => setOpen(false)}>پروژه‌های طراحی (باز)</MenuLink>
                            <MenuLink href="/engineer/dashboard" onClick={() => setOpen(false)}>داشبورد پروژه‌های من</MenuLink>

                            {/* شرکت */}
                            <p className="text-xs text-gray-300 mt-3 mb-1">شرکت</p>
                            <MenuLink href="/company" onClick={() => setOpen(false)}>فهرست شرکت‌ها / افزودن شرکت</MenuLink>
                            <MenuLink href="/company/dashboard" onClick={() => setOpen(false)}>داشبورد پروژه‌های تولید</MenuLink>

                            <hr className="border-white/10 my-3" />

                            {/* Auth section at bottom */}
                            {email ? (
                                <div className="space-y-2">
                                    <p className="text-xs text-gray-300">
                                        وارد شده: {displayName || email}
                                    </p>
                                    <button
                                        onClick={async () => {
                                            await signOut(auth);
                                            setOpen(false);
                                        }}
                                        className="w-full rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 text-left"
                                    >
                                        خروج
                                    </button>
                                </div>
                            ) : (
                                <MenuLink href="/auth" onClick={() => setOpen(false)}>
                                    ورود / ثبت نام
                                </MenuLink>
                            )}
                        </div>
                    </nav>

                    {/* spacer so content isn't hidden behind the bar */}
                    <div className="h-12" />
                </>
            )}
        </>
    );
}

function MenuLink({
    href,
    children,
    onClick,
}: {
    href: string;
    children: React.ReactNode;
    onClick?: () => void;
}) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className="block rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2"
        >
            {children}
        </Link>
    );
}
