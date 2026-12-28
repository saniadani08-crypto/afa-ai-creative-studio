import type { Key, Lang } from "./i18n";
import seedanceIcon from "@/assets/model-seedance-icon.png.asset.json";
import seedanceCover from "@/assets/model-seedance.jpg.asset.json";
import wanIcon from "@/assets/model-wan-icon.png.asset.json";
import happywanCover from "@/assets/model-happywan.jpg.asset.json";
import happywanPrimeCover from "@/assets/model-happywan-prime.jpg.asset.json";
import wanCover from "@/assets/model-wan.jpg.asset.json";
import wanPrimeCover from "@/assets/model-wan-prime.jpg.asset.json";
import geminiIcon from "@/assets/model-gemini-icon.png.asset.json";
import geminiCover from "@/assets/model-gemini-omni.jpg.asset.json";
import seedanceFlashCover from "@/assets/model-seedance-flash-cheetah.jpg.asset.json";
import muse2Icon from "@/assets/model-muse-2-icon.png.asset.json";
import muse2Cover from "@/assets/model-muse-2-cover.png.asset.json";
import shipCover from "@/assets/model-server-ship.webp.asset.json";
import astronautCover from "@/assets/model-server-astronaut.webp.asset.json";
import horseCover from "@/assets/model-server-horse.webp.asset.json";
import ballerinaCover from "@/assets/model-server-ballerina.webp.asset.json";
import jellyfishCover from "@/assets/model-server-jellyfish.webp.asset.json";
import samuraiCover from "@/assets/model-server-samurai.webp.asset.json";
import balloonsCover from "@/assets/model-server-balloons.webp.asset.json";
import carCover from "@/assets/model-server-car.webp.asset.json";
import dragonCover from "@/assets/model-server-dragon.webp.asset.json";
import helicopterCover from "@/assets/model-server-helicopter.webp.asset.json";
import icebergCover from "@/assets/model-server-iceberg.webp.asset.json";
import clockworkCover from "@/assets/model-server-clockwork.webp.asset.json";
import mushroomsCover from "@/assets/model-server-mushrooms.webp.asset.json";
import templeCover from "@/assets/model-server-temple.webp.asset.json";
import waterfallCover from "@/assets/model-server-waterfall.webp.asset.json";
import perfumeCover from "@/assets/model-server-perfume.webp.asset.json";
import { translate } from "./i18n";

export type MediaKind = "video" | "image" | "audio";

export type VideoModel = {
  id: string;
  name: string;
  baseModelId?: string;
  server?: 2 | 3;
  description: Record<Lang, string>;
  glyph: "wave" | "bolt" | "wing" | "crest";
  // Optional artwork: icon replaces the drawn glyph, cover is the picture on the dashboard card.
  icon?: string;
  cover?: string;
  // Compact generator framing is independent of dashboard artwork.
  videoCoverPosition?: string;
  available: boolean;
  aspectRatios: string[];
  resolutions: string[];
  durations: number[];
  maxPromptChars: number;
  refLimits?: RefLimits;
  modes?: VideoMode[];
} & (
  | { pricing: "per-second"; creditsPerSecond: number }
  | { pricing: "flat"; creditsPerVideo: number }
  | { pricing: "matrix"; creditsByResolution: Record<string, Record<number, number>> }
);

// Reference limits per model; a model without refLimits has no rules yet.
export type RefLimits = { maxImages: number; maxVideos?: number; maxAudios?: number; maxVideoSeconds: number; maxAudioSeconds: number; maxDurationWithMedia?: number };

