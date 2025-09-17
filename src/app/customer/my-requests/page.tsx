"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { db, auth } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

type ServiceType = "DESIGN" | "MANUFACTURE" | "BOTH";
type Status = "open" | "in-progress" | "design-complete" | "in-production" | "done";

type RequestFS = {
  title: string;
  serviceType: ServiceType;
  status: Status;
  customerUid: string;
  createdAt?: Timestamp;
};
type Request = {
  id: string;
  title: string;
  serviceType: ServiceType;
  status: Status;
  createdAtMs?: number;
};

type AvailabilityFS = {
  requestId: string;
  responderUid: string;
  leadTimeDays: number;
  priceAmount: number;
  priceCurrency: string;
  note?: string | null;
};
type Availability = AvailabilityFS & { id: string };

export default function MyRequests() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [offers, setOffers] = useState<Record<string, Availability[]>>({});
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  // Load my requests
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const qReq = query(collection(db, "requests"), where("customerUid", "==", uid));

    const unsub = onSnapshot(qReq, async (snap) => {
      const reqs: Request[] = [];
      const reqIds: string[] = [];

      snap.forEach((docSnap) => {
        const d = docSnap.data() as RequestFS;
        const createdAtMs = d.createdAt ? d.createdAt.toMillis() : 0;
        reqs.push({
          id: docSnap.id,
          title: d.title,
          serviceType: d.serviceType,
          status: d.status,
          createdAtMs,
        });
        reqIds.push(docSnap.id);
      });

      reqs.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      setRequests(reqs);

      // Load offers
      const offersMap: Record<string, Availability[]> = {};
      if (reqIds.length > 0) {
        for (let i = 0; i < reqIds.length; i += 10) {
          const chunk = reqIds.slice(i, i + 10);
          const qAv = query(collection(db, "availability"), where("requestId", "in", chunk));
          const snapAv = await getDocs(qAv);
          snapAv.forEach((docSnap) => {
            const d = docSnap.data() as AvailabilityFS;
            const av: Availability = { id: docSnap.id, ...d };
            if (!offersMap[d.requestId]) offersMap[d.requestId] = [];
            offersMap[d.requestId].push(av);
          });
        }
      }
      setOffers(offersMap);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const acceptOffer = async (requestId: string, o: Availability) => {
    try {
      setAcceptingId(o.id);
      await updateDoc(doc(db, "requests", requestId), {
        status: "in-progress",
        assignedEngineerUid: o.responderUid,
        acceptedOffer: {
          offerId: o.id,
          leadTimeDays: o.leadTimeDays,
          priceAmount: o.priceAmount,
          priceCurrency: o.priceCurrency,
          note: o.note ?? null,
        },
        acceptedAt: serverTimestamp(),
      });
      alert("پیشنهاد پذیرفته شد ✅");
    } catch (e) {
      console.error(e);
      alert("خطا در پذیرش پیشنهاد");
    } finally {
      setAcceptingId(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen p-6 text-white">
        <div>در حال بارگذاری…</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <h2 className="text-2xl font-bold">درخواست‌های من</h2>

        {requests.length === 0 && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            شما هنوز درخواستی ثبت نکرده‌اید.
          </div>
        )}

        {requests.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3"
          >
            <h3 className="font-semibold">{r.title}</h3>
            <p className="text-sm text-gray-300">
              نوع خدمت: {r.serviceType} — وضعیت: {r.status}
            </p>

            {/* 🔗 W3.11: link to detail page */}
            <Link
              href={`/customer/request/${r.id}`}
              className="text-xs underline text-gray-300"
            >
              مشاهده جزئیات
            </Link>

            <div className="space-y-2">
              {offers[r.id]?.length ? (
                offers[r.id].map((o) => {
                  const disabled = r.status !== "open";
                  return (
                    <div
                      key={o.id}
                      className="rounded-lg border border-white/10 bg-black/30 p-3 text-sm"
                    >
                      <p>
                        زمان تحویل: <strong>{o.leadTimeDays} روز</strong>
                      </p>
                      <p>
                        قیمت:{" "}
                        <strong>
                          {o.priceAmount.toLocaleString()} {o.priceCurrency}
                        </strong>
                      </p>
                      {o.note && <p>توضیح: {o.note}</p>}

                      <div className="mt-2">
                        <button
                          disabled={disabled || acceptingId === o.id}
                          onClick={() => acceptOffer(r.id, o)}
                          className={`rounded-xl px-3 py-2 text-sm border ${
                            disabled
                              ? "border-white/10 text-gray-400"
                              : "border-green-500/50 bg-white/10 hover:bg-white/15"
                          }`}
                        >
                          {acceptingId === o.id ? "در حال پذیرش..." : "قبول پیشنهاد"}
                        </button>
                        {r.status !== "open" && (
                          <span className="ml-2 text-xs text-gray-400">
                            (این درخواست دیگر باز نیست)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-400 text-sm">
                  هنوز پیشنهادی از مهندسین دریافت نشده است.
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
