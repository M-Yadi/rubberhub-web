"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

type AcceptedOffer = {
    offerId: string;
    leadTimeDays: number;
    priceAmount: number;
    priceCurrency: string;
    note?: string | null;
};

type RequestDoc = {
    title: string;
    serviceType: "DESIGN" | "MANUFACTURE" | "BOTH";
    status: string;
    customerUid: string;
    assignedEngineerUid?: string;
    assignedCompanyUid?: string;
    acceptedOffer?: AcceptedOffer;
    createdAt?: { seconds: number; nanoseconds: number };
    producedAt?: { seconds: number; nanoseconds: number };
};

export default function RequestDetail() {
    const params = useParams();
    const requestId = params?.id as string;

    const [req, setReq] = useState<RequestDoc | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            if (!requestId) return;
            const ref = doc(db, "requests", requestId);
            const snap = await getDoc(ref);
            if (snap.exists()) {
                setReq(snap.data() as RequestDoc);
            }
            setLoading(false);
        }
        load();
    }, [requestId]);

    if (loading) {
        return (
            <main className="min-h-screen p-6 text-white">
                <div>در حال بارگذاری…</div>
            </main>
        );
    }

    if (!req) {
        return (
            <main className="min-h-screen p-6 text-white">
                <div>درخواستی یافت نشد</div>
            </main>
        );
    }

    return (
        <main className="min-h-screen p-6 text-white">
            <div className="mx-auto max-w-2xl space-y-6">
                <h2 className="text-2xl font-bold">{req.title}</h2>
                <p className="text-sm text-gray-300">
                    نوع خدمت: {req.serviceType} — وضعیت: {req.status}
                </p>

                {req.acceptedOffer && (
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                        <h3 className="font-semibold mb-2">پیشنهاد پذیرفته‌شده</h3>
                        <p>
                            زمان تحویل: <strong>{req.acceptedOffer.leadTimeDays} روز</strong>
                        </p>
                        <p>
                            قیمت:{" "}
                            <strong>
                                {req.acceptedOffer.priceAmount.toLocaleString()}{" "}
                                {req.acceptedOffer.priceCurrency}
                            </strong>
                        </p>
                        {req.acceptedOffer.note && <p>توضیح: {req.acceptedOffer.note}</p>}
                    </div>
                )}

                <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
                    <h3 className="font-semibold">اطلاعات مهندس</h3>
                    {req.assignedEngineerUid ? (
                        <p className="text-sm">مهندس اختصاص یافته: {req.assignedEngineerUid}</p>
                    ) : (
                        <p className="text-sm text-gray-400">هنوز مهندسی اختصاص نیافته</p>
                    )}
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
                    <h3 className="font-semibold">اطلاعات شرکت</h3>
                    {req.assignedCompanyUid ? (
                        <p className="text-sm">شرکت اختصاص یافته: {req.assignedCompanyUid}</p>
                    ) : (
                        <p className="text-sm text-gray-400">هنوز شرکتی اختصاص نیافته</p>
                    )}
                </div>

                {req.producedAt && (
                    <div className="rounded-xl border border-green-500/50 bg-green-500/10 p-4">
                        <h3 className="font-semibold">وضعیت تولید</h3>
                        <p className="text-sm text-green-300">این پروژه تکمیل و تحویل داده شد ✅</p>
                    </div>
                )}
            </div>
        </main>
    );
}
