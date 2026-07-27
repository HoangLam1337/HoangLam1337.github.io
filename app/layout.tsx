import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "hoanglam1337.github.io";
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto");
  const protocol =
    forwardedProtocol ?? (host.includes("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;

  return {
    metadataBase: new URL(origin),
    title: "Hoang Ngoc Lam | Offensive Security & CTF Writeups",
    description:
      "Portfolio Pentest, Web Application Security và kho 17 writeup CTF bằng tiếng Việt của Hoang Ngoc Lam.",
    keywords: [
      "Hoang Ngoc Lam",
      "Pentester",
      "Web Application Security",
      "API Security",
      "CTF Writeup",
      "Cyber Security",
    ],
    authors: [{ name: "Hoang Ngoc Lam" }],
    icons: {
      icon: "/og.png",
      shortcut: "/og.png",
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: origin,
      siteName: "Hoang Ngoc Lam · Offensive Security",
      title: "Hoang Ngoc Lam | Offensive Security & CTF Writeups",
      description:
        "Pentest portfolio, Web/API Security và 17 case study CTF có evidence rõ ràng.",
      images: [
        {
          url: `${origin}/og.png`,
          width: 1200,
          height: 630,
          alt: "Hoang Ngoc Lam - Offensive Security and CTF Writeups",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Hoang Ngoc Lam | Offensive Security & CTF Writeups",
      description:
        "Pentest portfolio, Web/API Security và 17 case study CTF có evidence rõ ràng.",
      images: [`${origin}/og.png`],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
