export type BackgroundPosition = "center" | "top" | "bottom" | "left" | "right";
export type BackgroundFit = "cover" | "contain" | "auto";
export type BackgroundMode = "global" | "custom" | "off";

export type BackgroundOptions = {
  image: string;
  mobileImage: string;
  opacity: number;
  blur: number;
  overlayOpacity: number;
  position: BackgroundPosition;
  fit: BackgroundFit;
  repeat: boolean;
};

export type GlobalBackground = {
  enabled: boolean;
  options: BackgroundOptions;
};

export type NoteBackground = {
  mode: BackgroundMode;
  options: BackgroundOptions;
};

export const DEFAULT_BACKGROUND: BackgroundOptions = {
  image: "",
  mobileImage: "",
  opacity: 40,
  blur: 0,
  overlayOpacity: 20,
  position: "center",
  fit: "cover",
  repeat: false
};

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
}

export function validBackground(input: unknown): BackgroundOptions {
  const data = input && typeof input === "object" ? input as Partial<BackgroundOptions> : {};
  return {
    image: typeof data.image === "string" ? data.image : DEFAULT_BACKGROUND.image,
    mobileImage: typeof data.mobileImage === "string" ? data.mobileImage : DEFAULT_BACKGROUND.mobileImage,
    opacity: clamp(data.opacity, 0, 100, DEFAULT_BACKGROUND.opacity),
    blur: clamp(data.blur, 0, 20, DEFAULT_BACKGROUND.blur),
    overlayOpacity: clamp(data.overlayOpacity, 0, 100, DEFAULT_BACKGROUND.overlayOpacity),
    position: data.position === "top" || data.position === "bottom" ||
      data.position === "left" || data.position === "right" ? data.position : "center",
    fit: data.fit === "contain" || data.fit === "auto" ? data.fit : "cover",
    repeat: data.repeat === true
  };
}