export type VideoModeId = "text-to-video" | "frame-to-video" | "reference-to-video";
export type VideoMode = {
  id: VideoModeId;
  labelKey: Extract<Key, "mode_text_video" | "mode_frame_video" | "mode_reference_video">;
  refLimits?: RefLimits;
  minImages?: number;
};
export const REF_VIDEO_MAX_BYTES = 100 * 1024 * 1024;
export const REF_AUDIO_MAX_BYTES = 15 * 1024 * 1024;
const SEEDANCE_REFS: RefLimits = { maxImages: 30, maxVideos: 1, maxAudios: 1, maxVideoSeconds: 30, maxAudioSeconds: 30 };
const SEEDANCE_FLASH_REFS: RefLimits = { ...SEEDANCE_REFS, maxImages: 10 };
const FALCON_REFS: RefLimits = { maxImages: 50, maxVideos: 1, maxAudios: 1, maxVideoSeconds: 45, maxAudioSeconds: 45 };
// With any video/audio reference, Wan caps both the files and the generated video at 15 seconds.
const WAN_REFS: RefLimits = { maxImages: 10, maxVideos: 10, maxAudios: 10, maxVideoSeconds: 15, maxAudioSeconds: 15, maxDurationWithMedia: 15 };
const OMNI_REFS: RefLimits = { maxImages: 10, maxVideos: 0, maxAudios: 0, maxVideoSeconds: 0, maxAudioSeconds: 0 };

export type RefIssue = { key: "ref_max_images" | "ref_max_videos" | "ref_max_audios" | "ref_video_total" | "ref_audio_total" | "ref_video_format" | "ref_audio_format" | "ref_over_duration" | "ref_video_size" | "ref_audio_size" | "ref_unreadable" | "ref_media_duration_cap"; n: number };
export type VideoRefIssue = RefIssue | { key: "ref_min_images"; n: number };

// Video MP4/MOV, audio MP3/WAV, judged by file name because picked assets keep no mime type.
export function refFormatOk(kind: MediaKind, name: string): boolean {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (kind === "video") return ext === "mp4" || ext === "mov";
  if (kind === "audio") return ext === "mp3" || ext === "wav";
  return true;
}

// seconds: length of each video/audio reference by id. duration: the length the user chose, or null.
export function checkRefs(limits: RefLimits, refs: { id: string; kind: MediaKind; name: string; size?: number }[], seconds: Record<string, number> | null, duration: number | null): RefIssue | null {
  const of = (k: MediaKind) => refs.filter((r) => r.kind === k);
  const total = (k: MediaKind) => of(k).reduce((sum, r) => sum + (seconds?.[r.id] ?? 0), 0);
  if (of("image").length > limits.maxImages) return { key: "ref_max_images", n: limits.maxImages };
  if (limits.maxVideos !== undefined && of("video").length > limits.maxVideos) return { key: "ref_max_videos", n: limits.maxVideos };
  if (limits.maxAudios !== undefined && of("audio").length > limits.maxAudios) return { key: "ref_max_audios", n: limits.maxAudios };
  if (of("video").some((r) => !refFormatOk("video", r.name))) return { key: "ref_video_format", n: 0 };
  if (of("audio").some((r) => !refFormatOk("audio", r.name))) return { key: "ref_audio_format", n: 0 };
  if (of("video").some((r) => (r.size ?? 0) > REF_VIDEO_MAX_BYTES)) return { key: "ref_video_size", n: 100 };
  if (of("audio").some((r) => (r.size ?? 0) > REF_AUDIO_MAX_BYTES)) return { key: "ref_audio_size", n: 15 };
  if (limits.maxDurationWithMedia !== undefined && duration !== null && duration > limits.maxDurationWithMedia && refs.some((r) => r.kind !== "image")) return { key: "ref_media_duration_cap", n: limits.maxDurationWithMedia };
  if (seconds === null) return null;
  if (refs.some((r) => r.kind !== "image" && !(Number.isFinite(seconds[r.id]) && (seconds[r.id] ?? 0) > 0))) return { key: "ref_unreadable", n: 0 };
  if (limits.maxDurationWithMedia !== undefined && refs.some((r) => r.kind !== "image" && (seconds[r.id] ?? 0) > limits.maxDurationWithMedia!)) return { key: "ref_over_duration", n: limits.maxDurationWithMedia };
  if (total("video") > limits.maxVideoSeconds) return { key: "ref_video_total", n: limits.maxVideoSeconds };
  if (total("audio") > limits.maxAudioSeconds) return { key: "ref_audio_total", n: limits.maxAudioSeconds };
  if (duration !== null && (total("video") > duration || total("audio") > duration)) return { key: "ref_over_duration", n: duration };
  return null;
}

