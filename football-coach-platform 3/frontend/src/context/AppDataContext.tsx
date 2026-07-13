import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { CoachProfile, CoachingSession, Conversation } from "../types";
import { apiFetch } from "../services/api";
import { useAuth } from "./AuthContext";

export type CoachProfileInput = Omit<CoachProfile, "id" | "userId" | "rating" | "reviewCount">;
export type SessionInput = Omit<CoachingSession, "id" | "coachId" | "location" | "spotsTaken">;

interface AppDataContextValue {
  coachProfiles: CoachProfile[];
  sessions: CoachingSession[];
  conversations: Conversation[];
  isLoadingCoaches: boolean;
  isLoadingSessions: boolean;
  isLoadingConversations: boolean;

  getCoachByUserId: (userId: string) => CoachProfile | undefined;
  getCoachById: (coachId: string) => CoachProfile | undefined;
  /** Full profile including career history — the browse-list data doesn't
   * include career history, so the coach detail page calls this directly. */
  fetchCoachDetail: (coachId: string) => Promise<CoachProfile>;
  upsertCoachProfile: (input: CoachProfileInput) => Promise<CoachProfile>;

  getSessionsByCoach: (coachId: string) => CoachingSession[];
  addSession: (input: SessionInput) => Promise<CoachingSession>;
  deleteSession: (sessionId: string) => Promise<void>;

  getOrCreateConversation: (coachId: string, sessionId: string | null) => Promise<Conversation>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  refreshConversations: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

/** The list/browse endpoints don't include career history — default it to
 * empty arrays so the shape always matches the CoachProfile type. */
function withCareerDefaults(coach: Partial<CoachProfile>): CoachProfile {
  return {
    playingCareerHistory: [],
    coachingCareerHistory: [],
    ...coach,
  } as CoachProfile;
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { token, currentUser } = useAuth();

  const [coachProfiles, setCoachProfiles] = useState<CoachProfile[]>([]);
  const [sessions, setSessions] = useState<CoachingSession[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoadingCoaches, setIsLoadingCoaches] = useState(true);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);

  const refreshCoaches = useCallback(async () => {
    setIsLoadingCoaches(true);
    try {
      const rows = await apiFetch<CoachProfile[]>("/api/coaches");
      setCoachProfiles(rows.map(withCareerDefaults));
    } finally {
      setIsLoadingCoaches(false);
    }
  }, []);

  const refreshSessions = useCallback(async () => {
    setIsLoadingSessions(true);
    try {
      const rows = await apiFetch<CoachingSession[]>("/api/sessions");
      setSessions(rows);
    } finally {
      setIsLoadingSessions(false);
    }
  }, []);

  const refreshConversations = useCallback(async () => {
    if (!token) {
      setConversations([]);
      return;
    }
    setIsLoadingConversations(true);
    try {
      const rows = await apiFetch<Conversation[]>("/api/conversations", { token });
      setConversations(rows);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [token]);

  // Public data loads once on mount.
  useEffect(() => {
    refreshCoaches();
    refreshSessions();
  }, [refreshCoaches, refreshSessions]);

  // Conversations are private — (re)load whenever who's logged in changes.
  useEffect(() => {
    refreshConversations();
  }, [currentUser?.id, refreshConversations]);

  const getCoachByUserId = (userId: string) => coachProfiles.find((c) => c.userId === userId);
  const getCoachById = (coachId: string) => coachProfiles.find((c) => c.id === coachId);

  const fetchCoachDetail = async (coachId: string): Promise<CoachProfile> => {
    return apiFetch<CoachProfile>(`/api/coaches/${coachId}`);
  };

  const upsertCoachProfile = async (input: CoachProfileInput): Promise<CoachProfile> => {
    const profile = await apiFetch<CoachProfile>("/api/coaches", {
      method: "POST",
      token,
      body: input,
    });
    await refreshCoaches();
    return profile;
  };

  const getSessionsByCoach = (coachId: string) => sessions.filter((s) => s.coachId === coachId);

  const addSession = async (input: SessionInput): Promise<CoachingSession> => {
    const session = await apiFetch<CoachingSession>("/api/sessions", {
      method: "POST",
      token,
      body: input,
    });
    await refreshSessions();
    return session;
  };

  const deleteSession = async (sessionId: string): Promise<void> => {
    await apiFetch<void>(`/api/sessions/${sessionId}`, { method: "DELETE", token });
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  const getOrCreateConversation = async (
    coachId: string,
    sessionId: string | null
  ): Promise<Conversation> => {
    const conv = await apiFetch<Conversation>("/api/conversations", {
      method: "POST",
      token,
      body: { coachId, sessionId },
    });
    await refreshConversations();
    return conv;
  };

  const sendMessage = async (conversationId: string, text: string): Promise<void> => {
    await apiFetch(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      token,
      body: { text },
    });
    await refreshConversations();
  };

  return (
    <AppDataContext.Provider
      value={{
        coachProfiles,
        sessions,
        conversations,
        isLoadingCoaches,
        isLoadingSessions,
        isLoadingConversations,
        getCoachByUserId,
        getCoachById,
        fetchCoachDetail,
        upsertCoachProfile,
        getSessionsByCoach,
        addSession,
        deleteSession,
        getOrCreateConversation,
        sendMessage,
        refreshConversations,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
