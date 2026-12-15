import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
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
      <p className="account" aria-label="Account">
        Not signed in
      </p>
    </header>
  );
}
