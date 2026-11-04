import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");
  return (
    <main className="auth-page">
      <Link href="/">← Home</Link>
      <h1>Welcome back.</h1>
      <p>Sign in to your private workspace. Access is by invitation.</p>
      <LoginForm />
    </main>
  );
}
