import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { api } from '../services/api';

export interface Event {
  _id: string; id?: string;
  title: string; type: string;
  date: string; location: string; budget: number; guestCount: number; status: string;
}
export interface GuestGroup {
  _id: string; eventId: string; name: string; color: string; category: string;
  guestCount?: number; rsvp?: { accepted: number; pending: number; rejected: number };
}
export interface Guest {
  _id: string; id?: string; eventId: string;
  groupId?: string | GuestGroup | null;
  name: string; phone: string; email: string;
  status: 'accepted' | 'pending' | 'rejected';
  rsvp?: 'accepted' | 'pending' | 'rejected';
  tableId?: string | null; seatNumber?: number | null;
  checkedIn?: boolean; checkedInAt?: string | null;
}
export interface ChecklistItem {
  _id: string; id?: string; task: string;
  completed?: boolean; status: 'pending' | 'done';
}
export interface Expense { _id: string; eventId: string; category: string; amount: number; note: string; }
export interface AuthUser { _id: string; name: string; email: string; isPremium?: boolean; aiLimitReached?: boolean; aiCreditsUsed?: number; aiCreditsRemaining?: number | null; subscription?: SubscriptionInfo; emailVerified?: boolean; premiumPlan?: string; premiumSince?: string; premiumEnds?: string; subscriptionCancelled?: boolean; }
export interface TableSeat { _id: string; seatNumber: number; guestId: string | null; guestName: string; }
export interface EventTable {
  _id: string; eventId: string; tableName: string;
  category: 'VIP' | 'Family' | 'Friends' | 'Bride Side' | 'Groom Side' | 'General';
  maxSeats: number; seats: TableSeat[];
}
export interface TimelineItem {
  _id: string; eventId: string; title: string; description: string;
  startTime: string; endTime: string; category: string; color: string;
  notes: string; order: number;
}
export interface Notification {
  _id: string; type: string; title: string; message: string;
  read: boolean; eventId?: string; link?: string; createdAt: string;
}
export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  eventId: string;
  timestamp: string;
}
export interface UserSettings {
  push: boolean; email: boolean; whatsapp: boolean; rsvp: boolean;
  darkMode: boolean; animations: boolean;
  ai: boolean; risks: boolean; budget: boolean; checklist: boolean;
  autoAiRefresh: boolean;
}
export interface SubscriptionInfo {
  plan: 'free' | 'monthly' | 'yearly';
  status: 'active' | 'inactive' | 'cancelled';
  startDate?: string;
  endDate?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

// ── AI Credit system — credits stored server-side per user, not in localStorage ──
export const AI_FREE_CREDITS_TOTAL = 15; // must match backend AI_FREE_CREDITS
const SUBSCRIPTION_KEY = 'planit_subscription';

export const getSubscription = (): SubscriptionInfo => {
  try {
    const s = localStorage.getItem(SUBSCRIPTION_KEY);
    return s ? JSON.parse(s) : { plan: 'free', status: 'inactive' };
  } catch { return { plan: 'free', status: 'inactive' }; }
};
export const setSubscription = (info: SubscriptionInfo) => {
  localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(info));
};

