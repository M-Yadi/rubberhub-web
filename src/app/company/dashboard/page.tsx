"use client";

import { useEffect, useMemo, useState } from "react";
import { db, auth } from "@/lib/firebase";
import {
    collection,
    query,
    where,
    onSnapshot,
    updateDoc,
    doc,
    serverTimestamp,
} from "firebase/firestore";

type ServiceType = "DESIGN" | "MANUFACTURE" | "BOTH";
type Status =
    | "open"
    | "in-progress"        // after customer accepts engineer offer
    | "design-complete"    // engineer marked done
    | "in-production"      // company claimed
    | "done";              // finished manufacturing

type RequestFirestore = {
    title: string;
    serviceType: ServiceType;
    status: Status;
    customerUid: string;
    assignedEngineerUid?: string;
    assignedCompanyUid?: string;
};

type RequestDoc = RequestFirestore & { id: string };

export default function CompanyDashboard() {
    const [all, setAll] = useState<RequestDoc[]>([]);
    const [loading, setLoading] = useState(true);
    const [claimingId, setClaimingId] = useState<string | null>(null);
    const [finishingId, setFinishingId] = useState<string | null>(null);

    const myUid = auth.currentUser?.uid ?? null;

    // Strategy to avoid composite index prompts:
    //   Use a single filter on "status in (...)" and do the serviceType filtering on the client.
    //   (One "in" filter typically doesn't require a composite index by itself.)
    useEffect(() => {
        const q = query(
            collection(db, "requests"),
            where("status", "in", ["open", "design-complete", "in-production"] as Status[])
        );

        const unsub = onSnapshot(q, (snap) => {
            const items: RequestDoc[] = [];
            snap.forEach((s) => {
                const d = s.data() as RequestFirestore;
                items.push({
                    id: s.id,
                    title: d.title,
                    serviceType: d.serviceType,
                    status: d.status,
                    customerUid: d.customerUid,
                    assignedEngineerUid: d.assignedEngineerUid,
                    assignedCompanyUid: d.assignedCompanyUid,
                });
            });
            setAll(items);
            setLoading(false);
        });

        return () => unsub();
    }, []);

    // Derived lists
    const availableForManufacturing = useMemo(
        () =>
            all.filter(
                (r) =>
                    (r.serviceType === "MANUFACTURE" || r.serviceType === "BOTH") &&
                    (r.status === "open" || r.status === "design-complete") &&
                    !r.assignedCompanyUid
            ),
        [all]
    );

    const myProductionProjects = useMemo(
        () =>
            all.filter(
                (r) =>
                    r.assignedCompanyUid === myUid &&
                    (r.status === "in-production" || r.status === "design-complete" || r.status === "open")
            ),
        [all, myUid]
    );

    async function claimProject(r: RequestDoc) {
        if (!myUid) {
            alert("لطفاً ابتدا وارد شوید");
            return;
        }
        setClaimingId(r.id);
        try {
            await updateDoc(doc(db, "requests", r.id), {
                assignedCompanyUid: myUid,
                status: "in-production",
                companyClaimedAt: serverTimestamp(),
            });
            alert("پروژه به شرکت شما اختصاص یافت ✅");
        } catch (e) {
            console.error(e);
            alert("خطا در اختصاص پروژه");
        } finally {
            setClaimingId(null);
        }
    }

    async function markManufactured(r: RequestDoc) {
        setFinishingId(r.id);
        try {
            await updateDoc(doc(db, "requests", r.id), {
                status: "done",
                producedAt: serverTimestamp(),
            });
            alert("پروژه به وضعیت «تکمیل تولید» تغییر یافت ✅");
        } catch (e) {
            console.error(e);
            alert("خطا در ثبت تکمیل تولید");
        } finally {
            setFinishingId(null);
        }
    }

    return (
        <main className="min-h-screen p-6 text-white">
            <div className="mx-auto max-w-3xl space-y-8">
                <h2 className="text-2xl font-bold">داشبورد شرکت</h2>

                {/* Available projects */}
                <section>
                    <h3 className="text-xl font-semibold mb-2">پروژه‌های آماده برای تولید</h3>
                    <p className="text-sm text-gray-300 mb-3">
                        پروژه‌هایی که به تولید نیاز دارند و هنوز به شرکتی اختصاص نیافته‌اند.
                    </p>

                    {loading ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                            در حال بارگذاری…
                        </div>
                    ) : availableForManufacturing.length === 0 ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-gray-400">
                            پروژه‌ی آماده‌ای برای تولید موجود نیست.
                        </div>
                    ) : (
                        availableForManufacturing.map((r) => (
                            <div
                                key={r.id}
                                className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2"
                            >
                                <h4 className="font-semibold">{r.title}</h4>
                                <p className="text-sm text-gray-300">
                                    نوع خدمت: {r.serviceType} — وضعیت: {r.status}
                                </p>
                                <button
                                    onClick={() => claimProject(r)}
                                    disabled={claimingId === r.id}
                                    className="rounded-xl border border-red-500/50 bg-white/10 hover:bg-white/15 px-3 py-2 text-sm"
                                >
                                    {claimingId === r.id ? "در حال ثبت..." : "اختصاص پروژه به شرکت من"}
                                </button>
                            </div>
                        ))
                    )}
                </section>

                <hr className="border-white/10" />

                {/* My production projects */}
                <section>
                    <h3 className="text-xl font-semibold mb-2">پروژه‌های تولیدی من</h3>
                    <p className="text-sm text-gray-300 mb-3">
                        پروژه‌هایی که به شرکت شما اختصاص یافته‌اند.
                    </p>

                    {loading ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                            در حال بارگذاری…
                        </div>
                    ) : myProductionProjects.length === 0 ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-gray-400">
                            هنوز پروژه‌ی تولیدی فعال ندارید.
                        </div>
                    ) : (
                        myProductionProjects.map((r) => (
                            <div
                                key={r.id}
                                className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2"
                            >
                                <h4 className="font-semibold">{r.title}</h4>
                                <p className="text-sm text-gray-300">
                                    وضعیت: {r.status} — نوع خدمت: {r.serviceType}
                                </p>

                                {r.status !== "done" ? (
                                    <button
                                        onClick={() => markManufactured(r)}
                                        disabled={finishingId === r.id}
                                        className="rounded-xl border border-green-500/50 bg-white/10 hover:bg-white/15 px-3 py-2 text-sm"
                                    >
                                        {finishingId === r.id ? "در حال ثبت..." : "ثبت پایان تولید"}
                                    </button>
                                ) : (
                                    <span className="text-xs text-green-400">تکمیل شده ✅</span>
                                )}
                            </div>
                        ))
                    )}
                </section>
            </div>
        </main>
    );
}
