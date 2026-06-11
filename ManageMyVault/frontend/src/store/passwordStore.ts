import { create } from 'zustand';
import { passwordApi } from '../services/passwords';
import type { PasswordResponseDto, RevealPasswordResponse } from '../services/passwords';

interface PasswordState {
    passwords: PasswordResponseDto[];
    isLoading: boolean;
    error: string | null;
    selectedPassword: PasswordResponseDto | null;
    revealedPassword: RevealPasswordResponse | null;
    revealedId: string | null;

    fetchPasswords: (orgIds?: string[]) => Promise<void>;
    createPassword: (data: any) => Promise<void>;
    updatePassword: (id: string, data: any) => Promise<void>;
    revealPassword: (id: string, reason?: string) => Promise<void>;
    clearRevealed: () => void;
    setSelectedPassword: (password: PasswordResponseDto | null) => void;
    rotatePassword: (id: string, newPassword?: string) => Promise<void>;
}

export const usePasswordStore = create<PasswordState>((set, get) => ({
    passwords: [],
    isLoading: false,
    error: null,
    selectedPassword: null,
    revealedPassword: null,
    revealedId: null,

    fetchPasswords: async (orgIds?: string[]) => {
        set({ isLoading: true, error: null });
        try {
            const passwords = await passwordApi.getAllVisible(orgIds);
            set({ passwords, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    createPassword: async (data: any) => {
        set({ isLoading: true, error: null });
        try {
            const newPassword = await passwordApi.create(data);
            set((state) => ({
                passwords: [...state.passwords, newPassword],
                isLoading: false
            }));
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    updatePassword: async (id: string, data: any) => {
        set({ isLoading: true, error: null });
        try {
            const updated = await passwordApi.update(id, data);
            set((state) => ({
                passwords: state.passwords.map(p => p.id === id ? updated : p),
                selectedPassword: state.selectedPassword?.id === id ? updated : state.selectedPassword,
                isLoading: false
            }));
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    revealPassword: async (id: string, reason?: string) => {
        set({ isLoading: true, error: null });
        try {
            const revealed = await passwordApi.reveal(id, reason);
            set({ revealedPassword: revealed, revealedId: id, isLoading: false });
            
            // Auto clear after the timeout provided by backend
            setTimeout(() => {
                const state = get();
                if (state.revealedId === id) {
                    set({ revealedPassword: null, revealedId: null });
                }
            }, revealed.expiresInSeconds * 1000);

        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    clearRevealed: () => {
        set({ revealedPassword: null, revealedId: null });
    },

    setSelectedPassword: (password) => {
        set({ selectedPassword: password });
        if (!password) {
            set({ revealedPassword: null, revealedId: null }); // clear reveal when unselecting
        }
    },

    rotatePassword: async (id: string, newPassword?: string) => {
        set({ isLoading: true, error: null });
        try {
            const updated = await passwordApi.rotate(id, newPassword);
            set((state) => ({
                passwords: state.passwords.map(p => p.id === id ? updated : p),
                selectedPassword: state.selectedPassword?.id === id ? updated : state.selectedPassword,
                isLoading: false
            }));
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    }
}));
