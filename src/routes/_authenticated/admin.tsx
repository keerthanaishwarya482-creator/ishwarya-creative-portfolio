import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Inbox — Ishwarya V admin" },
      { name: "description", content: "Private inbox of portfolio contact messages." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Inbox — Ishwarya V admin" },
      { property: "og:description", content: "Private inbox of portfolio contact messages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const isAdmin = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return Boolean(data);
    },
  });
  const messages = useQuery({
    queryKey: ["messages"],
    enabled: isAdmin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const toggle = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const { error } = await supabase.from("contact_messages").update({ is_read }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
    onError: () => toast.error("Couldn't update the message"),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contact_messages").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Message deleted"); qc.invalidateQueries({ queryKey: ["messages"] }); },
    onError: () => toast.error("Couldn't delete the message"),
  });

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  };

  const list = messages.data ?? [];
  const unread = list.filter((m) => !m.is_read).length;

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 py-10 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="badge">Admin</span>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Inbox</h1>
          <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div className="flex gap-3">
          <a href="/" className="btn-ghost">View site</a>
          <button onClick={signOut} className="btn-primary">Log out</button>
        </div>
      </header>

      {isAdmin.data === false ? (
        <div className="glow-card mt-10 p-8 text-muted-foreground">This account doesn't have access to the inbox.</div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:max-w-sm">
            <div className="glow-card p-4"><p className="text-xs text-muted-foreground">Total</p><p className="font-display text-2xl font-bold">{list.length}</p></div>
            <div className="glow-card p-4"><p className="text-xs text-muted-foreground">Unread</p><p className="font-display text-2xl font-bold text-gradient">{unread}</p></div>
          </div>
          <section className="mt-8 space-y-4">
            {(isAdmin.isLoading || messages.isLoading) && <p className="text-sm text-muted-foreground">Loading messages…</p>}
            {messages.isError && <p className="text-sm text-destructive">Couldn't load messages. Please refresh.</p>}
            {messages.isSuccess && list.length === 0 && <div className="glow-card p-8 text-center text-muted-foreground">No messages yet.</div>}
            {list.map((m) => (
              <article key={m.id} className={`glow-card p-6 ${m.is_read ? "opacity-70" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!m.is_read && <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />}
                      <h2 className="font-semibold">{m.name}</h2>
                    </div>
                    <a href={`mailto:${m.email}`} className="block truncate text-sm text-primary hover:underline">{m.email}</a>
                  </div>
                  <time className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</time>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{m.message}</p>
                <div className="mt-5 flex gap-3 border-t border-border pt-4 text-sm">
                  <button onClick={() => toggle.mutate({ id: m.id, is_read: !m.is_read })} className="pill hover:border-primary/50">
                    {m.is_read ? "Mark as unread" : "Mark as read"}
                  </button>
                  <button onClick={() => { if (confirm("Delete this message?")) remove.mutate(m.id); }} className="pill text-destructive hover:border-destructive/50">
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
