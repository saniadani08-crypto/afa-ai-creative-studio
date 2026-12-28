import { createContext, useContext, useState, type ReactNode } from "react";
import { defaultVideoControls, GENJUTSU, MOTION_CONTROL, type GalleryItem, type UserAsset, type VideoControls } from "@/lib/studio";

export type StudioUser = { email: string };

type Store = {
  // Signed-in account; stays null until real sign-in is connected.
  user: StudioUser | null;
  signOut: () => void;
  gallery: GalleryItem[];
  assets: UserAsset[];
  videoControls: VideoControls;
  genjutsuEnabled: boolean;
  genjutsuServers: Record<number, boolean>;
  setGenjutsuServerEnabled: (server: number, enabled: boolean) => void;
  motionEnabled: boolean;
  motionModels: Record<string, boolean>;
  setGenjutsuEnabled: (enabled: boolean) => void;
  setMotionEnabled: (enabled: boolean) => void;
  setMotionModelEnabled: (id: string, enabled: boolean) => void;
  toggleFavorite: (id: string) => void;
  removeGallery: (id: string) => void;
  addAssets: (a: UserAsset[]) => void;
  removeAsset: (id: string) => void;
  setModelEnabled: (id: string, enabled: boolean) => void;
  setResolutionEnabled: (id: string, resolution: string, enabled: boolean) => void;
  setDurationEnabled: (id: string, resolution: string, duration: number, enabled: boolean) => void;
};

const Ctx = createContext<Store | null>(null);

export function StudioProvider({ children, initialUser = null }: { children: ReactNode; initialUser?: StudioUser | null }) {
  const [user, setUser] = useState<StudioUser | null>(initialUser);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [assets, setAssets] = useState<UserAsset[]>([]);
  const [videoControls, setVideoControls] = useState<VideoControls>(defaultVideoControls);
  const [genjutsuEnabled, setGenjutsuEnabled] = useState(true);
  const [genjutsuServers, setGenjutsuServers] = useState<Record<number, boolean>>(() => Object.fromEntries(GENJUTSU.servers.map((server) => [server, true])));
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [motionModels, setMotionModels] = useState<Record<string, boolean>>(() => Object.fromEntries(MOTION_CONTROL.models.map((model) => [model.id, true])));
  const value: Store = {
    user,
    signOut: () => setUser(null),
    gallery,
    assets,
    videoControls,
    genjutsuEnabled, motionEnabled, motionModels, setGenjutsuEnabled, setMotionEnabled,
    genjutsuServers,
    setGenjutsuServerEnabled: (server, enabled) => setGenjutsuServers((current) => current[server] === undefined ? current : { ...current, [server]: enabled }),
    setMotionModelEnabled: (id, enabled) => setMotionModels((current) => current[id] === undefined ? current : { ...current, [id]: enabled }),
    toggleFavorite: (id) => setGallery((g) => g.map((i) => (i.id === id ? { ...i, favorite: !i.favorite } : i))),
    removeGallery: (id) => setGallery((g) => g.filter((i) => i.id !== id)),
    addAssets: (a) => setAssets((s) => [...a, ...s]),
    removeAsset: (id) => setAssets((s) => s.filter((i) => i.id !== id)),
    setModelEnabled: (id, enabled) => setVideoControls((current) => {
      const control = current[id];
      if (!control) return current;
      return { ...current, [id]: { ...control, enabled } };
    }),
    setResolutionEnabled: (id, resolution, enabled) => setVideoControls((current) => {
      const control = current[id];
      if (!control) return current;
      return { ...current, [id]: { ...control, resolutions: { ...control.resolutions, [resolution]: enabled } } };
    }),
    setDurationEnabled: (id, resolution, duration, enabled) => setVideoControls((current) => {
      const control = current[id];
      const durations = control?.durations[resolution];
      if (!control || !durations || durations[duration] === undefined) return current;
      return { ...current, [id]: { ...control, durations: { ...control.durations, [resolution]: { ...durations, [duration]: enabled } } } };
    }),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStudio() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStudio outside StudioProvider");
  return s;
}
