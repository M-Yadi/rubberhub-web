import Link from "next/link";

export default function Home() {
    return (
        <main className="min-h-screen flex items-center justify-center p-6 text-white">
            <div className="w-full max-w-md space-y-6 text-center">
                <h1 className="text-3xl font-bold">به رابرهاب خوش آمدید</h1>
                <p className="text-sm text-gray-300">
                    نسخه نمایشی ساده: یک نقش انتخاب کنید.
                </p>

                <div className="grid grid-cols-1 gap-3">
                    <Link
                        href="/engineer"
                        className="w-full rounded-2xl border border-red-500/40 bg-white/5 backdrop-blur-sm p-4 hover:bg-white/10 transition"
                    >
                        مهندس طراح
                    </Link>
                    <Link
                        href="/company"
                        className="w-full rounded-2xl border border-red-500/40 bg-white/5 backdrop-blur-sm p-4 hover:bg-white/10 transition"
                    >
                        شرکت تولیدکننده
                    </Link>
                    <Link
                        href="/customer"
                        className="w-full rounded-2xl border border-red-500/40 bg-white/5 backdrop-blur-sm p-4 hover:bg-white/10 transition"
                    >
                        مشتری
                    </Link>
                </div>
            </div>
        </main>
    );
}