export function checkModeRefs(mode: VideoMode, refs: { id: string; kind: MediaKind; name: string; size?: number }[], seconds: Record<string, number> | null, duration: number | null): VideoRefIssue | null {
  const imageCount = refs.filter((ref) => ref.kind === "image").length;
  if (mode.minImages !== undefined && imageCount < mode.minImages) return { key: "ref_min_images", n: mode.minImages };
  return mode.refLimits ? checkRefs(mode.refLimits, refs, seconds, duration) : null;
}

// Capabilities are placeholders until the provider API is connected; keep this list as the single place to edit models.
const RATIOS = ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];
const RESOLUTIONS = ["480p", "720p"];
const WAN_RESOLUTIONS = ["480p", "720p", "1080p"];
const SEEDANCE_DURATIONS = [5, 15, 30];
const FALCON_DURATIONS = [5, 15, 30, 45];
const MUSE2_RATIOS = ["9:16", "16:9", "1:1", "4:3", "3:4", "21:9"];
const MUSE2_DURATIONS = [10, 15, 30, 45, 60];
const MUSE2_PRICES = {
  "720p": { 10: 100, 15: 125, 30: 200, 45: 300, 60: 400 },
  "1080p": { 10: 200, 15: 225, 30: 300, 45: 400, 60: 500 },
};
const muse2ImageRefs = (maxImages: number): RefLimits => ({ maxImages, maxVideos: 0, maxAudios: 0, maxVideoSeconds: 0, maxAudioSeconds: 0 });

