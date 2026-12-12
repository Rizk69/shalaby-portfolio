"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUp, Square } from "lucide-react";
import { CoreMark, type CoreState } from "./AICore";
import { setCoreState } from "@/lib/fibres";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  /** Local notices (errors) are shown but never sent back to the model. */
  local?: boolean;
};

interface AskAIProps {
  name: string;
  email: string;
}

const ARABIC_RE = /[؀-ۿ]/;

const SUGGESTIONS = [
  "What apps has he shipped?",
  "Is he open to full-time roles in Saudi Arabia?",
  "ما خبرته في تطبيقات التوصيل؟",
  "Which state management does he use?",
];

function errorText(code: string, arabic: boolean, email: string) {
  switch (code) {
    case "not_configured":
      return arabic
        ? `المساعد غير متاح حالياً. راسلني مباشرة على ${email}`
        : `The assistant isn't available right now. Email me directly at ${email}.`;
    case "rate_limited":
      return arabic
        ? "وصلت للحد المسموح من الأسئلة. حاول بعد عشر دقائق."
        : "That's the question limit for now. Try again in ten minutes.";
    case "busy":
      return arabic
        ? "المساعد عليه ضغط الآن. حاول بعد قليل."
        : "The assistant is busy. Try again in a moment.";
    case "bad_request":
      return arabic
        ? "السؤال طويل جداً. اختصره وحاول مرة أخرى."
        : "That question is too long. Shorten it and try again.";
    default:
      return arabic
        ? `حصل خطأ. حاول مرة أخرى، أو راسلني على ${email}`
        : `Something went wrong. Try again, or email me at ${email}.`;
  }
}

export function AskAI({ name, email }: AskAIProps) {
  const firstName = name.split(" ")[0];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [focused, setFocused] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest text in view while it streams in.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const updateLast = (content: string, local = false) =>
    setMessages((prev) => {
      const next = prev.slice();
      next[next.length - 1] = { role: "assistant", content, local };
      return next;
    });

  async function ask(question: string) {
    const text = question.trim();
    if (!text || streaming) return;
    const arabic = ARABIC_RE.test(text);

    const history = [...messages, { role: "user" as const, content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);
    setAnnouncement("");

    const controller = new AbortController();
    abortRef.current = controller;
    let answer = "";

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history
            .filter((m) => !m.local)
            .map(({ role, content }) => ({ role, content })),
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const code = ((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? "upstream";
        answer = errorText(code, arabic, email);
        updateLast(answer, true);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        updateLast(answer);
      }
      answer += decoder.decode();
      updateLast(answer || errorText("upstream", arabic, email), !answer);
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        updateLast(answer ? `${answer} …` : arabic ? "توقف." : "Stopped.", !answer);
      } else {
        answer = errorText("upstream", arabic, email);
        updateLast(answer, true);
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
      setAnnouncement(answer);
      inputRef.current?.focus({ preventScroll: true });
    }
  }

  const last = messages[messages.length - 1];
  const coreState: CoreState = streaming
    ? last?.content
      ? "speaking"
      : "thinking"
    : focused && input.trim()
    ? "listening"
    : "idle";
  const status = {
    idle: "Online",
    listening: "Listening…",
    thinking: "Thinking…",
    speaking: "Answering…",
  }[coreState];

  // The page's fibre sculpture sits in the slot below and mirrors this state.
  useEffect(() => setCoreState(coreState), [coreState]);
  useEffect(() => () => setCoreState("idle"), []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(input);
  }

  return (
    <section id="ask" className="py-20 md:py-28 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-5">
          <div data-fibre-follow aria-hidden className="-ml-10 md:-ml-14 -mt-10 w-64 h-64 md:w-80 md:h-80" />
          <div className="-mt-10 md:-mt-12 mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span
              aria-hidden
              className={`h-2 w-2 rounded-full ${coreState === "idle" ? "bg-teal" : "bg-primary animate-pulse"}`}
            />
            {status}
          </div>
          <h2 className="text-4xl md:text-6xl font-medium tracking-[-0.04em] leading-[1.02] mb-5">
            Ask my AI assistant
          </h2>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-md">
            It knows my CV, my apps and how I work. Ask it anything a recruiter
            would, in Arabic or English.
          </p>
          <p className="mt-3 text-muted-foreground text-base md:text-lg leading-relaxed max-w-md" dir="rtl" lang="ar">
            اسأله عن خبرتي وتطبيقاتي، بالعربي أو بالإنجليزي.
          </p>
          <p className="mt-8 text-sm text-muted-foreground/80 max-w-md leading-relaxed">
            Answers are written by Claude, an AI model, from my CV, and can be
            wrong. For anything important, email me at{" "}
            <a href={`mailto:${email}`} className="text-foreground underline underline-offset-4 decoration-border hover:decoration-primary">
              {email}
            </a>
            .
          </p>
        </div>

        <div className="lg:col-span-7 flex flex-col h-[34rem] max-h-[80vh] rounded-2xl border border-border bg-card/70 overflow-hidden">
          <div
            ref={logRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-6 space-y-4"
            aria-label={`Conversation with ${firstName}'s assistant`}
            role="log"
          >
            <Bubble role="assistant" avatar="idle">
              {`Hi, I'm ${firstName}'s assistant. Ask me about his apps, experience or skills.`}
              <span dir="rtl" lang="ar" className="block mt-1">
                أهلاً! اسألني بالعربي أو بالإنجليزي.
              </span>
            </Bubble>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Suggested questions">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    dir="auto"
                    onClick={() => void ask(q)}
                    className="rounded-full border border-border px-3.5 py-2 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, i) =>
              m.role === "assistant" && !m.content ? (
                <Bubble key={i} role="assistant" avatar="thinking">
                  <span className="inline-flex gap-1 py-1" aria-label="Writing an answer">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:300ms]" />
                  </span>
                </Bubble>
              ) : (
                <Bubble
                  key={i}
                  role={m.role}
                  notice={m.local}
                  avatar={streaming && i === messages.length - 1 ? "speaking" : "still"}
                >
                  {m.content}
                </Bubble>
              )
            )}
          </div>

          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>

          <form onSubmit={onSubmit} className="border-t border-border p-3 sm:p-4 flex items-center gap-2">
            <label htmlFor="ask-input" className="sr-only">
              Your question
            </label>
            <input
              id="ask-input"
              ref={inputRef}
              type="text"
              dir="auto"
              autoComplete="off"
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Ask about apps, experience, skills…"
              className="flex-1 min-w-0 rounded-xl bg-background/60 border border-border px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:border-primary/60"
            />
            {streaming ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                aria-label="Stop the answer"
                className="shrink-0 h-12 w-12 rounded-xl border border-border text-foreground flex items-center justify-center hover:bg-white/5 transition-colors"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send question"
                disabled={!input.trim()}
                className="shrink-0 h-12 w-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

function Bubble({
  role,
  notice,
  avatar,
  children,
}: {
  role: "user" | "assistant";
  notice?: boolean;
  /** Core state beside assistant replies; "still" for finished ones. */
  avatar?: CoreState | "still";
  children: ReactNode;
}) {
  const isUser = role === "user";
  return (
    <div className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && avatar && (
        <CoreMark state={avatar} className="w-9 h-9 shrink-0" />
      )}
      <div
        dir="auto"
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
          isUser
            ? "bg-primary text-primary-foreground rounded-br-md"
            : notice
            ? "bg-destructive/10 border border-destructive/40 text-foreground rounded-bl-md"
            : "bg-secondary text-foreground rounded-bl-md"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
