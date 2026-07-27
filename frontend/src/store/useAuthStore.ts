import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Load token from localStorage on initialization
  const initialToken = localStorage.getItem('gw_token');
  let initialUser: User | null = null;
  
  const savedUser = localStorage.getItem('gw_user');
  if (savedUser) {
    try {
      initialUser = JSON.parse(savedUser);
    } catch {
      localStorage.removeItem('gw_user');
    }
  }

  return {
    token: initialToken,
    user: initialUser,
    isAuthenticated: !!initialToken,

    login: (token, user) => {
      localStorage.setItem('gw_token', token);
      localStorage.setItem('gw_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true });
    },

    logout: () => {
      localStorage.removeItem('gw_token');
      localStorage.removeItem('gw_user');
      set({ token: null, user: null, isAuthenticated: false });
    },

    updateUser: (updatedFields) =>
      set((state) => {
        if (!state.user) return {};
        const updatedUser = { ...state.user, ...updatedFields };
        localStorage.setItem('gw_user', JSON.stringify(updatedUser));
        return { user: updatedUser };
      }),
  };
});
