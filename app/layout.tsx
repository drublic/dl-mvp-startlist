import type { Metadata } from "next";
import { Bricolage_Grotesque, Lato } from "next/font/google";
import { SiteHeader } from "./site-header";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
});

export const metadata: Metadata = {
  title: "Startlist",
  description: "Club race planner",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${lato.variable}`}>
      <body>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
