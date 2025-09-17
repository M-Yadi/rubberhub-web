"use client";

import { useEffect, useState } from "react";
import { db, storage, auth } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function NewRequestPage() {
    // ✅ render-after-mount to avoid hydration mismatch (extensions inject attrs)
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const [title, setTitle] = useState("");
    const [serviceType, setServiceType] = useState<"DESIGN" | "MANUFACTURE" | "BOTH">("DESIGN");
    const [materials, setMaterials] = useState("");
    const [quantity, setQuantity] = useState<number | null>(null);
    const [files, setFiles] = useState<FileList | null>(null);

    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState("");

    async function handleSubmit() {
        if (!title) {
            setMsg("عنوان الزامی است");
            return;
        }
        const user = auth.currentUser;
        if (!user) {
            setMsg("برای ثبت درخواست ابتدا وارد شوید");
            return;
        }

        setLoading(true);
        setMsg("");

        try {
            let fileUrls: string[] = [];
            if (files && files.length > 0) {
                const uploads = Array.from(files).map(async (file) => {
                    const storageRef = ref(storage, `requests/${user.uid}/${Date.now()}_${file.name}`);
                    await uploadBytes(storageRef, file);
                    return await getDownloadURL(storageRef);
                });
                fileUrls = await Promise.all(uploads);
            }

            await addDoc(collection(db, "requests"), {
                title,
                serviceType,
                materialsWanted: materials ? materials.split(",").map((s) => s.trim()).filter(Boolean) : [],
                quantity,
                customerUid: user.uid,
                status: "open",
                createdAt: serverTimestamp(),
                files: fileUrls, // save file URLs
            });

            setMsg("درخواست ثبت شد ✅");
            setTitle("");
            setServiceType("DESIGN");
            setMaterials("");
            setQuantity(null);
            setFiles(null);
        } catch (e: unknown) {
            console.error(e);
            setMsg("خطا در ثبت درخواست");
        } finally {
            setLoading(false);
        }
    }

    // Don’t SSR the form UI to avoid extension-injected attributes mismatch
    if (!mounted) {
        return <main className="min-h-screen p-6 text-white" />;
    }

    return (
        <main className="min-h-screen p-6 text-white" suppressHydrationWarning>
            <div className="mx-auto max-w-xl space-y-5">
                <h2 className="text-2xl font-bold">ثبت درخواست جدید</h2>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-4">
                    <div>
                        <label className="block text-sm mb-1">عنوان</label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            autoComplete="off"
                            className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none"
                            placeholder="مثلاً: طراحی قالب لاستیکی"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">نوع خدمت</label>
                        <select
                            value={serviceType}
                            onChange={(e) =>
                                setServiceType(e.target.value as "DESIGN" | "MANUFACTURE" | "BOTH")
                            }
                            className="w-full rounded-xl bg-neutral-800 text-white border border-white/10 p-3 outline-none"
                        >
                            <option value="DESIGN" className="bg-neutral-800 text-white">طراحی</option>
                            <option value="MANUFACTURE" className="bg-neutral-800 text-white">تولید</option>
                            <option value="BOTH" className="bg-neutral-800 text-white">طراحی + تولید</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm mb-1">مواد مورد نظر</label>
                        <input
                            value={materials}
                            onChange={(e) => setMaterials(e.target.value)}
                            autoComplete="off"
                            className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none"
                            placeholder="مثلاً: NBR, EPDM"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">تعداد</label>
                        <input
                            type="number"
                            value={quantity ?? ""}
                            onChange={(e) => setQuantity(e.target.value ? Number(e.target.value) : null)}
                            autoComplete="off"
                            className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none"
                            placeholder="مثلاً: 100"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">فایل‌ها (تصویر / PDF / CAD)</label>
                        <input
                            type="file"
                            multiple
                            onChange={(e) => setFiles(e.target.files)}
                            className="block w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-500/20 file:text-red-200 hover:file:bg-red-500/30"
                        />
                        <p className="text-xs text-gray-400 mt-1">
                            می‌توانید چند فایل انتخاب کنید. (تصاویر، PDF، یا فایل‌های CAD)
                        </p>
                    </div>

                    {msg && <div className="text-sm text-yellow-400">{msg}</div>}

                    <button
                        disabled={loading}
                        onClick={handleSubmit}
                        className="w-full rounded-2xl border border-red-500/50 bg-white/10 hover:bg-white/15 p-3 transition"
                    >
                        {loading ? "در حال ثبت…" : "ثبت درخواست"}
                    </button>
                </div>
            </div>
        </main>
    );
}