interface AppContextType {
  user: AuthUser | null; isAuthenticated: boolean; authLoading: boolean;
  events: Event[]; eventsLoading: boolean;
  notifications: Notification[]; unreadCount: number;
  userSettings: UserSettings;
  // Subscription / AI limit
  subscription: SubscriptionInfo;
  aiCreditsUsed: number;
  aiCreditsRemaining: number | null;
  isAiLocked: boolean;
  isPremium: boolean;
  unlockPremium: (plan: 'monthly' | 'yearly') => Promise<void>;
  cancelSubscription: () => Promise<void>;
  sendVerifyCode: (email: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, verifyCode?: string) => Promise<{ requiresVerification?: boolean }>;
  chatMessages: ChatMessage[];
  sendChatMessage: (eventId: string, question: string) => Promise<void>;
  clearChat: () => void;
  logout: () => void;
  forgotPassword: (email: string) => Promise<{ resetUrl: string; resetToken: string }>;
  resetPassword: (token: string, password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateProfile: (data: { name?: string; email?: string }) => Promise<void>;
  fetchEvents: () => Promise<void>;
  createEvent: (data: any) => Promise<Event>;
  updateEvent: (id: string, data: any) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  getEventById: (id: string) => Event | undefined;
  getGuestsByEvent: (eventId: string, filters?: Record<string, string>) => Promise<Guest[]>;
  addGuest: (data: any) => Promise<Guest>;
  importGuestsCSV: (eventId: string, file: File, groupId?: string) => Promise<{ count: number }>;
  updateGuestRsvp: (guestId: string, status: Guest['status']) => Promise<void>;
  deleteGuest: (guestId: string) => Promise<void>;
  getWhatsAppLink: (eventId: string, guestId: string) => Promise<string>;
  getChecklist: (eventId: string) => Promise<ChecklistItem[]>;
  addChecklistItem: (eventId: string, task: string) => Promise<ChecklistItem>;
  toggleChecklist: (itemId: string, current: ChecklistItem['status']) => Promise<void>;
  deleteChecklistItem: (itemId: string) => Promise<void>;
  getExpenses: (eventId: string) => Promise<Expense[]>;
  addExpense: (data: any) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;
  analyzeEvent: (eventId: string) => Promise<any>;        // costs 1 credit — explicit refresh only
  getCachedAnalysis: (eventId: string) => Promise<any>;   // FREE — returns last saved result
  getBudgetSuggestions: (budget: number, guestCount: number, type: string, summary?: string) => Promise<any>;
  getEventStats: (eventId: string) => Promise<any>;
  getGroups: (eventId: string) => Promise<GuestGroup[]>;
  createGroup: (data: any) => Promise<GuestGroup>;
  updateGroup: (id: string, data: any) => Promise<GuestGroup>;
  deleteGroup: (id: string) => Promise<void>;
  assignGuestToGroup: (groupId: string, guestId: string) => Promise<void>;
  unassignGuestFromGroup: (groupId: string, guestId: string) => Promise<void>;
  getTables: (eventId: string) => Promise<EventTable[]>;
  createTable: (data: any) => Promise<EventTable>;
  updateTable: (id: string, data: any) => Promise<EventTable>;
  deleteTable: (id: string) => Promise<void>;
  assignSeat: (tableId: string, guestId: string, seatNumber: number) => Promise<EventTable>;
  unassignSeat: (tableId: string, guestId: string) => Promise<EventTable>;
  autoAssign: (eventId: string) => Promise<any>;
  resetSeating: (eventId: string) => Promise<void>;
  getTimeline: (eventId: string) => Promise<TimelineItem[]>;
  createTimelineItem: (data: any) => Promise<any>;
  updateTimelineItem: (id: string, data: any) => Promise<any>;
  deleteTimelineItem: (id: string) => Promise<void>;
  reorderTimeline: (eventId: string, orderedIds: string[]) => Promise<TimelineItem[]>;
  checkInGuest: (guestId: string) => Promise<any>;
  checkInByToken: (token: string) => Promise<any>;
  getCheckinStats: (eventId: string) => Promise<any>;
  getGuestQR: (guestId: string) => Promise<any>;
  fetchNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  saveUserSettings: (settings: Partial<UserSettings>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const norm  = (e: any): Event         => ({ ...e, id: e._id });
const normG = (g: any): Guest         => ({ ...g, id: g._id, rsvp: g.status });
const normC = (c: any): ChecklistItem => ({ ...c, id: c._id, completed: c.status === 'done' });

const DEFAULT_SETTINGS: UserSettings = {
  push: true, email: true, whatsapp: true, rsvp: true,
  darkMode: false, animations: true,
  ai: true, risks: true, budget: false, checklist: true,
  autoAiRefresh: true,
};


export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user,            setUser]           = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuth]         = useState(false);
  const [authLoading,     setAuthLoading]    = useState(true);
  const [events,          setEvents]         = useState<Event[]>([]);
  const [eventsLoading,   setEventsLoading]  = useState(false);
  const [notifications,   setNotifications]  = useState<Notification[]>([]);
  const [unreadCount,     setUnreadCount]    = useState(0);
  const [userSettings,    setUserSettings]   = useState<UserSettings>(() => {
    try { const s = localStorage.getItem('planit_settings'); return s ? { ...DEFAULT_SETTINGS, ...JSON.parse(s) } : DEFAULT_SETTINGS; } catch { return DEFAULT_SETTINGS; }
  });
  const [subscription,    setSubscriptionState] = useState<SubscriptionInfo>(() => getSubscription());
  const [aiCreditsUsed,      setAiCreditsUsed]      = useState<number>(0);
  const [aiCreditsRemaining, setAiCreditsRemaining] = useState<number | null>(AI_FREE_CREDITS_TOTAL);
  const [chatMessages,    setChatMessages]   = useState<ChatMessage[]>(() => {
    try { const s = localStorage.getItem('planit_chat'); return s ? JSON.parse(s) : []; } catch { return []; }
  });

