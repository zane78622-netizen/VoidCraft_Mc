import type { Database, Json } from '@/integrations/supabase/types';
export type RecordRow = Database['public']['Tables']['records']['Row'];
export type Rank = Database['public']['Tables']['ranks']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export const ticketCategories = ['Technical Support', 'Complaints', 'Player Reports', 'Unban Requests', 'General Questions', 'Other Issues'] as const;
export const permissionKeys = ['staff', 'tickets', 'applications', 'rules', 'punishments', 'announcements', 'settings', 'audit'] as const;
export const defaultRanks = ['T-Helper', 'Helper', 'Moderator', 'Admin', 'Supervisor', 'Manager', 'Co-Founder', 'Founder'] as const;
export function hasPermission(rank: Rank | undefined, overrides: { permission: string; allowed: boolean }[], key: string) {
  if (rank?.system_key === 'founder') return true;
  const override = overrides.find(o => o.permission === key);
  return override?.allowed ?? Boolean(rank?.permissions.includes(key));
}
export function payloadObject(payload: Json): { [key: string]: Json | undefined } {
  return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
}
export function getQuestions(payload: Json) {
  const questions = payloadObject(payload)['questions'];
  return Array.isArray(questions) ? questions.filter((q): q is string => typeof q === 'string') : [];
}
export function ticketTransitions(status: string) {
  return status === 'Closed' ? ['Open'] : ['In progress', 'Closed'];
}
export function isOnline(lastSeen: string | null) {
  return Boolean(lastSeen && Date.now() - new Date(lastSeen).getTime() < 5 * 60 * 1000);
}
export function relativeTime(date: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}
export function recordNumber(r: RecordRow) { return `#VC-${String(r.number).padStart(4, '0')}`; }
