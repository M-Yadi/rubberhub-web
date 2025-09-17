"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase";
import {
    collection,
    onSnapshot,
    orderBy,
    query,
    addDoc,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore";

const PROCESSES = ["تزریق", "کامپرشن", "ترانسفر"] as const;
const MATERIALS = ["NBR", "EPDM", "FKM", "HNBR", "SBR", "VMQ"] as const;

type Profile = {
    companyName: string;
    city?: string;
    website?: string;
    logoUrl?: string;
    processes: string[];
    materials: string[];
    samples?: string[]; // URLs
    updatedAt?: Timestamp;
    ownerUid?: string | null; // who submitted (optional)
};
type ProfileWithId = Profile & { id: string };

export default function CompanyPage() {
    // --- list state ---
    const [companies, setCompanies] = useState<ProfileWithId[]>([]);
    const [loadingList, setLoadingList] = useState(true);

    // --- form state (create new entry every time) ---
    const [saving, setSaving] = useState(false);
    const [okMsg, setOkMsg] = useState("");

    const [form, setForm] = useState<Profile>({
        companyName: "",
        city: "",
        website: "",
        logoUrl: "",
        processes: [],
        materials: [],
        samples: [""],
    });

    // Load companies (live)
    useEffect(() => {
        const q = query(collection(db, "manufacturers"), orderBy("updatedAt", "desc"));
        const unsub = onSnapshot(q, (snap) => {
            const items: ProfileWithId[] = [];
            snap.forEach((docSnap) => {
                const data = docSnap.data() as Profile;
                items.push({ id: docSnap.id, ...data });
            });
            setCompanies(items);
            setLoadingList(false);
        });
        return () => unsub();
    }, []);

    // helpers
    function updateField<K extends keyof Profile>(k: K, v: Profile[K]) {
        setForm((p) => ({ ...p, [k]: v }));
    }
    function toggleInArray(k: "processes" | "materials", v: string) {
        setForm((p) => ({
            ...p,
            [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v],
        }));
    }
    function updateSample(i: number, val: string) {
        setForm((p) => {
            const next = [...(p.samples || [""])];
            next[i] = val;
            return { ...p, samples: next };
        });
    }
    function addSampleRow() {
        setForm((p) => ({ ...p, samples: [...(p.samples || []), ""] }));
    }
    function resetForm() {
        setForm({
            companyName: "",
            city: "",
            website: "",
            logoUrl: "",
            processes: [],
            materials: [],
            samples: [""],
        });
    }

    // CREATE (auto-ID) so previous companies are not overwritten
    const save = async () => {
        if (!form.companyName.trim()) {
            alert("نام شرکت را وارد کنید");
            return;
        }
        setSaving(true);
        setOkMsg("");
        try {
            await addDoc(collection(db, "manufacturers"), {
                companyName: form.companyName.trim(),
                city: form.city?.trim() || null,
                website: form.website?.trim() || null,
                logoUrl: form.logoUrl?.trim() || null,
                processes: form.processes,
                materials: form.materials,
                samples: (form.samples || []).map((s) => s.trim()).filter(Boolean),
                ownerUid: auth.currentUser?.uid ?? null,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            resetForm();
            setOkMsg("شرکت با موفقیت اضافه شد ✅");
        } catch (e) {
            console.error(e);
            alert("خطا در ذخیره شرکت");
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="min-h-screen p-6 text-white">
            <div className="mx-auto max-w-4xl space-y-8">
                {/* top actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Link
                        href="/company/dashboard"
                        className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-center hover:bg-white/10 transition"
                    >
                        داشبورد پروژه‌های تولید
                    </Link>
                    <Link
                        href="/customer"
                        className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-center hover:bg-white/10 transition"
                    >
                        برگشت به مشتری
                    </Link>
                </div>

                {/* Companies list */}
                <section suppressHydrationWarning>
                    <h2 className="text-2xl font-bold mb-2">شرکت‌های ثبت‌شده</h2>
                    <p className="text-sm text-gray-300 mb-4">
                        لیست شرکت‌هایی که اطلاعات خود را ثبت کرده‌اند.
                    </p>

                    {loadingList ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                            در حال بارگذاری…
                        </div>
                    ) : companies.length === 0 ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-gray-400">
                            هنوز شرکتی ثبت نشده است.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {companies.map((c) => (
                                <article
                                    key={c.id}
                                    className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-2"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-right">
                                            <h3 className="font-semibold">{c.companyName}</h3>
                                            <p className="text-xs text-gray-300">{c.city || "—"}</p>
                                        </div>
                                        {c.logoUrl ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={c.logoUrl}
                                                alt="لوگو"
                                                className="h-12 w-12 object-contain rounded bg-white/5 p-1 border border-white/10"
                                            />
                                        ) : null}
                                    </div>

                                    {c.processes?.length ? (
                                        <p className="text-sm text-gray-300">
                                            فرآیندها: {c.processes.join("، ")}
                                        </p>
                                    ) : null}
                                    {c.materials?.length ? (
                                        <p className="text-sm text-gray-300">
                                            مواد: {c.materials.join("، ")}
                                        </p>
                                    ) : null}

                                    <div className="flex gap-2 flex-wrap">
                                        {c.website ? (
                                            <a
                                                className="text-xs underline text-gray-200 ltr"
                                                href={c.website}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                وبسایت
                                            </a>
                                        ) : null}
                                        {c.samples?.slice(0, 2).map((s, i) => (
                                            <a
                                                key={i}
                                                className="text-xs underline text-gray-200 ltr"
                                                href={s}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                نمونه {i + 1}
                                            </a>
                                        ))}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* Divider */}
                <hr className="border-white/10" />

                {/* Join form (creates a new company entry) */}
                <section className="max-w-2xl ml-auto" suppressHydrationWarning>
                    <h2 className="text-2xl font-bold mb-2">افزودن شرکت جدید</h2>
                    <p className="text-sm text-gray-300 mb-4">
                        فرم زیر را پر کنید تا شرکت شما به لیست بالا اضافه شود.
                    </p>

                    <div className="space-y-4">
                        {/* Logo preview */}
                        {form.logoUrl ? (
                            <div className="flex justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={form.logoUrl}
                                    alt="لوگو"
                                    className="h-16 object-contain rounded bg-white/5 p-2 border border-white/10"
                                />
                            </div>
                        ) : null}

                        <div>
                            <label className="mb-1 block text-sm">نام شرکت</label>
                            <input
                                className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none"
                                value={form.companyName}
                                onChange={(e) => updateField("companyName", e.target.value)}
                                placeholder="مثلاً: صنایع لاستیک پارس"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block text-sm">شهر</label>
                                <input
                                    className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none"
                                    value={form.city || ""}
                                    onChange={(e) => updateField("city", e.target.value)}
                                    placeholder="تهران"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm">وبسایت</label>
                                <input
                                    className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none ltr"
                                    value={form.website || ""}
                                    onChange={(e) => updateField("website", e.target.value)}
                                    placeholder="https://example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm">آدرس لوگو (URL)</label>
                            <input
                                className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none ltr"
                                value={form.logoUrl || ""}
                                onChange={(e) => updateField("logoUrl", e.target.value)}
                                placeholder="https://…/logo.png"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm">فرآیندها</label>
                            <div className="flex flex-wrap gap-2">
                                {PROCESSES.map((p) => (
                                    <label key={p} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                                        <input
                                            type="checkbox"
                                            checked={form.processes.includes(p)}
                                            onChange={() => toggleInArray("processes", p)}
                                        />
                                        <span>{p}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm">مواد</label>
                            <div className="flex flex-wrap gap-2">
                                {MATERIALS.map((m) => (
                                    <label key={m} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                                        <input
                                            type="checkbox"
                                            checked={form.materials.includes(m)}
                                            onChange={() => toggleInArray("materials", m)}
                                        />
                                        <span>{m}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm">نمونه کارها (URL)</label>
                            <div className="space-y-2">
                                {(form.samples || []).map((s, i) => (
                                    <input
                                        key={i}
                                        className="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none ltr"
                                        value={s}
                                        onChange={(e) => updateSample(i, e.target.value)}
                                        placeholder="https://…/sample.jpg"
                                    />
                                ))}
                                <button
                                    type="button"
                                    onClick={addSampleRow}
                                    className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm"
                                >
                                    + افزودن لینک نمونه
                                </button>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={save}
                                disabled={saving}
                                className="flex-1 rounded-2xl border border-red-500/50 bg-white/10 hover:bg-white/15 p-3 transition"
                            >
                                {saving ? "در حال ذخیره..." : "افزودن شرکت"}
                            </button>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 p-3 transition"
                            >
                                پاک‌کردن فرم
                            </button>
                        </div>

                        {okMsg && (
                            <div className="rounded-xl border border-green-500/40 bg-green-500/10 p-3 text-sm">
                                {okMsg}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}
