import { useEffect, useRef, useState } from "react";
import { Send, MapPin, Calendar, Banknote } from "lucide-react";
import type { Conversation, CoachingSession, UserRole } from "../../types";

interface Props {
  conversation: Conversation;
  currentUserId: string;
  currentUserRole: UserRole;
  otherPartyName: string;
  session?: CoachingSession;
  onSend: (text: string) => void;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-NZ", { hour: "numeric", minute: "2-digit" });
}

export function ChatWindow({ conversation, currentUserId, otherPartyName, session, onSend }: Props) {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation.messages.length]);

  const handleSend = () => {
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-100 px-5 py-3">
        <p className="font-semibold text-slate-800">{otherPartyName}</p>
        {session && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="font-semibold text-sky-600">{session.title}</span>
            <span className="flex items-center gap-1">
              <MapPin size={12} /> {session.venue}, {session.location}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={12} /> {session.date} · {session.time}
            </span>
            <span className="flex items-center gap-1">
              <Banknote size={12} /> ${session.price}
              {session.priceType === "hourly" ? "/hr" : " fixed"} · {session.paymentMethods.join(" or ")}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4 scrollbar-thin">
        {conversation.messages.length === 0 && (
          <p className="mt-8 text-center text-sm text-slate-400">
            No messages yet. Say hello and mention which session you're interested in.
          </p>
        )}
        {conversation.messages.map((msg) => {
          const mine = msg.senderId === currentUserId;
          return (
            <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                  mine
                    ? "rounded-br-sm bg-sky-500 text-white"
                    : "rounded-bl-sm bg-slate-100 text-slate-800"
                }`}
              >
                <p>{msg.text}</p>
                <p className={`mt-1 text-[10px] ${mine ? "text-sky-100" : "text-slate-400"}`}>
                  {formatTime(msg.sentAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 border-t border-slate-100 p-3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Write a clear message — e.g. availability, questions about the session…"
          className="flex-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-sky-400"
        />
        <button
          onClick={handleSend}
          disabled={!draft.trim()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky-500 text-white transition-colors hover:bg-sky-600 disabled:opacity-40"
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
