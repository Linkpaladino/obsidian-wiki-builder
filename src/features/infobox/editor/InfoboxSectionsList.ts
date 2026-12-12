import {
  App,
  Setting,
  setIcon
} from "obsidian";

import type {
  InfoboxDocument,
  InfoboxSection
} from "../types";

import { renderSectionEditor } from "./InfoboxSectionEditor";
import { t } from "../../../i18n";

/** O estado de arraste pertence ao modal e sobrevive às reconstruções da UI. */
export type InfoboxSectionDragState = {
  draggingSection: boolean;
  draggingSectionIndex: number;
};

export function renderInfoboxSectionsList(
  container: HTMLElement,
  app: App,
  documento: InfoboxDocument,
  expandedSections: WeakMap<InfoboxSection, boolean>,
  dragState: InfoboxSectionDragState,
  onChange: () => void
): void {
  const heading = container.createDiv({ cls: "wiki-builder-sections-heading" });
  heading.createEl("h3", { text: t("infobox.sections.title") });
  heading.createSpan({
    cls: "wiki-builder-sections-total",
    text: `${documento.secoes.length} ${documento.secoes.length === 1 ? t("infobox.sections.singular") : t("infobox.sections.plural")}`
  });

  const sectionsEl = container.createDiv({ cls: "wiki-builder-sections-editor" });
  documento.secoes.forEach((section, index) => {
    const wrapper = sectionsEl.createDiv({ cls: "wiki-builder-section-wrapper" });
    const sectionHandle = wrapper.createSpan({
      cls: "wiki-builder-section-drag-handle wiki-builder-drag-handle",
      text: "⠿",
      attr: { title: t("infobox.sections.drag"), draggable: "true", "aria-label": t("infobox.sections.reorder") }
    });
    sectionHandle.addEventListener("dragstart", event => {
      event.stopPropagation();
      event.dataTransfer?.setData("application/x-wiki-builder-section", String(index));
      if (event.dataTransfer)
        event.dataTransfer.effectAllowed = "move";
      dragState.draggingSection = true;
      dragState.draggingSectionIndex = index;
      wrapper.addClass("wiki-builder-dragging");
    });
    sectionHandle.addEventListener("dragend", () => {
      dragState.draggingSection = false;
      dragState.draggingSectionIndex = -1;
      wrapper.removeClass("wiki-builder-dragging");
    });
    wrapper.addEventListener("dragover", event => {
      if (!dragState.draggingSection)
        return;
      event.preventDefault();
      wrapper.addClass("wiki-builder-drop-target");
    });
    wrapper.addEventListener("dragleave", () => wrapper.removeClass("wiki-builder-drop-target"));
    wrapper.addEventListener("drop", event => {
      if (!dragState.draggingSection)
        return;
      event.preventDefault();
      event.stopPropagation();
      wrapper.removeClass("wiki-builder-drop-target");
      const from = dragState.draggingSectionIndex;
      dragState.draggingSection = false;
      if (from !== index && from >= 0 && from < documento.secoes.length) {
        const [moved] = documento.secoes.splice(from, 1);
        if (moved)
          documento.secoes.splice(index, 0, moved);
        onChange();
      }
    });

    renderSectionEditor(
      wrapper,
      section,
      () => onChange(),
      expandedSections.get(section) ?? true,
      expanded => expandedSections.set(section, expanded),
      (from, to) => {
        if (from < 0 || from >= section.fields.length || to < 0 || to >= section.fields.length)
          return;
        const [moved] = section.fields.splice(from, 1);
        if (moved)
          section.fields.splice(to, 0, moved);
        onChange();
      },
      app
    );

    const sectionActions = wrapper.createDiv({ cls: "wiki-builder-section-actions" });
    const moveSection = (offset: number) => {
      const target = index + offset;
      if (target < 0 || target >= documento.secoes.length)
        return;
      const currentSection = documento.secoes[index];
      const targetSection = documento.secoes[target];
      if (!currentSection || !targetSection)
        return;
      documento.secoes[index] = targetSection;
      documento.secoes[target] = currentSection;
      onChange();
    };
    const addSectionAction = (icon: string, tooltip: string, disabled: boolean, onClick: () => void) => {
      const button = sectionActions.createEl("button", {
        cls: "wiki-builder-section-action-btn",
        attr: { type: "button", "aria-label": tooltip, title: tooltip }
      });
      setIcon(button, icon);
      button.disabled = disabled;
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        onClick();
      });
    };
    addSectionAction("arrow-up", t("infobox.sections.moveUp"), index === 0, () => moveSection(-1));
    addSectionAction("arrow-down", t("infobox.sections.moveDown"), index === documento.secoes.length - 1, () => moveSection(1));
    addSectionAction("x", t("infobox.sections.remove"), false, () => {
      documento.secoes.splice(index, 1);
      onChange();
    });
  });

  new Setting(container)
    .setClass("wiki-builder-add-section")
    .addButton(button => button
      .setButtonText(t("infobox.sections.add"))
      .onClick(() => {
        documento.secoes.push({ title: "", fields: [] });
        onChange();
      }));
}