const BASE_VIDEO_MODELS: VideoModel[] = [
  { id: "seedance-2.5", name: "Seedance 2.5", description: { id: "Gerakan sinematik dengan detail tinggi.", en: "Cinematic motion with rich detail.", ms: "Gerakan sinematik dengan perincian tinggi.", ar: "حركة سينمائية بتفاصيل عالية.", zh: "电影级运镜，细节丰富。" }, glyph: "wave", icon: seedanceIcon.url, cover: seedanceCover.url, videoCoverPosition: "85% 15%", available: false, aspectRatios: RATIOS, resolutions: RESOLUTIONS, durations: SEEDANCE_DURATIONS, pricing: "per-second", creditsPerSecond: 8, refLimits: SEEDANCE_REFS, maxPromptChars: 20000 },
  { id: "seedance-2.5-flash", name: "Seedance 2.5 Flash", description: { id: "Hasil cepat untuk eksplorasi ide.", en: "Fast results for exploring ideas.", ms: "Hasil pantas untuk meneroka idea.", ar: "نتائج سريعة لاستكشاف الأفكار.", zh: "快速出片，适合探索创意。" }, glyph: "bolt", icon: seedanceIcon.url, cover: seedanceFlashCover.url, available: false, aspectRatios: RATIOS, resolutions: RESOLUTIONS, durations: SEEDANCE_DURATIONS, pricing: "per-second", creditsPerSecond: 4, refLimits: SEEDANCE_FLASH_REFS, maxPromptChars: 15000 },
  { id: "black-falcon", name: "HappyWan", description: { id: "Kontrol kamera presisi dan realistis.", en: "Precise, realistic camera control.", ms: "Kawalan kamera yang tepat dan realistik.", ar: "تحكم دقيق وواقعي بالكاميرا.", zh: "精准、真实的镜头控制。" }, glyph: "wing", icon: wanIcon.url, cover: happywanCover.url, available: false, aspectRatios: RATIOS, resolutions: RESOLUTIONS, durations: FALCON_DURATIONS, pricing: "per-second", creditsPerSecond: 10, refLimits: FALCON_REFS, maxPromptChars: 20000 },
  // Description, credits and prompt limit for Prime are placeholders until the owner confirms them.
  { id: "black-falcon-prime", name: "HappyWan Prime", description: { id: "Kualitas tertinggi untuk hasil akhir.", en: "Top quality for final results.", ms: "Kualiti tertinggi untuk hasil akhir.", ar: "أعلى جودة للنتائج النهائية.", zh: "最高画质，适合成片。" }, glyph: "crest", icon: wanIcon.url, cover: happywanPrimeCover.url, available: false, aspectRatios: RATIOS, resolutions: RESOLUTIONS, durations: FALCON_DURATIONS, pricing: "per-second", creditsPerSecond: 14, refLimits: FALCON_REFS, maxPromptChars: 20000 },
  { id: "wan-3.0", name: "Wan 3.0", description: { id: "Video realistis dengan gerakan yang natural.", en: "Realistic video with natural motion.", ms: "Video realistik dengan gerakan semula jadi.", ar: "فيديو واقعي بحركة طبيعية.", zh: "动作自然的逼真视频。" }, glyph: "wave", icon: wanIcon.url, cover: wanCover.url, available: false, aspectRatios: RATIOS, resolutions: WAN_RESOLUTIONS, durations: SEEDANCE_DURATIONS, pricing: "flat", creditsPerVideo: 300, refLimits: WAN_REFS, maxPromptChars: 20000 },
  { id: "wan-3.0-prime", name: "Wan 3.0 Prime", description: { id: "Detail dan konsistensi karakter kelas premium.", en: "Premium detail and character consistency.", ms: "Perincian premium dan konsistensi watak.", ar: "تفاصيل فائقة وثبات ممتاز للشخصيات.", zh: "高级细节与角色一致性。" }, glyph: "crest", icon: wanIcon.url, cover: wanPrimeCover.url, available: false, aspectRatios: RATIOS, resolutions: WAN_RESOLUTIONS, durations: SEEDANCE_DURATIONS, pricing: "flat", creditsPerVideo: 600, refLimits: WAN_REFS, maxPromptChars: 20000 },
  { id: "gemini-omni-1.2-flash", name: "Gemini Omni 1.2 Flash", description: { id: "Generasi video cepat untuk format vertikal dan horizontal.", en: "Fast video generation for vertical and horizontal formats.", ms: "Penjanaan video pantas untuk format menegak dan mendatar.", ar: "إنشاء سريع للفيديو بالتنسيقين العمودي والأفقي.", zh: "快速生成竖屏与横屏视频。" }, glyph: "bolt", icon: geminiIcon.url, cover: geminiCover.url, available: false, aspectRatios: ["9:16", "16:9"], resolutions: ["720p", "1080p"], durations: [5, 10, 15], pricing: "flat", creditsPerVideo: 200, refLimits: OMNI_REFS, maxPromptChars: 15000 },
  {
    id: "muse-2",
    name: "Muse 2",
    description: {
      id: "Wujudkan visi Anda dalam video hingga 60 detik.",
      en: "Bring your vision to life in videos up to 60 seconds.",
      ms: "Realisasikan visi anda dalam video sehingga 60 saat.",
      ar: "حوّل رؤيتك إلى فيديو تصل مدته إلى 60 ثانية.",
      zh: "将您的构想呈现为长达60秒的视频。",
    },
    glyph: "crest",
    icon: muse2Icon.url,
    cover: muse2Cover.url,
    videoCoverPosition: "75% 50%",
    available: false,
    aspectRatios: MUSE2_RATIOS,
    resolutions: ["720p", "1080p"],
    durations: MUSE2_DURATIONS,
    pricing: "matrix",
    creditsByResolution: MUSE2_PRICES,
    maxPromptChars: 12000,
    modes: [
      { id: "text-to-video", labelKey: "mode_text_video" },
      { id: "frame-to-video", labelKey: "mode_frame_video", refLimits: muse2ImageRefs(1), minImages: 1 },
      { id: "reference-to-video", labelKey: "mode_reference_video", refLimits: muse2ImageRefs(20) },
    ],
  },
];

