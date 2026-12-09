import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "码匠 QRStudio — 免登录域名二维码生成与美化",
  description:
    "打开网页即可使用，无需注册登录。支持自定义配色、码点风格、中心徽标与高清 PNG/SVG 导出，所有二维码均在浏览器本地即时生成。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-page text-on-surface">
        {children}
      </body>
    </html>
  );
}
