import { Button } from "@ui-sdk/react/button";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "@/lib/session";
import { AppearanceControl } from "./appearance-control";

type SignOutAction = () => void | Promise<void>;

export function SiteHeader({
  session = null,
  signOutAction,
}: {
  session?: Session | null;
  signOutAction?: SignOutAction;
}) {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <Image
          src="/dsd-logo.png"
          alt="DSD"
          width={386}
          height={80}
          priority
          style={{ height: 40, width: "auto" }}
        />
      </Link>
      <nav aria-label="Primary">
        <Link href="/#amateure">Amateure</Link>
        <Link href="/#elite-amateure">Elite-Amateure</Link>
        <Link href="/#frauen">Frauen</Link>
      </nav>
      <AppearanceControl />
      {session && signOutAction ? (
        <div className="account" aria-label="Account">
          <span>{session.name}</span>
          <form action={signOutAction}>
            <Button type="submit">Sign out</Button>
          </form>
        </div>
      ) : (
        <p className="account" aria-label="Account">
          Not signed in
        </p>
      )}
    </header>
  );
}
