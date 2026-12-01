"use client";

import { ArrowRight, ChevronLeft, MessageCircle } from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dictionary } from "@/i18n/dictionaries";
import { fill, type Locale } from "@/i18n/locale";
import { askAssistant } from "../actions";
import { AssistantThread, type Message } from "./assistant-thread";

export type ChatStrings = Dictionary["assistant"]["chat"];

/**
 * "Questions? Ask us" and the chat it opens (checklist #18). A native
 * <dialog> gives focus handling and Escape for free. The thread lives in
 * this component only: nothing is stored.
 */
export function AssistantChat({
  slug,
  clinic,
  locale,
  t,
}: {
  slug: string;
  clinic: string;
  locale: Locale;
  t: ChatStrings;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, startTransition] = useTransition();

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on each new message
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, pending]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const question = String(new FormData(form).get("question") ?? "").trim();
    if (!question || pending) return;
    form.reset();
    const thread: Message[] = [
      ...messages,
      { role: "user", content: question },
    ];
    setMessages(thread);
    startTransition(async () => {
      const turns = thread
        .filter((m) => !m.fallback)
        .map(({ role, content }) => ({ role, content }));
      const result = await askAssistant({ slug, turns }).catch(() => null);
      const reply: Message =
        result && "reply" in result
          ? { role: "assistant", content: result.reply, slot: result.slot }
          : {
              role: "assistant",
              content: result?.error === "limit" ? t.limit : t.fallback,
              fallback: true,
            };
      setMessages((current) => [...current, reply]);
    });
  }

  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        title={t.open}
        className="inline-flex size-14 items-center justify-center rounded-full bg-foreground text-background shadow-lg"
      >
        {/* Icon only, so it covers less of the page: the label is for screen readers and the tooltip. */}
        <MessageCircle aria-hidden className="size-6" />
        <span className="sr-only">{t.open}</span>
      </button>
      {/* A click on the dimmed backdrop reaches the dialog itself, outside its
          box: it closes the window. Escape and the back button stay the
          keyboard ways to close it. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a modal dialog. */}
      <dialog
        ref={dialog}
        aria-labelledby="assistant-title"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const outside =
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom;
          if (e.target === e.currentTarget && outside) close();
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-background text-foreground open:flex backdrop:bg-foreground/40 sm:left-auto sm:w-[420px] sm:border-l"
      >
        <header className="flex items-center gap-1.5 border-b py-3 pr-3 pl-2">
          <Button
            variant="ghost"
            aria-label={t.back}
            onClick={close}
            className="size-11 px-0"
          >
            <ChevronLeft aria-hidden className="size-6" />
          </Button>
          <div className="flex flex-col">
            <h2
              id="assistant-title"
              className="font-heading font-semibold text-primary text-xl"
            >
              {fill(t.title, { clinic })}
            </h2>
            <p className="text-muted-foreground text-sm">{t.subtitle}</p>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4">
          <AssistantThread
            messages={messages}
            pending={pending}
            onPickSlot={close}
            locale={locale}
            t={t}
          />
          <div ref={end} />
        </div>
        <form
          onSubmit={send}
          aria-label={t.form}
          className="flex flex-col gap-2 border-t bg-card px-3 pt-3 pb-4"
        >
          <Label htmlFor="assistant-question">{t.question}</Label>
          <div className="flex gap-2">
            <Input
              id="assistant-question"
              name="question"
              type="text"
              autoComplete="off"
              enterKeyHint="send"
              maxLength={500}
              required
              placeholder={t.placeholder}
              className="min-h-12 rounded-full bg-muted px-4 text-base"
            />
            <Button
              type="submit"
              aria-label={t.send}
              disabled={pending}
              className="size-12 px-0"
            >
              <ArrowRight aria-hidden className="size-5" />
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
