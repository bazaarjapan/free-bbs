import { ColorSchemeScript } from "@mantine/core";
import type { Metadata } from "next";

import AdminProviders from "./providers";

export const metadata: Metadata = {
  title: "掲示板管理",
  description: "お知らせ掲示板の管理画面",
};

type Props = {
  children: React.ReactNode;
};

export default function AdminLayout({ children }: Props) {
  return (
    <html lang="ja">
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  );
}
