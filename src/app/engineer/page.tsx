"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase";
import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    addDoc,
    serverTimestamp,
} from "firebase/firestore";

type Request = {
    id: string;
    title: string;
    serviceType: "DESIGN" | "MANUFACTURE" | "BOTH";
    materialsWanted: string[];
    quantity?: number | null;
};

export default function EngineerHome() {
    const [requests, setRequests] = useState<Request[]>([]);
    const [openFormId, setOpenFormId] = useState<string | null>(null);
    const [leadDays, setLeadDays] = useState<string>(""); // روز
    const [price, setPrice] = useState<string>("");       // قیمت
    const [currency, setCurrency] = useState<string>("IRR");
    const [note, setNote] = useState<string>("");
    const [submitting, setSubmitting] = useState(false);

    // فقط درخواست‌های باز که به طراحی نیاز دارند (DESIGN یا BOTH)
    useEffect(() => {
        const q = query(
            collection(db, "requests"),
            where("status", "==", "open"),
            where("serviceType", "in", ["DESIGN", "BOTH"]),
            orderBy("createdAt", "desc")
        );

        const unsub = onSnapshot(q, (snapshot) => {
            const list: Request[] = [];
            type RequestDoc = {
                title: string;
                serviceType: "DESIGN" | "MANUFACTURE" | "BOTH";
                materialsWanted?: string[];
                quantity?: number | null;
            };

            snapshot.forEach((doc) => {
                const d = doc.data() as RequestDoc;
                list.push({
                    id: doc.id,
                    title: d.title,
                    serviceType: d.serviceType,
                    materialsWanted: d.materialsWanted ?? [],
                    quantity: d.quantity ?? null,
                });
            });
            setRequests(list);
        });

        return () => unsub();
    }, []);

    const openForm = (id: string) => {
        setOpenFormId(id);
        setLeadDays("");
        setPrice("");
        setCurrency("IRR");
        setNote("");
    };

    const submitAvailability = async (requestId: string) => {
        if (!leadDays || !price) {
            alert("لطفاً زمان تحویل (روز) و قیمت را وارد کنید");
            return;
        }
        setSubmitting(true);
        try {
            const uid = auth.currentUser?.uid ?? "anon";
            await addDoc(collection(db, "availability"), {
                requestId,
                responderUid: uid,
                responderRole: "engineer",
                leadTimeDays: Number(leadDays),
                priceAmount: Number(price),
                priceCurrency: currency,
                note: note || null,
                createdAt: serverTimestamp(),
            });
            setOpenFormId(null);
            setLeadDays("");
            setPrice("");
            setCurrency("IRR");
            setNote("");
            alert("در دسترس بودن شما ثبت شد ✅");
        } catch (e) {
            console.error(e);
            alert("ثبت ناموفق بود");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen p-6 text-white">
            <div className="mx-auto max-w-md space-y-5">
                <h2 className="text-2xl font-bold">درخواست‌های طراحی (باز)</h2>
                <p className="text-sm text-gray-300">
                    فقط درخواست‌هایی که به <strong>طراحی</strong> نیاز دارند نمایش داده می‌شوند
                </p>

                {/* NEW: link to engineer dashboard */}
                <div className="grid grid-cols-1 gap-3">
                    <Link
                        href="/engineer/dashboard"
                        className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-center hover:bg-white/10 transition"
                    >
                        داشبورد پروژه‌های من
                    </Link>
                </div>

                {requests.length === 0 && (
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-gray-400">
                        در حال حاضر هیچ درخواستی وجود ندارد
                    </div>
                )}

                <div className="space-y-3">
                    {requests.map((r) => (
                        <div
                            key={r.id}
                            className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1 text-right">
                                    <h3 className="font-semibold">{r.title}</h3>
                                    <p className="text-sm text-gray-300">
                                        نوع خدمت: {r.serviceType === "BOTH" ? "طراحی + تولید" : "طراحی"}
                                    </p>
                                    {r.materialsWanted?.length > 0 && (
                                        <p className="text-sm text-gray-300">
                                            متریال: {r.materialsWanted.join("، ")}
                                        </p>
                                    )}
                                    {r.quantity ? (
                                        <p className="text-sm text-gray-300">تیراژ: {r.quantity}</p>
                                    ) : null}
                                </div>

                                <button
                                    className="rounded-xl border border-red-500/50 bg-white/10 hover:bg-white/15 px-3 py-2 text-sm"
                                    onClick={() => openForm(r.id)}
                                >
                                    در دسترس هستم
                                </button>
                            </div>

                            {/* فرم اعلام آمادگی (داخل همان کارت) */}
                            {openFormId === r.id && (
                                <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 space-y-3 text-right">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs text-gray-300 mb-1">
                                                زمان تحویل (روز)
                                            </label>
                                            <input
                                                value={leadDays}
                                                onChange={(e) => setLeadDays(e.target.value.replace(/\D/g, ""))}
                                                className="w-full rounded-lg bg-white/5 border border-white/10 p-2 outline-none"
                                                placeholder="مثلاً 7"
                                                inputMode="numeric"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-300 mb-1">
                                                قیمت
                                            </label>
                                            <input
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
                                                className="w-full rounded-lg bg-white/5 border border-white/10 p-2 outline-none"
                                                placeholder="مثلاً 2500000"
                                                inputMode="numeric"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-300 mb-1">
                                                واحد پول
                                            </label>
                                            <select
                                                value={currency}
                                                onChange={(e) => setCurrency(e.target.value)}
                                                className="w-full rounded-lg bg-white/5 border border-white/10 p-2 outline-none"
                                            >
                                                <option value="IRR">﷼ ریال</option>
                                                <option value="USD">$ دلار</option>
                                                <option value="EUR">€ یورو</option>
                                            </select>
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-xs text-gray-300 mb-1">
                                                توضیح (اختیاری)
                                            </label>
                                            <input
                                                value={note}
                                                onChange={(e) => setNote(e.target.value)}
                                                className="w-full rounded-lg bg-white/5 border border-white/10 p-2 outline-none"
                                                placeholder="توضیح کوتاه درباره روش یا شرایط"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            disabled={submitting}
                                            onClick={() => submitAvailability(r.id)}
                                            className="rounded-xl border border-green-500/50 bg-white/10 hover:bg-white/15 px-3 py-2 text-sm"
                                        >
                                            {submitting ? "در حال ارسال..." : "ارسال"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setOpenFormId(null)}
                                            className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm"
                                        >
                                            انصراف
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
