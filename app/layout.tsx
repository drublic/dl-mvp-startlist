import { Suspense } from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Lato } from "next/font/google";
import Script from "next/script";
import { appearanceBootScript } from "@/lib/appearance";
import { currentSession } from "@/lib/current-session";
import { signOutAction } from "./session-actions";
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
    <html lang="en" className={`${bricolage.variable} ${lato.variable}`} suppressHydrationWarning>
      <body>
        <Script id="startlist-appearance" strategy="beforeInteractive">
          {appearanceBootScript()}
        </Script>
        <Suspense fallback={<SiteHeader session={null} />}>
          <SignedInHeader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}

async function SignedInHeader() {
  const session = await currentSession();
  return <SiteHeader session={session} signOutAction={signOutAction} />;
}
