import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { inter, openSans } from "@/app/lib/fonts";
import Header from "../components/Header";
import Footer from "../components/Footer";


export const metadata: Metadata = {
  title: "The Fruit Basket | Admin Login",
  description: "Bringing fresh ingredients to your home. Admin login Page",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} antialiased`}
      >
        <Header />
        {children}
        <Footer />
        
      </body>
    </html>
  );
}
