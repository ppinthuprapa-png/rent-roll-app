import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Commercial Property Rent Roll",
    description: "Rent Roll Management System",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-slate-50 text-slate-900 font-sans">
                {children}
            </body>
        </html>
    );
}
