import {
  ChartNoAxesColumn,
  ChartPie,
  ChevronRight,
  MessageSquareText,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "../../../context/AuthContext";
import KebabMenu from "../../../shared/components/KebabMenu";
import Loader from "../../../shared/components/Loader";
import Mascot from "../../../shared/components/Mascot";
import PageHeader, { MobileTopBar } from "../../../shared/components/PageHeader";
import { IconTile } from "../../../shared/components/Tiles";
import { relativeDay } from "../../../shared/utils/formatDate";
import { askAssistant, getAssistantContext, getMessages } from "../assistant.service";
import ChatMessage from "../components/ChatMessage";

const TRY_ASKING = [
  { icon: Wallet, text: "How much do I owe?" },
  { icon: Users, text: "Who owes me money?" },
  { icon: ChartNoAxesColumn, text: "Show my highest expenses." },
  { icon: ChartPie, text: "Summarize my group spending." },
];

const MAX_HISTORY = 20;

// The backend can't list conversations yet, so the "Recent conversations"
// shortcuts are remembered in this browser.
function loadHistory(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? "[]");

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(key, history) {
  try {
    localStorage.setItem(key, JSON.stringify(history.slice(0, MAX_HISTORY)));
  } catch {
    // Storage can be full or blocked; the list is a convenience only.
  }
}

function NewChatButton({ onClick, disabled, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`st-card inline-flex h-11 items-center gap-2 !rounded-2xl px-4 text-[14.5px] font-bold text-brand transition active:scale-[0.98] disabled:opacity-50 ${className}`}
    >
      <Plus className="size-5" strokeWidth={2} />
      New Chat
    </button>
  );
}