// Own artwork per server card; a card not listed here falls back to its base model picture.
const SERVER_COVERS: Record<string, string> = {
  "seedance-2.5-server-2": shipCover.url,
  "seedance-2.5-server-3": astronautCover.url,
  "seedance-2.5-flash-server-2": horseCover.url,
  "seedance-2.5-flash-server-3": ballerinaCover.url,
  "black-falcon-server-2": jellyfishCover.url,
  "black-falcon-server-3": samuraiCover.url,
  "black-falcon-prime-server-2": balloonsCover.url,
  "black-falcon-prime-server-3": carCover.url,
  "wan-3.0-server-2": dragonCover.url,
  "wan-3.0-server-3": helicopterCover.url,
  "wan-3.0-prime-server-2": icebergCover.url,
  "wan-3.0-prime-server-3": clockworkCover.url,
  "gemini-omni-1.2-flash-server-2": mushroomsCover.url,
  "gemini-omni-1.2-flash-server-3": templeCover.url,
  "muse-2-server-2": waterfallCover.url,
  "muse-2-server-3": perfumeCover.url,
};

// Each additional card has its own control key; capabilities and prices come from its base model.
export const VIDEO_MODELS: VideoModel[] = BASE_VIDEO_MODELS.flatMap((model) => [
  model,
  ...([2, 3] as const).map((server): VideoModel => ({
    ...model,
    id: `${model.id}-server-${server}`,
    baseModelId: model.id,
    server,
    ...(SERVER_COVERS[`${model.id}-server-${server}`] ? { cover: SERVER_COVERS[`${model.id}-server-${server}`]! } : {}),
    videoCoverPosition: "75% 50%",
  })),
]);

// The model filter shows a base model together with all of its server cards.
export function videoFamily(familyId: string): VideoModel[] {
  return familyId === "all" ? VIDEO_MODELS : VIDEO_MODELS.filter((model) => (model.baseModelId ?? model.id) === familyId);
}

// Available means not under maintenance.
export function visibleVideoModels(familyId: string, availableOnly: boolean, controls: VideoControls): VideoModel[] {
  return videoFamily(familyId).filter((model) => !availableOnly || controls[model.id]?.enabled === true);
}

export function videoModelLabel(model: { name: string; server?: 2 | 3 }, lang: Lang): string {
  return model.server ? `${model.name} · ${translate(lang, "server_number", { n: model.server })}` : model.name;
}

export function videoCost(model: VideoModel, duration: number, resolution?: string | null): number {
  if (model.pricing === "matrix") return resolution ? model.creditsByResolution[resolution]?.[duration] ?? 0 : 0;
  return model.pricing === "flat" ? model.creditsPerVideo : duration * model.creditsPerSecond;
}

export type VideoModelControl = {
  enabled: boolean;
  resolutions: Record<string, boolean>;
  durations: Record<string, Record<number, boolean>>;
};
export type VideoControls = Record<string, VideoModelControl>;

export function defaultVideoControls(): VideoControls {
  return Object.fromEntries(VIDEO_MODELS.map((model) => [model.id, {
    enabled: true,
    resolutions: Object.fromEntries(model.resolutions.map((resolution) => [resolution, true])),
    durations: Object.fromEntries(model.resolutions.map((resolution) => [resolution,
      Object.fromEntries(model.durations.map((duration) => [duration, true])),
    ])),
  }]));
}

export function videoDurationEnabled(control: VideoModelControl, resolution: string | null, duration: number): boolean {
  return resolution !== null && control.resolutions[resolution] === true && control.durations[resolution]?.[duration] === true;
}

// Genjutsu swaps the character in one reference video; its limits live only here.
// Credits are a flat price per video, whatever its length.
export const GENJUTSU = {
  name: "Genjutsu",
  maxVideoSeconds: 30,
  maxImages: 10,
  maxPromptChars: 10000,
  // Each server has its own ON/OFF flag; limits and prices are the same on all of them.
  servers: [1, 2, 3],
  resolutions: [
    { id: "720p", credits: 400 },
    { id: "1080p", credits: 500 },
  ],
} as const;

export function genjutsuCost(resolution: string): number {
  return GENJUTSU.resolutions.find((r) => r.id === resolution)?.credits ?? 0;
}

