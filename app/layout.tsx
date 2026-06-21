import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "転職オファー管理ツール",
  description: "転職活動の進捗管理ツール",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
