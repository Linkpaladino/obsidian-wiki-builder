import { t } from "../../i18n";
import { observeCharacterImagePosition } from "./characterImagePosition";

import {
  App,
  Modal,
  TFile,
  setIcon
} from "obsidian";

import type { CharacterGalleryDocument } from "./characterGalleryTypes";

import { validCharacterGalleryTheme } from "./characterGalleryTheme";

class CharacterImagePreviewModal extends Modal {
  constructor(app: App, private readonly src: string, private readonly name: string) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("wiki-builder-character-preview-modal");
    this.contentEl.empty();
    this.contentEl.createEl("img", { attr: { src: this.src, alt: this.name } });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

function resolveCharacterImage(app: App, caminho: string, sourcePath: string): string | undefined {
  const clean = caminho.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
  const file = app.metadataCache.getFirstLinkpathDest(clean, sourcePath)
    ?? app.vault.getAbstractFileByPath(clean);
  return file instanceof TFile ? app.vault.getResourcePath(file) : undefined;
}

// Exibe o nome sem substituir seu destino por um link Markdown.
function appendLinkedName(app: App, parent: HTMLElement, name: string, link: string, sourcePath: string): void {
  const raw = link.trim();
  if (!raw) {
    parent.createSpan({ text: name });
    return;
  }
  if (/^https?:\/\//i.test(raw)) {
    const a = parent.createEl("a", { text: name, attr: { href: raw, target: "_blank", rel: "noopener noreferrer" } });
    a.addEventListener("mousedown", event => event.stopPropagation());
    a.addEventListener("click", event => event.stopPropagation());
    return;
  }
  // Formatos aceitos: [[nota]], [[nota|rótulo]], ou caminho da nota.
  const target = raw.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
  if (!target) {
    parent.createSpan({ text: name });
    return;
  }
  const a = parent.createEl("a", { text: name, cls: "internal-link", attr: { href: target, "data-href": target } });
  a.addEventListener("mousedown", event => event.stopPropagation());
  a.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    void app.workspace.openLinkText(target, sourcePath, event.ctrlKey || event.metaKey);
  });
}

export function renderCharacterGallery(
  app: App,
  container: HTMLElement,
  document: CharacterGalleryDocument,
  sourcePath: string,
  onEdit?: () => void
): () => void {
  const imageCleanups: Array<() => void> = [];
  const cleanup = () => {
    for (const dispose of imageCleanups)
      dispose();
  };
  const root = container.createDiv({ cls: "wiki-builder-characters" });
  if (document.temaIndividual) {
    const theme = validCharacterGalleryTheme(document.temaIndividual);
    for (const key of ["fundo", "faixa", "nome", "borda", "titulos"] as const)
      root.style.setProperty(`--wiki-builder-characters-${key}`, theme[key]);
  }
  if (!document.grupos.length) {
    root.createDiv({
      cls: "wiki-builder-characters-empty",
      text: t("characters.render.empty")
    });
    return cleanup;
  }
  for (const group of document.grupos) {
    const section = root.createDiv({ cls: "wiki-builder-characters-group" });
    const heading = section.createDiv({ cls: "wiki-builder-characters-heading" });
    const title = heading.createEl("h3");
    appendLinkedName(app, title, group.nome, group.link ?? "", sourcePath);
    if (onEdit) {
      const edit = heading.createEl("button", {
        cls: "wiki-builder-characters-edit",
        attr: { type: "button", "aria-label": t("characters.render.edit"), title: t("characters.render.edit") }
      });
      setIcon(edit, "pencil");
      edit.addEventListener("mousedown", event => event.stopPropagation());
      edit.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        onEdit();
      });
    }
    if (!group.personagens.length) {
      section.createDiv({ cls: "wiki-builder-characters-empty", text: t("characters.render.emptyGroup") });
      continue;
    }
    const grid = section.createDiv({ cls: "wiki-builder-characters-grid" });
    for (const person of group.personagens) {
      const card = grid.createDiv({ cls: "wiki-builder-characters-card" });
      const url = resolveCharacterImage(app, person.caminho, sourcePath);
      const frame = card.createDiv({ cls: "wiki-builder-characters-frame" });
      if (url) {
        const zoom = Math.min(250, Math.max(50, person.zoom || 100));
        const x = Math.min(100, Math.max(0, person.posX ?? 50));
        const y = Math.min(100, Math.max(0, person.posY ?? 50));
        const preview = frame.createEl("button", {
          cls: "wiki-builder-characters-image-button",
          attr: {
            type: "button",
            "aria-label": `${t("characters.render.enlarge")} ${person.nome}`,
            title: `${t("characters.render.enlarge")} ${person.nome}`
          }
        });
        const img = preview.createEl("img", {
          attr: { src: url, alt: person.nome, loading: "lazy" }
        });
        // Usa o mesmo enquadramento do editor visual.
        const placement = { ...person, zoom, posX: x, posY: y };
        imageCleanups.push(observeCharacterImagePosition(img, preview, placement));
        preview.addEventListener("mousedown", event => event.stopPropagation());
        preview.addEventListener("click", event => {
          event.stopPropagation();
          new CharacterImagePreviewModal(app, url, person.nome).open();
        });
      } else {
        frame.createDiv({
          cls: "wiki-builder-characters-missing",
          text: person.caminho ? t("characters.render.missingImage") : t("characters.render.noImage")
        });
      }
      const label = card.createDiv({ cls: "wiki-builder-characters-label" });
      appendLinkedName(app, label, person.nome, person.link, sourcePath);
    }
  }
  return cleanup;
}
