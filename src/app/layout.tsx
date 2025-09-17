import type { Metadata } from "next";
import "./globals.css";
import BgPattern from "@/components/BgPattern";
import FirebaseInit from "@/components/FirebaseInit";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
    title: "رابرهاب",
    description: "پلتفرم طراحی و تولید قطعات لاستیکی",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="fa" dir="rtl">
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </head>
            <body suppressHydrationWarning>
                <BgPattern />
                <FirebaseInit />
                <TopBar />
                {children}
            </body>
        </html>
    );
}
