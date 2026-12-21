import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '@/config/permissions';

interface AppState {
  activeUser: string;
  activeRole: UserRole;
  activeBranchId: string;
  activeProjectId: string; // 'ALL' or project id
  theme: 'light' | 'dark';
  tableDensity: 'comfortable' | 'compact';
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  globalSearchOpen: boolean;
  dbReady: boolean;

  setActiveRole: (role: UserRole) => void;
  setActiveBranchId: (branchId: string) => void;
  setActiveProjectId: (projectId: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setTableDensity: (density: 'comfortable' | 'compact') => void;
  toggleSidebar: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setGlobalSearchOpen: (open: boolean) => void;
  setDbReady: (ready: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeUser: 'Arjun Subramanian',
      activeRole: 'Super Administrator',
      activeBranchId: 'ALL',
      activeProjectId: 'ALL',
      theme: 'light',
      tableDensity: 'comfortable',
      sidebarCollapsed: false,
      mobileMenuOpen: false,
      globalSearchOpen: false,
      dbReady: false,

      setActiveRole: (activeRole) => set({ activeRole }),
      setActiveBranchId: (activeBranchId) => set({ activeBranchId }),
      setActiveProjectId: (activeProjectId) => set({ activeProjectId }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      setTableDensity: (tableDensity) => set({ tableDensity }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
      setGlobalSearchOpen: (globalSearchOpen) => set({ globalSearchOpen }),
      setDbReady: (dbReady) => set({ dbReady }),
    }),
    {
      name: 'leo-interior-preferences',
      partialize: (s) => ({
        activeRole: s.activeRole,
        activeBranchId: s.activeBranchId,
        theme: s.theme,
        tableDensity: s.tableDensity,
        sidebarCollapsed: s.sidebarCollapsed,
      }),
    },
  ),
);
