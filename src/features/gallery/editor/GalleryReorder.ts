import { setIcon } from "obsidian";
import { t } from "../../../i18n";

// Centraliza o estado de arraste usado por categorias e imagens.
export class GalleryReorder {
  private dragging?: { group: string; index: number };

  constructor(private readonly modalEl: HTMLElement) {}

  // Usa a alça para arrastar sem interferir nos campos do editor.
  enable(target: HTMLElement, group: string, index: number, move: (source: number) => void): void {
    const handle = target.createEl("button", {
      cls: "wiki-builder-gallery-editor-drag-handle",
      attr: {
        type: "button",
        title: t("gallery.reorder.drag"),
        "aria-label": t("gallery.reorder.drag")
      }
    });
    setIcon(handle, "grip-vertical");
    target.prepend(handle);
    handle.draggable = true;

    handle.addEventListener("dragstart", event => {
      if (!event.dataTransfer) return;
      this.dragging = { group, index };
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", `wiki-builder-gallery:${group}:${index}`);
      target.addClass("is-dragging");
    });

    const clear = () => {
      this.dragging = undefined;
      this.modalEl.querySelectorAll(
        ".wiki-builder-gallery-editor-drop-target, .wiki-builder-gallery-editor-header.is-dragging, .wiki-builder-gallery-editor-image-header.is-dragging"
      )
        .forEach(el => el.classList.remove("wiki-builder-gallery-editor-drop-target", "is-dragging"));
    };
    handle.addEventListener("dragend", clear);

    target.addEventListener("dragover", event => {
      if (!this.dragging || this.dragging.group !== group || this.dragging.index === index) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      target.addClass("wiki-builder-gallery-editor-drop-target");
    });
    target.addEventListener("dragleave", event => {
      if (!target.contains(event.relatedTarget as Node | null)) target.removeClass("wiki-builder-gallery-editor-drop-target");
    });
    target.addEventListener("drop", event => {
      if (!this.dragging || this.dragging.group !== group) return;
      event.preventDefault();
      const source = this.dragging.index;
      clear();
      if (source !== index) move(source);
    });
  }
}

export function galleryIconButton(parent: HTMLElement, text: string, tooltip: string, disabled: boolean, action: () => void): void {
  const button = parent.createEl("button", { text, attr: { type: "button", "aria-label": tooltip, title: tooltip } });
  button.disabled = disabled;
  button.addEventListener("click", action);
}
