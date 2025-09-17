import Link from "next/link";

export default function CustomerHome() {
    return (
        <main className="min-h-screen p-6 text-white">
            <div className="mx-auto max-w-md space-y-4">
                <h2 className="text-2xl font-bold">داشبورد مشتری</h2>
                <p className="text-sm text-gray-300">
                    اینجا می‌توانید درخواست جدید ثبت کنید یا درخواست‌های قبلی‌تان را ببینید.
                </p>

                <div className="grid grid-cols-1 gap-3">
                    <Link
                        href="/customer/new-request"
                        className="w-full rounded-2xl border border-red-500/40 bg-white/5 p-3 text-center hover:bg-white/10 transition"
                    >
                        + ثبت درخواست جدید
                    </Link>

                    <Link
                        href="/customer/my-requests"
                        className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-center hover:bg-white/10 transition"
                    >
                        درخواست‌های من
                    </Link>
                </div>
            </div>
        </main>
    );
}
