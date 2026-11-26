import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Admin sign in — Ishwarya V" },
      { name: "description", content: "Private sign-in for the portfolio owner." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin sign in — Ishwarya V" },
      { property: "og:description", content: "Private sign-in for the portfolio owner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"in" | "up">("in");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Check your details"); return; }
    setBusy(true);
    if (mode === "up") {
      const { data, error } = await supabase.auth.signUp({ ...parsed.data, options: { emailRedirectTo: `${window.location.origin}/login` } });
      setBusy(false);
      if (error) { toast.error("Couldn't create account", { description: "Sign-ups are limited to the site owner." }); return; }
      if (data.session) { navigate({ to: "/admin", replace: true }); return; }
      toast.success("Check your email", { description: "Click the confirmation link, then sign in here." });
      setMode("in");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setBusy(false);
    if (error) { toast.error("Sign in failed", { description: "Email or password is incorrect." }); return; }
    navigate({ to: "/admin", replace: true });
  };
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="aura pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[700px] -translate-x-1/2 opacity-60" aria-hidden="true" />
      <div className="glow-card relative w-full max-w-sm p-8">
        <Link to="/" className="font-display text-sm font-bold">ISHWARYA<span className="text-gradient"> V</span></Link>
        <h1 className="mt-6 font-display text-3xl font-bold">{mode === "in" ? "Admin sign in" : "Create admin account"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Private area for reading contact messages.</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block text-sm text-muted-foreground">Email
            <input type="email" required autoComplete="email" maxLength={255} className="field mt-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="block text-sm text-muted-foreground">Password
            <input type="password" required autoComplete={mode === "in" ? "current-password" : "new-password"} maxLength={128} className="field mt-2" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
          <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60">{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
        </form>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 block w-full text-center text-sm text-muted-foreground hover:text-foreground">
          {mode === "in" ? "First time? Create your account" : "Already have an account? Sign in"}
        </button>
        <Link to="/" className="mt-6 block text-center text-xs text-muted-foreground hover:text-foreground">← Back to portfolio</Link>
      </div>
    </main>
  );
}
