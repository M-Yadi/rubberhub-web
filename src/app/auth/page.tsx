"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    updateProfile,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

type Role = "customer" | "engineer" | "company";

export default function AuthPage() {
    const router = useRouter();
    const [mode, setMode] = useState<"signin" | "signup">("signin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [role, setRole] = useState<Role>("customer");

    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (u) => {
            if (u) {
                // already logged in, for now just stay
            }
        });
        return () => unsub();
    }, []);

    async function handleSignUp() {
        setErr("");
        if (!email || !password || !displayName) {
            setErr("تمام فیلدها را پر کنید");
            return;
        }
        setLoading(true);
        try {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(cred.user, { displayName });

            await setDoc(doc(db, "users", cred.user.uid), {
                displayName,
                email,
                role,
                createdAt: serverTimestamp(),
            });

            // Redirect to role home
            if (role === "customer") router.push("/customer");
            else if (role === "engineer") router.push("/engineer");
            else router.push("/company");
        } catch (e: unknown) {
            if (e instanceof Error) setErr(e.message);
            else setErr("خطا در ثبت نام");
        } finally {
            setLoading(false);
        }
    }

    async function handleSignIn() {
        setErr("");
        if (!email || !password) {
            setErr("ایمیل و رمز عبور را وارد کنید");
            return;
        }
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.push("/");
        } catch (e: unknown) {
            if (e instanceof Error) setErr(e.message);
            else setErr("خطا در ورود");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen p-6 text-white">
            <div className="mx-auto w-full max-w-sm space-y-5">
                <h2 className="text-2xl font-bold">
                    {mode === "signin" ? "ورود" : "ثبت نام"}
                </h2>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
                    {mode === "signup" && (
                        <>
                            <div>
                                <label className="block text-sm mb-1">نام نمایشی</label>
                                <input
                                    className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    placeholder="مثلاً: رضا مرادی"
                                />
                            </div>

                            <div>
                                <label className="block text-sm mb-1">نقش</label>
                                <div className="flex gap-3 text-sm">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="role"
                                            checked={role === "customer"}
                                            onChange={() => setRole("customer")}
                                        />
                                        مشتری
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="role"
                                            checked={role === "engineer"}
                                            onChange={() => setRole("engineer")}
                                        />
                                        مهندس
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="role"
                                            checked={role === "company"}
                                            onChange={() => setRole("company")}
                                        />
                                        شرکت تولیدی
                                    </label>
                                </div>
                            </div>
                        </>
                    )}

                    <div>
                        <label className="block text-sm mb-1">ایمیل</label>
                        <input
                            className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none ltr"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">رمز عبور</label>
                        <input
                            type="password"
                            className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                    </div>

                    {err && (
                        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">
                            {err}
                        </div>
                    )}

                    <button
                        disabled={loading}
                        onClick={mode === "signin" ? handleSignIn : handleSignUp}
                        className="w-full rounded-2xl border border-red-500/50 bg-white/10 hover:bg-white/15 p-3 transition"
                    >
                        {loading
                            ? "در حال ارسال..."
                            : mode === "signin"
                                ? "ورود"
                                : "ثبت نام"}
                    </button>

                    <button
                        type="button"
                        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                        className="w-full text-center text-xs text-gray-300 underline mt-1"
                    >
                        {mode === "signin"
                            ? "هنوز حساب ندارید؟ ثبت نام"
                            : "قبلاً ثبت نام کرده‌اید؟ ورود"}
                    </button>
                </div>
            </div>
        </main>
    );
}
