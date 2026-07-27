import { create } from 'zustand';

export interface WallpaperSettings {
  depthStrength: number;
  movementSpeed: number;
  blurAmount: number;
  perspectiveAngle: number;
  smoothness: number;
  invertDepth: boolean;
}

export interface WallpaperLayers {
  foreground: string | null;
  midground: string | null;
  background: string | null;
  depthMap: string | null;
}

interface AppState {
  projectName: string;
  projectId: string | null;
  originalImage: string | null;
  layers: WallpaperLayers;
  settings: WallpaperSettings;
  theme: 'dark' | 'light';
  setProjectName: (name: string) => void;
  setProjectId: (id: string | null) => void;
  setOriginalImage: (url: string | null) => void;
  setLayers: (layers: Partial<WallpaperLayers>) => void;
  updateSettings: (settings: Partial<WallpaperSettings>) => void;
  toggleTheme: () => void;
  resetProject: () => void;
}

const defaultSettings: WallpaperSettings = {
  depthStrength: 35,
  movementSpeed: 1.5,
  blurAmount: 0,
  perspectiveAngle: 20,
  smoothness: 0.08,
  invertDepth: false,
};

const defaultLayers: WallpaperLayers = {
  foreground: null,
  midground: null,
  background: null,
  depthMap: null,
};

export const useAppStore = create<AppState>((set) => ({
  projectName: 'Untitled Wallpaper',
  projectId: null,
  originalImage: null,
  layers: defaultLayers,
  settings: defaultSettings,
  theme: 'dark',

  setProjectName: (name) => set({ projectName: name }),
  setProjectId: (id) => set({ projectId: id }),
  setOriginalImage: (url) => set({ originalImage: url }),
  setLayers: (newLayers) =>
    set((state) => ({ layers: { ...state.layers, ...newLayers } })),
  updateSettings: (newSettings) =>
    set((state) => ({ settings: { ...state.settings, ...newSettings } })),
  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      if (nextTheme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
      return { theme: nextTheme };
    }),
  resetProject: () =>
    set({
      projectName: 'Untitled Wallpaper',
      projectId: null,
      originalImage: null,
      layers: defaultLayers,
      settings: defaultSettings,
    }),
}));
