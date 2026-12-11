import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GenreSlug, RegisteredAccount, UserProfile } from '../types';

const DEMO_ACCOUNT: RegisteredAccount = {
  id: 'user-nova',
  username: 'nova_striker',
  displayName: 'Nova Striker',
  email: 'nova@gameverse.io',
  password: 'password123',
  avatar: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=NovaStriker&backgroundColor=7c3aed',
  bio: 'Souls-like enthusiast, sci-fi RPG explorer, and collector of atmospheric indie gems.',
  gamerRank: 'Apex Vanguard',
  favoriteGenres: ['rpg', 'action', 'horror', 'shooter'],
  joinedAt: '2024-03-14T10:00:00Z',
  location: 'Neo Tokyo',
};

export const PRESET_AVATARS = [
  'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=NovaStriker&backgroundColor=7c3aed',
  'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=CyberPhantom&backgroundColor=3b82f6',
  'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=VoidWalker&backgroundColor=a855f7',
  'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=NeonKnight&backgroundColor=06b6d4',
  'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=SolarFlare&backgroundColor=f43f5e',
  'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=PixelRogue&backgroundColor=10b981',
];

interface AuthState {
  currentUser: UserProfile | null;
  accounts: RegisteredAccount[];
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  loginDemo: () => void;
  register: (payload: {
    username: string;
    displayName: string;
    email: string;
    password: string;
    avatar?: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  requestPasswordReset: (email: string) => { ok: boolean; error?: string; resetCode?: string };
  resetPassword: (email: string, newPassword: string) => { ok: boolean; error?: string };
  updateProfile: (updates: Partial<Omit<UserProfile, 'id' | 'joinedAt'>>) => void;
}

function toPublicProfile(account: RegisteredAccount): UserProfile {
  const { password: _password, ...profile } = account;
  return profile;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: toPublicProfile(DEMO_ACCOUNT),
      accounts: [DEMO_ACCOUNT],

      login: (identifier, password) => {
        const cleanId = identifier.trim().toLowerCase();
        const found = get().accounts.find(
          (acc) =>
            (acc.email.toLowerCase() === cleanId || acc.username.toLowerCase() === cleanId) &&
            acc.password === password
        );

        if (!found) {
          return { ok: false, error: 'Invalid email/username or password.' };
        }

        set({ currentUser: toPublicProfile(found) });
        return { ok: true };
      },

      loginDemo: () => {
        const demo = get().accounts.find((a) => a.id === DEMO_ACCOUNT.id) || DEMO_ACCOUNT;
        set({ currentUser: toPublicProfile(demo) });
      },

      register: ({ username, displayName, email, password, avatar }) => {
        const accounts = get().accounts;
        const cleanEmail = email.trim().toLowerCase();
        const cleanUsername = username.trim().toLowerCase();

        if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
          return { ok: false, error: 'An account with this email already exists.' };
        }
        if (accounts.some((a) => a.username.toLowerCase() === cleanUsername)) {
          return { ok: false, error: 'This username is already taken.' };
        }

        const newAccount: RegisteredAccount = {
          id: `user-${Date.now()}`,
          username: cleanUsername,
          displayName: displayName.trim() || username.trim(),
          email: cleanEmail,
          password,
          avatar: avatar || PRESET_AVATARS[1],
          bio: 'Exploring new worlds across GameVerse.',
          gamerRank: 'Rising Explorer',
          favoriteGenres: ['action', 'rpg'] as GenreSlug[],
          joinedAt: new Date().toISOString(),
          location: 'Global Server',
        };

        set({
          accounts: [...accounts, newAccount],
          currentUser: toPublicProfile(newAccount),
        });
        return { ok: true };
      },

      logout: () => {
        set({ currentUser: null });
      },

      requestPasswordReset: (email) => {
        const cleanEmail = email.trim().toLowerCase();
        const exists = get().accounts.some((a) => a.email.toLowerCase() === cleanEmail);
        if (!exists) {
          return { ok: false, error: 'No account found with that email address.' };
        }
        return { ok: true, resetCode: 'GV-4092' };
      },

      resetPassword: (email, newPassword) => {
        const cleanEmail = email.trim().toLowerCase();
        const accounts = get().accounts;
        const idx = accounts.findIndex((a) => a.email.toLowerCase() === cleanEmail);
        if (idx === -1) {
          return { ok: false, error: 'Account not found.' };
        }
        const updated = [...accounts];
        updated[idx] = { ...updated[idx], password: newPassword };
        set({ accounts: updated });
        return { ok: true };
      },

      updateProfile: (updates) => {
        const current = get().currentUser;
        if (!current) return;

        const nextUser: UserProfile = {
          ...current,
          ...updates,
        };

        const accounts = get().accounts.map((acc) =>
          acc.id === current.id ? { ...acc, ...updates } : acc
        );

        set({ currentUser: nextUser, accounts });
      },
    }),
    {
      name: 'gameverse-auth-storage',
    }
  )
);
