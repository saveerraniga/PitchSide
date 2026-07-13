import type { Conversation } from "../../types";

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  resolveOtherParty: (conv: Conversation) => { name: string; photoUrl?: string; subtitle: string };
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export function ConversationList({ conversations, activeId, onSelect, resolveOtherParty }: Props) {
  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-slate-400">
        No conversations yet. Messages from coaches or players will show up here.
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {conversations.map((conv) => {
        const other = resolveOtherParty(conv);
        const last = conv.messages[conv.messages.length - 1];
        const unread = conv.messages.some((m) => !m.read);
        return (
          <button
            key={conv.id}
            onClick={() => onSelect(conv.id)}
            className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
              activeId === conv.id ? "bg-sky-50" : ""
            }`}
          >
            {other.photoUrl ? (
              <img src={other.photoUrl} alt={other.name} className="h-11 w-11 rounded-full object-cover" />
            ) : (
              <div className="grid h-11 w-11 place-items-center rounded-full bg-slate-200 text-sm font-bold text-slate-500">
                {other.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className={`truncate text-sm ${unread ? "font-bold text-slate-900" : "font-semibold text-slate-700"}`}>
                  {other.name}
                </p>
                {last && <span className="shrink-0 text-xs text-slate-400">{timeAgo(last.sentAt)}</span>}
              </div>
              <p className="truncate text-xs text-slate-400">{other.subtitle}</p>
              {last && (
                <p className={`mt-0.5 truncate text-sm ${unread ? "font-medium text-slate-700" : "text-slate-400"}`}>
                  {last.text}
                </p>
              )}
            </div>
            {unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" />}
          </button>
        );
      })}
    </div>
  );
}
