import type { Metadata, Viewport } from "next";
import { Public_Sans } from "next/font/google";
import "@mantine/core/styles.css";
import "@/app/globals.css";
import { ColorSchemeScript, MantineProvider } from "@mantine/core";
import { theme } from "@/theme";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { ThemeSync } from "@/components/ThemeSync";

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-public-sans",
});

export const viewport: Viewport = {
  themeColor: "#00a76f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Canarinhos de Campo Largo — Ensaios & Repertório",
  description:
    "Portal e aplicativo oficial dos Canarinhos: ensaios, naipes, áudios e partituras.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Canarinhos",
  },
  icons: {
    icon: "/icons/icon-192x192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={publicSans.variable} suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased bg-[#f9fafb] text-[#1c252e] dark:bg-[#141a21] dark:text-[#f9fafb]">
        <MantineProvider theme={theme} defaultColorScheme="light">
          <ThemeSync />
          <ServiceWorkerRegister />
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