// Keeps the chosen server while it is on, otherwise the first one that is; null when none can be used.
export function pickGenjutsuServer(chosen: number, toolEnabled: boolean, servers: Record<number, boolean>): number | null {
  if (!toolEnabled) return null;
  return servers[chosen] === true ? chosen : GENJUTSU.servers.find((server) => servers[server] === true) ?? null;
}

export function videoLengthOk(seconds: number, max: number): boolean {
  return Number.isFinite(seconds) && seconds > 0 && seconds <= max;
}

export function genjutsuVideoOk(seconds: number): boolean {
  return videoLengthOk(seconds, GENJUTSU.maxVideoSeconds);
}

// Motion Control makes the character in one photo follow the movement in one reference video.
// Its models, limits and prices live only here. Credits are a flat price per video.
// Descriptions are placeholders until the owner confirms them.
export type MotionModel = { id: string; name: string; baseModelId?: string; server?: 2 | 3; credits: number; available: boolean; description: Record<Lang, string> };

const BASE_MOTION_MODELS: MotionModel[] = [
  { id: "kling-2.6-standard", name: "Kling 2.6 Standard", credits: 200, available: false, description: { id: "Transfer gerakan yang stabil dan efisien untuk kebutuhan harian.", en: "Stable, efficient motion transfer for everyday work.", ms: "Pemindahan gerakan yang stabil dan cekap untuk kegunaan harian.", ar: "نقل حركة ثابت وفعّال للاستخدام اليومي.", zh: "稳定高效的动作迁移，适合日常创作。" } },
  { id: "kling-2.6-pro", name: "Kling 2.6 Pro", credits: 300, available: false, description: { id: "Gerakan lebih halus dengan detail wajah dan tangan yang lebih tajam.", en: "Smoother motion with sharper face and hand detail.", ms: "Gerakan lebih lancar dengan perincian wajah dan tangan yang lebih tajam.", ar: "حركة أكثر سلاسة مع تفاصيل أدق للوجه واليدين.", zh: "动作更流畅，面部与手部细节更清晰。" } },
  { id: "kling-3-standard", name: "Kling 3 Standard", credits: 250, available: false, description: { id: "Generasi terbaru dengan gerakan yang lebih natural.", en: "The latest generation, with more natural movement.", ms: "Generasi terbaharu dengan gerakan yang lebih semula jadi.", ar: "أحدث جيل بحركة أكثر طبيعية.", zh: "新一代模型，动作更自然。" } },
  { id: "kling-3-pro", name: "Kling 3 Pro", credits: 350, available: false, description: { id: "Kualitas tertinggi: gerakan presisi dan karakter yang paling konsisten.", en: "Top quality: precise motion and the most consistent character.", ms: "Kualiti tertinggi: gerakan tepat dan watak paling konsisten.", ar: "أعلى جودة: حركة دقيقة وأفضل ثبات للشخصية.", zh: "最高画质：动作精准，角色一致性最佳。" } },
];

export const MOTION_CONTROL = {
  name: "Motion Control",
  maxVideoSeconds: 30,
  maxImages: 1,
  maxPromptChars: 10000,
  // Each server card has its own ON/OFF flag; price and description come from its base model.
  models: BASE_MOTION_MODELS.flatMap((model): MotionModel[] => [
    model,
    ...([2, 3] as const).map((server): MotionModel => ({ ...model, id: `${model.id}-server-${server}`, baseModelId: model.id, server })),
  ]),
} as const;

// The model filter shows a base model together with all of its server cards.
export function motionFamily(familyId: string): MotionModel[] {
  return familyId === "all" ? MOTION_CONTROL.models : MOTION_CONTROL.models.filter((model) => (model.baseModelId ?? model.id) === familyId);
}

export function visibleMotionModels(familyId: string, availableOnly: boolean, toolEnabled: boolean, models: Record<string, boolean>): MotionModel[] {
  return motionFamily(familyId).filter((model) => !availableOnly || (toolEnabled && models[model.id] === true));
}

export function motionCost(modelId: string): number {
  return MOTION_CONTROL.models.find((m) => m.id === modelId)?.credits ?? 0;
}

