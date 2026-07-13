import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { ConversationList } from "../components/chat/ConversationList";
import { ChatWindow } from "../components/chat/ChatWindow";
import { Button } from "../components/ui/Primitives";

export default function Messages() {
  const { currentUser } = useAuth();
  const { conversations, getCoachById, sessions, sendMessage } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeId, setActiveId] = useState<string | null>(searchParams.get("conversation"));

  useEffect(() => {
    if (!activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <MessageCircle className="mx-auto text-slate-300" size={40} />
        <p className="mt-4 font-semibold text-slate-700">Sign in to view your messages</p>
        <Button className="mt-4" onClick={() => navigate("/login")}>
          Go to sign in
        </Button>
      </div>
    );
  }

  const resolveOtherParty = (conv: (typeof conversations)[number]) => {
    if (currentUser.role !== "coach") {
      const coach = getCoachById(conv.coachId);
      return {
        name: coach?.name ?? "Coach",
        photoUrl: coach?.photoUrl,
        subtitle: conv.sessionId
          ? sessions.find((s) => s.id === conv.sessionId)?.title ?? "General enquiry"
          : "General enquiry",
      };
    }
    return {
      name: conv.athleteName ?? "Player / Parent",
      subtitle: conv.sessionId
        ? sessions.find((s) => s.id === conv.sessionId)?.title ?? "General enquiry"
        : "General enquiry",
    };
  };

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;
  const activeSession = activeConversation?.sessionId
    ? sessions.find((s) => s.id === activeConversation.sessionId)
    : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-display text-3xl font-extrabold text-pitch-black">Messages</h1>
      <div className="grid h-[70vh] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-[300px_1fr]">
        <div className={`overflow-y-auto border-slate-100 md:border-r ${activeConversation ? "hidden md:block" : ""}`}>
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            onSelect={(id) => {
              setActiveId(id);
              setSearchParams({ conversation: id });
            }}
            resolveOtherParty={resolveOtherParty}
          />
        </div>
        <div className={activeConversation ? "" : "hidden md:block"}>
          {activeConversation ? (
            <ChatWindow
              conversation={activeConversation}
              currentUserId={currentUser.id}
              currentUserRole={currentUser.role}
              otherPartyName={resolveOtherParty(activeConversation).name}
              session={activeSession}
              onSend={(text) => sendMessage(activeConversation.id, text)}
            />
          ) : (
            <div className="grid h-full place-items-center text-sm text-slate-400">
              Select a conversation to view messages
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
