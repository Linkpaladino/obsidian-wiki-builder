import { Platform } from "obsidian";

type SwipeDirection = -1 | 1;
type AdjacentImage = { src: string; alt: string };
type SwipeOptions = {
  getAdjacent: (direction: SwipeDirection) => AdjacentImage | null;
  onSwipe: (direction: SwipeDirection) => void;
};
type Gesture = {
  pointerId: number;
  x: number;
  y: number;
  active: boolean;
  width: number;
  direction: SwipeDirection | null;
  incoming: HTMLImageElement | null;
};

const MIN_DISTANCE = 45;
const START_DISTANCE = 8;
const HORIZONTAL_RATIO = 1.25;
const CLICK_GUARD_MS = 450;
const ANIMATION_MS = 220;

/** Acompanha o dedo no mobile e confirma a troca pela seleção já existente. */
export function registerInfoboxGallerySwipe(
  image: HTMLImageElement,
  options: SwipeOptions
): void {
  const area = image.parentElement;
  if (!area)
    return;

  let gesture: Gesture | null = null;
  let animating = false;
  let suppressClickUntil = 0;
  let originalHeight = "";
  let originalTransform = "";
  let originalTransition = "";
  let originalWillChange = "";

  const clear = (): void => {
    gesture?.incoming?.remove();
    image.style.transform = originalTransform;
    image.style.transition = originalTransition;
    image.style.willChange = originalWillChange;
    area.style.height = originalHeight;
    area.removeClass("wb-infobox-swipe-active");
    gesture = null;
    animating = false;
  };

  const setAdjacent = (direction: SwipeDirection): void => {
    if (!gesture || gesture.direction === direction)
      return;

    gesture.incoming?.remove();
    gesture.incoming = null;
    gesture.direction = direction;
    const adjacent = options.getAdjacent(direction);
    if (!adjacent)
      return;

    const incoming = image.cloneNode(false) as HTMLImageElement;
    incoming.removeClass("wiki-builder-image-clickable");
    incoming.addClass("wb-infobox-swipe-incoming");
    incoming.removeAttribute("role");
    incoming.removeAttribute("tabindex");
    incoming.removeAttribute("aria-label");
    incoming.setAttribute("aria-hidden", "true");
    incoming.alt = adjacent.alt;
    incoming.src = adjacent.src;
    incoming.draggable = false;
    incoming.style.transform = `translate3d(${direction * gesture.width}px, 0, 0)`;
    area.appendChild(incoming);
    gesture.incoming = incoming;
  };

  const move = (distance: number): void => {
    if (!gesture)
      return;
    const direction: SwipeDirection = distance < 0 ? 1 : -1;
    setAdjacent(direction);
    const offset = gesture.incoming
      ? Math.max(-gesture.width, Math.min(gesture.width, distance))
      : Math.sign(distance) * Math.min(32, Math.abs(distance) * 0.2);
    image.style.transform = `translate3d(${offset}px, 0, 0)`;
    if (gesture.incoming)
      gesture.incoming.style.transform = `translate3d(${offset + direction * gesture.width}px, 0, 0)`;
  };

  const finish = (commit: boolean, direction: SwipeDirection): void => {
    if (!gesture)
      return;
    animating = true;
    const incoming = gesture.incoming;
    const width = gesture.width;
    const duration = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : ANIMATION_MS;
    const target = commit ? -direction * width : 0;
    const transition = `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    let finished = false;

    const complete = (): void => {
      if (finished)
        return;
      finished = true;
      image.removeEventListener("transitionend", onEnd);
      if (commit && image.isConnected)
        options.onSwipe(direction);
      clear();
    };
    const onEnd = (event: TransitionEvent): void => {
      if (event.propertyName === "transform")
        complete();
    };

    if (duration === 0) {
      complete();
      return;
    }

    image.style.transition = transition;
    if (incoming)
      incoming.style.transition = transition;
    image.addEventListener("transitionend", onEnd);
    window.requestAnimationFrame(() => {
      if (!gesture)
        return;
      image.style.transform = `translate3d(${target}px, 0, 0)`;
      if (incoming)
        incoming.style.transform = `translate3d(${target + direction * width}px, 0, 0)`;
    });
    window.setTimeout(complete, duration + 80);
  };

  image.addEventListener("pointerdown", event => {
    if (!Platform.isMobile || animating || !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0))
      return;
    gesture = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      active: false,
      width: 0,
      direction: null,
      incoming: null
    };
    if (event.pointerType === "mouse")
      image.setPointerCapture(event.pointerId);
  });

  image.addEventListener("pointermove", event => {
    if (!gesture || animating || event.pointerId !== gesture.pointerId)
      return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.active) {
      if (Math.abs(dy) > START_DISTANCE && Math.abs(dy) >= Math.abs(dx)) {
        gesture = null;
        return;
      }
      if (Math.abs(dx) < START_DISTANCE || Math.abs(dx) <= Math.abs(dy) * HORIZONTAL_RATIO)
        return;
      gesture.active = true;
      gesture.width = Math.max(1, area.getBoundingClientRect().width);
      originalHeight = area.style.height;
      originalTransform = image.style.transform;
      originalTransition = image.style.transition;
      originalWillChange = image.style.willChange;
      area.style.height = `${area.getBoundingClientRect().height}px`;
      area.addClass("wb-infobox-swipe-active");
      image.style.removeProperty("will-change");
      image.style.removeProperty("transition");
      suppressClickUntil = Date.now() + CLICK_GUARD_MS;
    }
    suppressClickUntil = Date.now() + CLICK_GUARD_MS;
    if (event.pointerType === "mouse")
      event.preventDefault();
    move(dx);
  });

  image.addEventListener("pointerup", event => {
    if (!gesture || event.pointerId !== gesture.pointerId || animating)
      return;
    if (!gesture.active) {
      gesture = null;
      return;
    }
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    move(dx);
    const direction: SwipeDirection = dx < 0 ? 1 : -1;
    const commit = Math.abs(dx) >= MIN_DISTANCE &&
      Math.abs(dx) > Math.abs(dy) * HORIZONTAL_RATIO &&
      gesture.incoming !== null;
    suppressClickUntil = Date.now() + CLICK_GUARD_MS;
    finish(commit, direction);
  });

  image.addEventListener("pointercancel", () => {
    if (!gesture || animating)
      return;
    if (gesture.active)
      finish(false, gesture.direction ?? 1);
    else
      gesture = null;
  });

  image.addEventListener("dragstart", event => {
    if (Platform.isMobile)
      event.preventDefault();
  });

  // O clique de um arraste não pode abrir o visualizador ampliado.
  image.addEventListener("click", event => {
    if (!Platform.isMobile || event.detail === 0 || Date.now() > suppressClickUntil)
      return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}
