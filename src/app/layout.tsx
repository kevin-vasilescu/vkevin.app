import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kevin Vasilescu — Software Engineering, Networking & Distributed Infrastructure",
  description:
    "Portfolio of Kevin Vasilescu, Year 3 B.Sc. Computer Science student at Titu Maiorescu University focused on software engineering, networking, and distributed infrastructure.",
  keywords: [
    "Kevin Vasilescu",
    "Software Engineering",
    "Distributed Infrastructure",
    "Networking",
    "Systems Programming",
    "Rust",
    "PyTorch",
    "MLX",
    "Lean 4",
  ],
  openGraph: {
    title: "Kevin Vasilescu — Systems & Distributed Infrastructure",
    description:
      "Year 3 B.Sc. Computer Science at Titu Maiorescu University. Focus on software engineering, networking, and distributed infrastructure.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#111111",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#111111] text-[#F2F0EC] antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div className="film-grain-overlay" aria-hidden="true" />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
