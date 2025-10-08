import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "管理ダッシュボード | お知らせ掲示板",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="space-y-6">{children}</div>;
}
