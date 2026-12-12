import { setIcon } from "obsidian";
import { t } from "../../../i18n";

export class CharacterGalleryReorder {
  private dragging?: {
    type: string;
    index: number;
  };

  constructor(private readonly modalEl: HTMLElement) {}

  enable(target: HTMLElement, type: string, index: number, move: (source: number) => void): void {
    const handle = target.createEl("button", {
      cls: "wiki-builder-characters-editor-handle",
      attr: { type: "button", title: t("characters.drag.reorder"), "aria-label": t("characters.drag.reorder") }
    });
    setIcon(handle, "grip-vertical");
    target.prepend(handle);
    handle.draggable = true;
    handle.addEventListener("dragstart", event => {
      if (!event.dataTransfer)
        return;
      this.dragging = { type, index };
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", `wiki-builder-characters:${type}:${index}`);
      target.addClass("is-dragging");
    });
    const clear = () => {
      this.dragging = undefined;
      this.modalEl.querySelectorAll(
        ".wiki-builder-characters-editor-drop, .wiki-builder-characters-editor-header.is-dragging, .wiki-builder-characters-editor-card-header.is-dragging"
      )
        .forEach(el => el.classList.remove("wiki-builder-characters-editor-drop", "is-dragging"));
    };
    handle.addEventListener("dragend", clear);
    target.addEventListener("dragover", event => {
      if (!this.dragging || this.dragging.type !== type || this.dragging.index === index)
        return;
      event.preventDefault();
      if (event.dataTransfer)
        event.dataTransfer.dropEffect = "move";
      target.addClass("wiki-builder-characters-editor-drop");
    });
    target.addEventListener("dragleave", event => {
      if (!target.contains(event.relatedTarget as Node | null))
        target.removeClass("wiki-builder-characters-editor-drop");
    });
    target.addEventListener("drop", event => {
      if (!this.dragging || this.dragging.type !== type)
        return;
      event.preventDefault();
      const from = this.dragging.index;
      clear();
      if (from !== index)
        move(from);
    });
  }
}

export function characterIconButton(parent: HTMLElement, icon: string, label: string, disabled: boolean, action: () => void): void {
  const button = parent.createEl("button", { attr: { type: "button", title: label, "aria-label": label } });
  setIcon(button, icon);
  button.disabled = disabled;
  button.addEventListener("click", action);
}
