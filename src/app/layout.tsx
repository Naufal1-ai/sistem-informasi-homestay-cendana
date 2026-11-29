import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Homestay Cendana — Kota Sawahlunto",
  description:
    "Sistem Informasi Reservasi dan Manajemen Homestay Cendana Kota Sawahlunto",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
