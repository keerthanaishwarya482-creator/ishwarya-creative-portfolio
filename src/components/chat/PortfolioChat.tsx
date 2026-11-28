import { useEffect, useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Bot, MessageSquare, Send, RotateCcw, Volume2, VolumeX, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { askPortfolio } from "@/lib/chat.functions";
import type { ChatMessage } from "@/lib/chat.schema";
import { useRobotVoice } from "./useRobotVoice";

const initial: ChatMessage = { role: "assistant", content: "Hello, I’m IV, Ishwarya’s AI portfolio assistant. What would you like to know about her projects or freelance interests?" };
export function PortfolioChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([initial]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState<ChatMessage[] | null>(null);
  const pending = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);
  const ask = useServerFn(askPortfolio);
  const voice = useRobotVoice();
  useEffect(() => { if (open) bottom.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy, open]);
  const request = async (history: ChatMessage[]) => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError(""); setRetry(history);
    try {
      const result = await ask({ data: { messages: history.slice(-11).map((m) => ({ ...m, content: m.content.slice(0, 1000) })) } });
      if (!result.ok) { setError(result.error); return; }
      setMessages((prev) => [...prev, { role: "assistant", content: result.text }]); setRetry(null);
    } catch { setError("I couldn’t connect. Please try again or visit the contact page."); }
    finally { pending.current = false; setBusy(false); }
  };
  const send = (question: string) => {
    if (!question.trim() || pending.current) return;
    const next: ChatMessage[] = [...messages, { role: "user", content: question.trim() }];
    setMessages(next); setInput(""); void request(next);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); send(input); };
  return <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) voice.stop(); }}>
    <DialogTrigger asChild><Button className="chat-launcher" aria-label="Open portfolio chatbot" title="Ask IV"><MessageSquare /><span>Ask IV</span></Button></DialogTrigger>
    <DialogContent className="portfolio-chat">
      <header className="flex items-center gap-3 border-b border-border pb-4 pr-7">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10"><Bot className="text-primary" /></div>
        <div><DialogTitle>IV / Portfolio assistant</DialogTitle><DialogDescription className="mt-1 text-xs">AI · Ishwarya’s projects & freelance interests</DialogDescription></div>
      </header>
      <div className="chat-transcript" role="log" aria-label="Chat conversation" aria-live="polite">
        {messages.map((m, i) => <div className={`chat-message ${m.role}`} key={i}><span className="mb-1 block text-xs font-semibold text-muted-foreground">{m.role === "user" ? "You" : "IV"}</span><p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</p>
          {m.role === "assistant" && voice.supported && <Button variant="ghost" size="icon" className="mt-1 h-7 w-7" aria-label={voice.speaking ? "Stop reading" : "Read reply aloud"} title={voice.speaking ? "Stop reading" : "Read reply aloud"} onClick={() => voice.speaking ? voice.stop() : voice.speak(m.content)}>{voice.speaking ? <VolumeX /> : <Volume2 />}</Button>}
        </div>)}
        {busy && <div className="flex items-center gap-2 py-3 text-sm text-muted-foreground" role="status"><LoaderCircle className="h-4 w-4 animate-spin" />IV is thinking…</div>}
        {error && <div role="alert" className="border-l-2 border-destructive pl-3 text-sm"><p>{error}</p><div className="mt-2 flex gap-2">{retry && <Button variant="outline" size="sm" disabled={busy} onClick={() => void request(retry)}><RotateCcw />Retry</Button>}<Button asChild variant="ghost" size="sm"><Link to="/contact" onClick={() => setOpen(false)}>Contact Ishwarya</Link></Button></div></div>}
        <div ref={bottom} />
      </div>
      {messages.length === 1 && <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => send("Tell me about Ishwarya’s projects.")}>Explore projects</Button><Button variant="outline" size="sm" onClick={() => send("Is Ishwarya interested in freelancing?")}>Freelance interests</Button></div>}
      <form onSubmit={submit} className="flex gap-2 border-t border-border pt-3">
        <input aria-label="Your question" className="field min-w-0" placeholder="Ask about projects, skills…" maxLength={1000} value={input} onChange={(e) => setInput(e.target.value)} disabled={busy} autoComplete="off" />
        <Button type="submit" size="icon" className="h-11 w-11 shrink-0" disabled={busy || !input.trim()} aria-label="Send question" title="Send question"><Send /></Button>
        <Button variant="ghost" type="button" size="icon" className="h-11 w-9 shrink-0" disabled={busy} aria-label="Start new conversation" title="New conversation" onClick={() => { setMessages([initial]); setError(""); setRetry(null); voice.stop(); }}><RotateCcw /></Button>
      </form>
    </DialogContent>
  </Dialog>;
}
