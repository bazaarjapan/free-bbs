import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "./_components/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "お知らせ掲示板",
  description:
    "最新10件を強調表示し、管理者だけが投稿を更新できるシンプルなお知らせ掲示板。",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-neutral-50 text-neutral-900 antialiased`}
      >
        <div className="min-h-screen">
          <SiteHeader />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
          <footer className="border-t border-neutral-200 bg-white">
            <div className="mx-auto max-w-5xl px-4 py-4 text-sm text-neutral-500">
              © {new Date().getFullYear()} お知らせ掲示板
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