// For a slot that holds one file: the newly added item, null when the slot was emptied, undefined when nothing changed.
export function pickSingle<T extends { id: string }>(list: T[], currentId: string | undefined): T | null | undefined {
  const next = [...list].reverse().find((a) => a.id !== currentId);
  if (next) return next;
  return list.length === 0 ? null : undefined;
}

// How many of `incoming` still fit when `current` are already attached.
export function roomFor(current: number, incoming: number, max: number): number {
  return Math.min(incoming, Math.max(max - current, 0));
}

// "16:9" for clean sizes, null when the size does not reduce to a simple ratio.
export function ratioLabel(width: number, height: number): string | null {
  if (!(width > 0 && height > 0)) return null;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(width, height);
  const a = width / g;
  const b = height / g;
  return Math.max(a, b) <= 64 ? `${a}:${b}` : null;
}

export type GalleryItem = {
  id: string;
  kind: "video" | "image";
  url: string;
  prompt: string;
  modelId: string;
  settings: Record<string, string>;
  credits: number;
  createdAt: number;
  favorite: boolean;
};

export type UserAsset = {
  id: string;
  kind: MediaKind;
  name: string;
  url: string;
  size: number;
  createdAt: number;
};

export const RETENTION_MS = 72 * 60 * 60 * 1000;

// Returns a translation key and its number so each screen shows it in the chosen language.
export function expiry(createdAt: number, now: number): { key: Extract<Key, "exp_done" | "exp_days" | "exp_hours">; n: number } {
  const left = createdAt + RETENTION_MS - now;
  if (left <= 0) return { key: "exp_done", n: 0 };
  const hours = Math.floor(left / 3_600_000);
  if (hours >= 24) return { key: "exp_days", n: Math.floor(hours / 24) };
  return { key: "exp_hours", n: Math.max(hours, 1) };
}

export function kindFromMime(mime: string): MediaKind | null {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return null;
}

export type GalleryFilter = "all" | "video" | "image" | "favorite";
export type SortOrder = "newest" | "oldest";

export function filterGallery(items: GalleryItem[], filter: GalleryFilter, sort: SortOrder, q: string): GalleryItem[] {
  const query = q.trim().toLowerCase();
  return items
    .filter((i) => (filter === "all" ? true : filter === "favorite" ? i.favorite : i.kind === filter))
    .filter((i) => !query || i.prompt.toLowerCase().includes(query))
    .sort((a, b) => (sort === "newest" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));
}

// Top-up packs with the owner's prices. A pack gives its base credits plus the bonus.
export type CreditPack = { id: string; name: string; baseCredits: number; bonus: number; priceIdr: number; best: boolean };
export const CREDIT_PACKS: CreditPack[] = [
  { id: "starter", name: "Starter", baseCredits: 1000, bonus: 0, priceIdr: 10000, best: false },
  { id: "pro", name: "Pro", baseCredits: 2500, bonus: 100, priceIdr: 25000, best: false },
  { id: "ultra", name: "Ultra", baseCredits: 5000, bonus: 300, priceIdr: 50000, best: true },
  { id: "max", name: "Max", baseCredits: 10000, bonus: 400, priceIdr: 100000, best: false },
];

export function packCredits(pack: CreditPack): number {
  return pack.baseCredits + pack.bonus;
}
// Share of the pack's credits that are a free bonus, as a whole percent.
export function packSavingPct(pack: CreditPack): number {
  return Math.round((pack.bonus / packCredits(pack)) * 100);
}
export function packPricePerCredit(pack: CreditPack): number {
  return pack.priceIdr / packCredits(pack);
}

// Binance prices are the rupiah price converted at this rate (rupiah for one US dollar, checked 28 Dec 2026).
export const IDR_PER_USD = 18439;
export function packPriceUsd(pack: CreditPack): number {
  return Math.round((pack.priceIdr / IDR_PER_USD) * 100) / 100;
}

// The only admin account. A server must check this too before it changes anything.
export const ADMIN_EMAIL = "afatechsupport@gmail.com";
export function isAdmin(email: string | null | undefined): boolean {
  return typeof email === "string" && email.trim().toLowerCase() === ADMIN_EMAIL;
}