  // Derived: is AI locked?
  const isPremium = subscription.plan !== 'free' && subscription.status === 'active';
  const isAiLocked = !isPremium && aiCreditsRemaining !== null && aiCreditsRemaining <= 0;

  useEffect(() => {
    const token = localStorage.getItem('planit_token');
    const saved = localStorage.getItem('planit_user');
    if (token && saved) {
      try {
        const u = JSON.parse(saved);
        // Trust the server-authoritative values stored at last login/AI-call.
        // Never recompute client-side — that causes phantom credit changes.
        const credUsed      = u.aiCreditsUsed      ?? 0;
        const credRemaining = u.isPremium ? null : (u.aiCreditsRemaining ?? Math.max(0, AI_FREE_CREDITS_TOTAL - credUsed));
        setAiCreditsUsed(credUsed);
        setAiCreditsRemaining(credRemaining);
        setUser({ ...u, aiLimitReached: !u.isPremium && credRemaining !== null && credRemaining <= 0 });
        setIsAuth(true);
      } catch {}
    }
    setAuthLoading(false);
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res: any = await api.get('/notifications');
      setNotifications(res.data || []);
      setUnreadCount(res.unreadCount || 0);
    } catch {}
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, fetchNotifications]);

  const login = async (email: string, password: string) => {
    const res: any = await api.post('/auth/login', { email, password });
    localStorage.setItem('planit_token', res.token);
    const u = res.user;
    // Server is authoritative — use exactly what it returns
    const credUsed      = u.aiCreditsUsed      ?? 0;
    const credRemaining = u.isPremium ? null : (u.aiCreditsRemaining ?? Math.max(0, AI_FREE_CREDITS_TOTAL - credUsed));
    setAiCreditsUsed(credUsed);
    setAiCreditsRemaining(credRemaining);
    const userWithLimit = { ...u, aiCreditsUsed: credUsed, aiCreditsRemaining: credRemaining, aiLimitReached: !u.isPremium && credRemaining !== null && credRemaining <= 0 };
    localStorage.setItem('planit_user', JSON.stringify(userWithLimit));
    setUser(userWithLimit);
    setIsAuth(true);
  };

  const sendVerifyCode = async (email: string, name: string) => {
    await api.post('/auth/send-verify-code', { email, name });
  };

  const register = async (name: string, email: string, password: string, verifyCode?: string) => {
    const res: any = await api.post('/auth/register', { name, email, password, verifyCode });
    if (res.requiresVerification) return { requiresVerification: true };
    localStorage.setItem('planit_token', res.token);
    const u = res.user;
    // New users start with 0 credits used = AI_FREE_CREDITS_TOTAL remaining
    // Server is authoritative — use what it returns
    const credUsed      = u.aiCreditsUsed      ?? 0;
    const credRemaining = u.isPremium ? null : (u.aiCreditsRemaining ?? Math.max(0, AI_FREE_CREDITS_TOTAL - credUsed));
    setAiCreditsUsed(credUsed);
    setAiCreditsRemaining(credRemaining);
    const userWithLimit = { ...u, aiCreditsUsed: credUsed, aiCreditsRemaining: credRemaining, aiLimitReached: false };
    localStorage.setItem('planit_user', JSON.stringify(userWithLimit));
    setUser(userWithLimit);
    setIsAuth(true);
    return {};
  };

  const logout = () => {
    // Clear ALL user data to prevent cross-user session contamination
    localStorage.removeItem('planit_token');
    localStorage.removeItem('planit_user');
    localStorage.removeItem(SUBSCRIPTION_KEY);
    // Reset all UI state to defaults — next login will load the correct user's credits from server
    setUser(null);
    setIsAuth(false);
    setEvents([]);
    setNotifications([]);
    setUnreadCount(0);
    setAiCreditsUsed(0);
    setAiCreditsRemaining(null);
    // Also clear subscription state
    const defaultSub: SubscriptionInfo = { plan: 'free', status: 'inactive', startDate: new Date(), endDate: null };
    setSubscription(defaultSub);
  };

  const forgotPassword = async (email: string) => {
    const res: any = await api.post('/auth/forgot-password', { email });
    return { resetUrl: res.resetUrl, resetToken: res.resetToken };
  };

  const resetPassword = async (token: string, password: string) => {
    const res: any = await api.post('/auth/reset-password', { token, password });
    if (res.token) { localStorage.setItem('planit_token', res.token); localStorage.setItem('planit_user', JSON.stringify(res.user)); setUser(res.user); setIsAuth(true); }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    await api.put('/auth/change-password', { currentPassword, newPassword });
  };

  const updateProfile = async (data: { name?: string; email?: string }) => {
    const res: any = await api.put('/auth/profile', data);
    const updated = res.data || res.user;
    if (updated) { localStorage.setItem('planit_user', JSON.stringify(updated)); setUser(updated); }
  };

  const fetchEvents = async () => {
    setEventsLoading(true);
    try { const res: any = await api.get('/events'); setEvents(res.data.map(norm)); }
    finally { setEventsLoading(false); }
  };

  const createEvent = async (data: any): Promise<Event> => {
    const res: any = await api.post('/events', data);
    const ev = norm(res.data);
    setEvents(p => [ev, ...p]);
    // Creating an event does NOT affect AI credits.
    // Credits are only deducted by the backend after a successful /api/ai/* response.
    return ev;
  };

  const updateEvent = async (id: string, data: any) => {
    const res: any = await api.put(`/events/${id}`, data);
    setEvents(p => p.map(e => e._id === id ? norm(res.data) : e));
  };

  const deleteEvent = async (id: string) => {
    await api.delete(`/events/${id}`);
    setEvents(p => p.filter(e => e._id !== id));
  };

  const getEventById = (id: string) => events.find(e => e._id === id || e.id === id);

  const getGuestsByEvent = async (eventId: string, filters?: Record<string, string>): Promise<Guest[]> => {
    const params = filters ? '?' + new URLSearchParams(filters).toString() : '';
    const res: any = await api.get(`/guests/${eventId}${params}`);
    return res.data.map(normG);
  };

  const addGuest = async (data: any): Promise<Guest> => {
    const res: any = await api.post('/guests', data); return normG(res.data);
  };

  const importGuestsCSV = async (eventId: string, file: File, groupId?: string) => {
    const fd = new FormData(); fd.append('file', file); fd.append('eventId', eventId);
    if (groupId) fd.append('groupId', groupId);
    const res: any = await api.upload('/guests/import-csv', fd); return { count: res.count };
  };

  const updateGuestRsvp = async (guestId: string, status: Guest['status']) => {
    await api.post(`/rsvp/${guestId}`, { status });
  };

  const deleteGuest = async (guestId: string) => { await api.delete(`/guests/${guestId}`); };

  const getWhatsAppLink = async (eventId: string, guestId: string): Promise<string> => {
    const res: any = await api.get(`/guests/${eventId}/whatsapp/${guestId}`); return res.data.link;
  };

  const getChecklist = async (eventId: string): Promise<ChecklistItem[]> => {
    const res: any = await api.get(`/checklist/${eventId}`); return res.data.map(normC);
  };

  const addChecklistItem = async (eventId: string, task: string): Promise<ChecklistItem> => {
    const res: any = await api.post('/checklist', { eventId, task }); return normC(res.data);
  };

  const toggleChecklist = async (itemId: string, current: ChecklistItem['status']) => {
    await api.put(`/checklist/${itemId}`, { status: current === 'done' ? 'pending' : 'done' });
  };

  const deleteChecklistItem = async (itemId: string) => { await api.delete(`/checklist/${itemId}`); };

  const getExpenses = async (eventId: string): Promise<Expense[]> => {
    const res: any = await api.get(`/expenses/${eventId}`); return res.data;
  };

  const addExpense = async (data: any): Promise<Expense> => {
    const res: any = await api.post('/expenses', data); return res.data;
  };

  const deleteExpense = async (id: string) => { await api.delete(`/expenses/${id}`); };

  // After any AI call, sync the server-authoritative credit count.
  // The server is the source of truth — never compute credits client-side.
  const syncCreditsFromResponse = (res: any) => {
    // Only sync if server explicitly returned a credit count
    if (res.aiCreditsRemaining === undefined) return;
    const remaining = res.aiCreditsRemaining; // null = premium (unlimited), number = free user
    setAiCreditsRemaining(remaining);
    if (remaining !== null) {
      const used = Math.max(0, AI_FREE_CREDITS_TOTAL - remaining);
      setAiCreditsUsed(used);
      // Persist to localStorage so page reload shows correct state
      try {
        const saved = localStorage.getItem('planit_user');
        if (saved) {
          const u = JSON.parse(saved);
          const updated = { ...u, aiCreditsUsed: used, aiCreditsRemaining: remaining, aiLimitReached: remaining <= 0 };
          localStorage.setItem('planit_user', JSON.stringify(updated));
          setUser(updated);
        }
      } catch {}
    }
  };

  const analyzeEvent = async (eventId: string) => {
    // PAID call — deducts 1 credit. Only call on explicit user "Refresh" action.
    const res: any = await api.get(`/ai/analyze/${eventId}`);
    syncCreditsFromResponse(res);
    return res.data;
  };

  const getCachedAnalysis = async (eventId: string) => {
    // FREE call — returns last saved result, zero credits deducted.
    // Use this for all auto-loads (page load, component mount, etc.)
    const res: any = await api.get(`/ai/cached/${eventId}`);
    // Still sync credits from response (server always returns current count)
    syncCreditsFromResponse(res);
    return res.data; // may be null if no analysis has ever been run
  };

  const getBudgetSuggestions = async (budget: number, guestCount: number, type: string, summary?: string) => {
    const res: any = await api.post('/ai/budget-suggestions', { budget, guestCount, type, summary });
    syncCreditsFromResponse(res);
    return res.data;
  };

  const getEventStats = async (eventId: string) => {
    const res: any = await api.get(`/events/${eventId}/stats`); return res.data;
  };

  // Groups
  const getGroups = async (eventId: string): Promise<GuestGroup[]> => {
    const res: any = await api.get(`/groups/${eventId}`); return res.data;
  };
  const createGroup = async (data: any): Promise<GuestGroup> => {
    const res: any = await api.post('/groups', data); return res.data;
  };
  const updateGroup = async (id: string, data: any): Promise<GuestGroup> => {
    const res: any = await api.put(`/groups/${id}`, data); return res.data;
  };
  const deleteGroup = async (id: string) => { await api.delete(`/groups/${id}`); };
  const assignGuestToGroup = async (groupId: string, guestId: string) => {
    await api.post(`/groups/${groupId}/assign`, { guestId });
  };
  const unassignGuestFromGroup = async (groupId: string, guestId: string) => {
    await api.delete(`/groups/${groupId}/assign/${guestId}`);
  };

  // Seating
  const getTables = async (eventId: string): Promise<EventTable[]> => {
    const res: any = await api.get(`/seating/${eventId}`); return res.data;
  };
  const createTable = async (data: any): Promise<EventTable> => {
    const res: any = await api.post('/seating', data); return res.data;
  };
  const updateTable = async (id: string, data: any): Promise<EventTable> => {
    const res: any = await api.put(`/seating/${id}`, data); return res.data;
  };
  const deleteTable = async (id: string) => { await api.delete(`/seating/${id}`); };
  const assignSeat = async (tableId: string, guestId: string, seatNumber: number): Promise<EventTable> => {
    const res: any = await api.post(`/seating/${tableId}/assign`, { guestId, seatNumber }); return res.data;
  };
  const unassignSeat = async (tableId: string, guestId: string): Promise<EventTable> => {
    const res: any = await api.delete(`/seating/${tableId}/unassign/${guestId}`); return res.data;
  };
  const autoAssign = async (eventId: string) => {
    const res: any = await api.post(`/seating/${eventId}/auto-assign`); return res;
  };
  const resetSeating = async (eventId: string) => { await api.post(`/seating/${eventId}/reset`); };

  // Timeline
  const getTimeline = async (eventId: string): Promise<TimelineItem[]> => {
    const res: any = await api.get(`/timeline/${eventId}`); return res.data;
  };
  const createTimelineItem = async (data: any) => {
    const res: any = await api.post('/timeline', data); return res;
  };
  const updateTimelineItem = async (id: string, data: any) => {
    const res: any = await api.put(`/timeline/${id}`, data); return res;
  };
  const deleteTimelineItem = async (id: string) => { await api.delete(`/timeline/${id}`); };
  const reorderTimeline = async (eventId: string, orderedIds: string[]): Promise<TimelineItem[]> => {
    const res: any = await api.put(`/timeline/${eventId}/reorder`, { orderedIds }); return res.data;
  };

  // Check-in
  const checkInGuest = async (guestId: string) => {
    const res: any = await api.post(`/rsvp/checkin/${guestId}`); return res;
  };
  const checkInByToken = async (token: string) => {
    const res: any = await api.post(`/rsvp/checkin-token/${token}`); return res;
  };
  const getCheckinStats = async (eventId: string) => {
    const res: any = await api.get(`/rsvp/event/${eventId}/checkin-stats`); return res.data;
  };
  const getGuestQR = async (guestId: string) => {
    const res: any = await api.get(`/rsvp/qr/${guestId}`); return res.data;
  };

  // Notifications
  const markNotificationRead = async (id: string) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications(p => p.map(n => n._id === id ? { ...n, read: true } : n));
    setUnreadCount(p => Math.max(0, p - 1));
  };
  const markAllNotificationsRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications(p => p.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };
  const deleteNotification = async (id: string) => {
    await api.delete(`/notifications/${id}`);
    setNotifications(p => p.filter(n => n._id !== id));
  };

  const saveUserSettings = (settings: Partial<UserSettings>) => {
    const merged = { ...userSettings, ...settings };
    setUserSettings(merged);
    localStorage.setItem('planit_settings', JSON.stringify(merged));
  };

  // Unlock premium after successful Stripe payment
  const unlockPremium = async (plan: 'monthly' | 'yearly', cardLast4: string = '4242') => {
    const res: any = await api.post('/billing/checkout', { plan, cardLast4 });
    
    if (res.success && res.user) {
      const info = res.user.subscription || {
        plan,
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: plan === 'yearly'
          ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };
      
      setSubscription(info);
      setSubscriptionState(info);
      
      const updatedUser = { 
        ...res.user, 
        isPremium: true, 
        aiLimitReached: false, 
        subscription: info,
        premiumPlan: plan,
        premiumSince: res.user.premiumSince,
        premiumEnds: res.user.premiumEnds,
        subscriptionCancelled: false,
      };
      
      localStorage.setItem('planit_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setAiCreditsRemaining(null);
    }
  };

  const cancelSubscription = async () => {
    const res: any = await api.post('/billing/cancel', {});
    if (res.success) {
      const updatedUser = { ...user!, subscriptionCancelled: true, premiumEnds: res.premiumEnds };
      localStorage.setItem('planit_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      const updatedSub = { ...subscription, status: 'cancelled' as const };
      setSubscription(updatedSub);
      setSubscriptionState(updatedSub);
    }
  };

  // Chat — persisted to localStorage
  const sendChatMessage = async (eventId: string, question: string) => {
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: question, eventId, timestamp: new Date().toISOString() };
    const updated = [...chatMessages, userMsg];
    setChatMessages(updated);
    localStorage.setItem('planit_chat', JSON.stringify(updated));
    try {
      const res: any = await api.post('/ai/chat', { eventId, question });
      const aiMsg: ChatMessage = { id: (Date.now()+1).toString(), role: 'ai', text: res.data.answer, eventId, timestamp: new Date().toISOString() };
      const final = [...updated, aiMsg];
      setChatMessages(final);
      localStorage.setItem('planit_chat', JSON.stringify(final));
    } catch (e: any) {
      const errMsg: ChatMessage = { id: (Date.now()+1).toString(), role: 'ai', text: `Error: ${e.message}`, eventId, timestamp: new Date().toISOString() };
      const final = [...updated, errMsg];
      setChatMessages(final);
      localStorage.setItem('planit_chat', JSON.stringify(final));
    }
  };

  const clearChat = () => {
    setChatMessages([]);
    localStorage.removeItem('planit_chat');
  };

  return (
    <AppContext.Provider value={{
      user, isAuthenticated, authLoading, events, eventsLoading,
      notifications, unreadCount, userSettings,
      subscription, aiCreditsUsed, aiCreditsRemaining, isAiLocked, isPremium,
      unlockPremium,
      cancelSubscription,
      sendVerifyCode,
      login, register, logout, forgotPassword, resetPassword, changePassword, updateProfile,
      fetchEvents, createEvent, updateEvent, deleteEvent, getEventById,
      getGuestsByEvent, addGuest, importGuestsCSV, updateGuestRsvp, deleteGuest, getWhatsAppLink,
      getChecklist, addChecklistItem, toggleChecklist, deleteChecklistItem,
      getExpenses, addExpense, deleteExpense,
      analyzeEvent, getCachedAnalysis, getBudgetSuggestions, getEventStats,
      getGroups, createGroup, updateGroup, deleteGroup, assignGuestToGroup, unassignGuestFromGroup,
      getTables, createTable, updateTable, deleteTable, assignSeat, unassignSeat, autoAssign, resetSeating,
      getTimeline, createTimelineItem, updateTimelineItem, deleteTimelineItem, reorderTimeline,
      checkInGuest, checkInByToken, getCheckinStats, getGuestQR,
      fetchNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification,
      saveUserSettings,
      chatMessages, sendChatMessage, clearChat,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