export default function Assistant() {
  const { user } = useAuth();
  const myId = user?.id ?? null;

  const currentKey = `splittab_conversation_${myId}`;
  const historyKey = `splittab_conversations_${myId}`;

  const [context, setContext] = useState(null);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [history, setHistory] = useState([]);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  const firstName = (user?.name || user?.username || "").split(" ")[0];

  // Load SplitTab context.
  useEffect(() => {
    if (!myId) return;

    getAssistantContext(myId)
      .then(setContext)
      .catch((err) => setError(err.message));
  }, [myId]);

  // Restore the last conversation after a refresh.
  useEffect(() => {
    if (!myId) return undefined;

    let cancelled = false;

    setHistory(loadHistory(historyKey));

    async function restoreConversation() {
      try {
        const savedId = localStorage.getItem(currentKey);

        if (!savedId) return;

        const result = await getMessages(savedId);

        if (cancelled) return;

        setConversationId(Number(savedId));
        setMessages(result.map((message) => ({ role: message.role, text: message.content })));
      } catch (err) {
        if (!cancelled) {
          console.error("Conversation restoration failed:", err);
          setError("Unable to restore your previous conversation.");
        }
      } finally {
        if (!cancelled) setRestoring(false);
      }
    }

    restoreConversation();

    return () => {
      cancelled = true;
    };
  }, [myId, currentKey, historyKey]);

  // Keep the newest message in view.
  useEffect(() => {
    if (messages.length === 0) return;

    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  const remember = useCallback(
    (id, title) => {
      setHistory((prev) => {
        const entry = prev.find((item) => String(item.id) === String(id));
        const next = [
          { id, title: entry?.title ?? title, at: new Date().toISOString() },
          ...prev.filter((item) => String(item.id) !== String(id)),
        ];

        saveHistory(historyKey, next);

        return next;
      });
    },
    [historyKey],
  );

  async function ask(question) {
    const text = question.trim();

    if (!text || thinking || !context) return;

    setDraft("");
    setError("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setThinking(true);

    try {
      const result = await askAssistant(text, conversationId);

      setConversationId(result.conversationId);
      localStorage.setItem(currentKey, result.conversationId);
      remember(result.conversationId, text);

      setMessages((prev) => [...prev, { role: "assistant", text: result.message.content }]);
    } catch (err) {
      setError(err.message);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Something went wrong: ${err.message}` },
      ]);
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    ask(draft);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask(draft);
    }
  }

  function handleNewChat() {
    if (thinking) return;

    localStorage.removeItem(currentKey);

    setMessages([]);
    setConversationId(null);
    setDraft("");
    setError("");
  }

  async function openConversation(item) {
    if (thinking) return;

    setError("");
    setRestoring(true);

    try {
      const result = await getMessages(item.id);

      setConversationId(Number(item.id));
      localStorage.setItem(currentKey, item.id);
      setMessages(result.map((message) => ({ role: message.role, text: message.content })));
    } catch (err) {
      setError(err?.message || "Unable to open that conversation.");
    } finally {
      setRestoring(false);
    }
  }

  function forget(id) {
    setHistory((prev) => {
      const next = prev.filter((item) => String(item.id) !== String(id));

      saveHistory(historyKey, next);

      return next;
    });
  }

  const ready = Boolean(context) && !restoring;
  const chatting = messages.length > 0;

  const recent = (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 className="text-[19px] font-extrabold tracking-tight md:text-[17px]">
          Recent conversations
        </h2>
      </div>

      {history.length === 0 ? (
        <p className="st-card px-4 py-6 text-center text-sm text-mute">
          Your conversations will show up here.
        </p>
      ) : (
        <ul className="st-card divide-y divide-black/[0.06] overflow-hidden">
          {history.slice(0, 5).map((item) => (
            <li key={item.id} className="flex items-center">
              <button
                type="button"
                onClick={() => openConversation(item)}
                className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left transition hover:bg-[#f6fbf7]"
              >
                <IconTile icon={MessageSquareText} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15.5px] font-extrabold tracking-tight">
                    {item.title}
                  </span>
                  <span className="block text-[13px] text-mute md:hidden">
                    {relativeDay(item.at)}
                  </span>
                </span>
                <span className="hidden text-[13px] text-mute md:block">{relativeDay(item.at)}</span>
                <ChevronRight className="hidden size-5 text-ink/70 md:block" />
              </button>

              <KebabMenu
                className="md:hidden"
                label="Conversation options"
                items={[{ label: "Remove", icon: Trash2, tone: "danger", onClick: () => forget(item.id) }]}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="flex flex-col">
      <MobileTopBar />

      <div className="mb-2 flex justify-end md:hidden">
        <NewChatButton onClick={handleNewChat} disabled={thinking} className="!h-9 !px-3.5" />
      </div>

      {/* Phone title */}
      <div className="mb-3 flex items-center gap-3.5 md:hidden">
        <IconTile icon={Sparkles} size="lg" className="!size-16 !rounded-[20px] [&>svg]:!size-8" />
        <div>
          <h1 className="text-[34px] font-extrabold leading-none tracking-tight">
            Munshi <span className="text-leaf">AI</span>
          </h1>
          <p className="mt-1.5 text-[14.5px] leading-snug text-mute">
            Your financial companion for shared expenses.
            <br className="hidden sm:block" />{" "}
            Ask, analyze and get insights instantly.
          </p>
        </div>
      </div>

      <PageHeader title="Munshi AI" subtitle="Your financial companion for shared expenses.">
        <NewChatButton onClick={handleNewChat} disabled={thinking} />
      </PageHeader>

      {!ready ? (
        <div className="grid min-h-[40vh] place-items-center">
          {error && !context ? (
            <p className="text-sm font-semibold text-danger">{error}</p>
          ) : (
            <Loader label="Preparing Munshi AI…" />
          )}
        </div>
      ) : chatting ? (
        /* Conversation */
        <section className="mx-auto flex w-full max-w-[850px] flex-col gap-6 pb-4 pt-2">
          {messages.map((message, index) => (
            <ChatMessage key={index} message={message} onAsk={ask} />
          ))}

          {thinking && (
            <div className="flex items-center gap-3 text-sm text-mute">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lime text-xs font-extrabold text-deep">
                AI
              </span>
              <span className="munshi-thinking">Munshi AI is thinking…</span>
            </div>
          )}

          <div ref={endRef} />
        </section>
      ) : (
        /* Welcome */
        <div className="grid gap-5 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] md:items-start md:gap-8">
          <div className="flex flex-col gap-5">
            <div className="relative flex items-center gap-1 overflow-hidden rounded-[28px] md:min-h-[210px] md:bg-[radial-gradient(90%_120%_at_85%_30%,#e1f6e7,transparent_70%)] md:px-6">
              <Mascot className="h-[170px] w-[160px] shrink-0 md:h-[190px] md:w-[180px]" />

              <div className="st-card relative !rounded-[28px] px-5 py-4 before:absolute before:-left-2 before:top-1/2 before:size-4 before:-translate-y-1/2 before:rotate-45 before:rounded-sm before:bg-white">
                <p className="text-[20px] font-extrabold tracking-tight">
                  Hi{firstName ? ` ${firstName}` : ""}! <span aria-hidden="true">👋</span>
                </p>
                <p className="mt-1 text-[16px] leading-snug text-ink/80">
                  How can I help you with
                  <br className="md:hidden" /> your expenses today?
                </p>
              </div>
            </div>

            <section>
              <h2 className="mb-3 text-[19px] font-extrabold tracking-tight md:text-[17px]">
                Try asking
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {TRY_ASKING.map(({ icon, text }) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => ask(text)}
                    className="st-card flex items-center gap-2.5 !rounded-2xl p-2.5 text-left transition hover:bg-[#f6fbf7] active:scale-[0.99]"
                  >
                    <IconTile icon={icon} size="md" className="!size-11 shrink-0" />
                    <span className="min-w-0 flex-1 text-[14px] font-bold leading-snug">{text}</span>
                    <ChevronRight className="size-5 shrink-0 text-ink/70" />
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="md:pt-3">{recent}</div>
        </div>
      )}

      {error && ready && chatting && (
        <p className="mx-auto w-full max-w-[850px] pt-2 text-sm text-danger">{error}</p>
      )}

      {/* Composer */}
      <div className="sticky bottom-[calc(92px+env(safe-area-inset-bottom))] z-30 mt-6 md:bottom-4">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex h-[60px] w-full max-w-[850px] items-center gap-3 rounded-full border border-black/[0.06] bg-white pl-5 pr-2 shadow-[0_14px_32px_-14px_rgba(6,37,30,0.3)]"
        >
          <Sparkles className="size-6 shrink-0 text-brand" strokeWidth={1.8} />

          <textarea
            ref={inputRef}
            id="assistant-input"
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your expenses…"
            aria-label="Ask Munshi AI"
            disabled={!ready || thinking}
            className="h-7 min-h-0 flex-1 resize-none bg-transparent text-[15.5px] leading-7 outline-none placeholder:text-mute"
          />

          <button
            type="submit"
            disabled={!draft.trim() || thinking || !ready}
            aria-label="Send message"
            className="st-primary grid size-11 shrink-0 place-items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="size-5" strokeWidth={2} />
          </button>
        </form>

        <p className="mt-1.5 hidden text-center text-[11px] text-mute md:block">
          Munshi AI can make mistakes. Verify important financial information.
        </p>
      </div>
    </div>
  );
}
