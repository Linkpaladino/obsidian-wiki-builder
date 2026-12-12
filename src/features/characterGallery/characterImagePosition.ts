import type { CharacterCard } from "./characterGalleryTypes";

type ImageFraming = Pick<CharacterCard, "ajuste" | "zoom" | "posX" | "posY">;

const limit = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

// Mantém o enquadramento em pixels igual no editor e na nota.
export function computeCharacterImagePlacement(
  frameWidth: number,
  frameHeight: number,
  imageWidth: number,
  imageHeight: number,
  person: ImageFraming
): {
  width: number;
  height: number;
  left: number;
  top: number;
} | null {
  if ([frameWidth, frameHeight, imageWidth, imageHeight]
    .some(value => !Number.isFinite(value) || value <= 0))
    return null;
  const cover = person.ajuste === "preencher";
  const baseScale = cover
    ? Math.max(frameWidth / imageWidth, frameHeight / imageHeight)
    : Math.min(frameWidth / imageWidth, frameHeight / imageHeight);
  const rawZoom = Number.isFinite(person.zoom) ? limit(person.zoom, 50, 250) / 100 : 1;
  // "Preencher" nunca deve deixar uma faixa vazia por redução de zoom.
  const zoom = cover ? Math.max(1, rawZoom) : rawZoom;
  // Uma folga subpixel evita linhas de fundo nas bordas em telas HiDPI.
  const scale = baseScale * zoom * (cover ? 1.002 : 1);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  const x = limit(Number.isFinite(person.posX) ? person.posX / 100 : .5, 0, 1);
  const y = limit(Number.isFinite(person.posY) ? person.posY / 100 : .5, 0, 1);
  const position = (space: number, fraction: number): number => space >= 0 ? space * fraction : space * (1 - fraction);
  return {
    width,
    height,
    left: position(frameWidth - width, x),
    top: position(frameHeight - height, y)
  };
}

// Recalcula em pixels porque o Live Preview altera as dimensões do quadro.
export function updateCharacterImagePosition(
  image: HTMLImageElement,
  frame: HTMLElement,
  person: ImageFraming
): void {
  const placement = computeCharacterImagePlacement(
    frame.clientWidth,
    frame.clientHeight,
    image.naturalWidth,
    image.naturalHeight,
    person
  );
  if (!placement)
    return;
  image.classList.add("wb-character-image-positioned");
  image.style.width = `${placement.width}px`;
  image.style.height = `${placement.height}px`;
  image.style.left = `${placement.left}px`;
  image.style.top = `${placement.top}px`;
  image.style.removeProperty("object-fit");
}

// Atualiza depois do carregamento ou de mudanças no tamanho do quadro.
export function observeCharacterImagePosition(
  image: HTMLImageElement,
  frame: HTMLElement,
  person: ImageFraming
): () => void {
  let active = true;
  const update = () => {
    if (active)
      updateCharacterImagePosition(image, frame, person);
  };
  image.style.objectFit = person.ajuste === "preencher" ? "cover" : "contain";
  const observer = new ResizeObserver(update);
  observer.observe(frame);
  image.addEventListener("load", update);
  const frameRequest = window.requestAnimationFrame(update);
  return () => {
    active = false;
    observer.disconnect();
    image.removeEventListener("load", update);
    window.cancelAnimationFrame(frameRequest);
  };
}
