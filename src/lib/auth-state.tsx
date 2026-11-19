import { createContext, useContext, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";

export const AuthContext = createContext<User | null>(null);
export const RecoveryContext = createContext(false);
export function AuthProvider({ user, recovery, children }: { user: User | null; recovery: boolean; children: ReactNode }) {
  return <AuthContext.Provider value={user}><RecoveryContext.Provider value={recovery}>{children}</RecoveryContext.Provider></AuthContext.Provider>;
}
export function useAccount() { return useContext(AuthContext); }
export function useRecovery() { return useContext(RecoveryContext); }