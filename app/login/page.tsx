import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login-form";
import { loginAction } from "@/app/session-actions";
import { currentSession } from "@/lib/current-session";
import { gateDecision } from "@/lib/gate";

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="page">Loading…</p>}>
      <LoginGate />
    </Suspense>
  );
}

async function LoginGate() {
  const session = await currentSession();
  if (gateDecision("/login", session) === "home") redirect("/");
  return <LoginForm action={loginAction} />;
}
