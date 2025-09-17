"use client";

import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase";
import {
    collection,
    query,
    where,
    onSnapshot,
    updateDoc,
    doc,
} from "firebase/firestore";

type Request = {
    id: string;
    title: string;
    serviceType: string;
    status: string;
    customerUid: string;
    acceptedOffer?: {
        offerId: string;
        leadTimeDays: number;
        priceAmount: number;
        priceCurrency: string;
        note?: string | null;
    };
};

export default function EngineerDashboard() {
    const [assigned, setAssigned] = useState<Request[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    useEffect(() => {
        const uid = auth.currentUser?.uid;
        if (!uid) return;

        const q = query(
            collection(db, "requests"),
            where("assignedEngineerUid", "==", uid)
        );

        const unsub = onSnapshot(q, (snap) => {
            const items: Request[] = [];
            snap.forEach((docSnap) => {
                const d = docSnap.data() as Omit<Request, "id">;
                items.push({
                    id: docSnap.id,
                    ...d,
                });
            });
            setAssigned(items);
            setLoading(false);
        });

        return () => unsub();
    }, []);

    const markDesignDone = async (r: Request) => {
        try {
            setUpdatingId(r.id);
            await updateDoc(doc(db, "requests", r.id), {
                status: "design-complete",
            });
            alert("وضعیت به «طراحی تکمیل شد» تغییر یافت ✅");
        } catch (e) {
            console.error(e);
            alert("خطا در تغییر وضعیت");
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <main className="min-h-screen p-6 text-white">
            <div className="mx-auto max-w-3xl space-y-6">
                <h2 className="text-2xl font-bold">داشبورد مهندس</h2>

                {loading ? (
                    <div>در حال بارگذاری…</div>
                ) : assigned.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                        هنوز هیچ پروژه‌ای به شما محول نشده است.
                    </div>
                ) : (
                    assigned.map((r) => (
                        <div
                            key={r.id}
                            className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2"
                        >
                            <h3 className="font-semibold">{r.title}</h3>
                            <p className="text-sm text-gray-300">
                                نوع خدمت: {r.serviceType} — وضعیت: {r.status}
                            </p>
                            {r.acceptedOffer && (
                                <p className="text-sm text-gray-400">
                                    قیمت توافقی: {r.acceptedOffer.priceAmount.toLocaleString()}{" "}
                                    {r.acceptedOffer.priceCurrency}
                                </p>
                            )}
                            {r.status === "in-progress" && (
                                <button
                                    onClick={() => markDesignDone(r)}
                                    disabled={updatingId === r.id}
                                    className="rounded-xl border border-green-500/50 bg-white/10 hover:bg-white/15 px-3 py-2 text-sm"
                                >
                                    {updatingId === r.id ? "در حال ثبت..." : "ثبت پایان طراحی"}
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </main>
    );
}
