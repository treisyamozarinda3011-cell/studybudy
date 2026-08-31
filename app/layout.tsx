import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { DataProvider } from "@/components/DataProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StudyBuddy",
  description: "Your cute study companion",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-[#fafafa] md:bg-[#f6f7fb] text-gray-800`}>
        <ThemeProvider>
          <DataProvider>
            <div className="min-h-screen w-full max-w-7xl mx-auto bg-white shadow-sm md:shadow-md relative transition-all duration-300 flex flex-col">
              {children}
            </div>
          </DataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
