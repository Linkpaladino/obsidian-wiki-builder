import { t } from "../../i18n";

import {
  App,
  Modal,
  TFile,
  setIcon
} from "obsidian";

import type { FloatingImageDocument } from "./floatingImageTypes";
import { clampNumber } from "./floatingImageTypes";
import { validFloatingImageTheme } from "./floatingImageTheme";

class FloatingImagePreviewModal extends Modal {
  constructor(app: App, private readonly src: string, private readonly alt: string) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("wiki-builder-float-preview-modal");
    this.contentEl.empty();
    this.contentEl.createEl("img", { attr: { src: this.src, alt: this.alt } });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

function imageResource(app: App, imagePath: string, sourcePath: string): string | undefined {
  const clean = imagePath.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
  const image = app.metadataCache.getFirstLinkpathDest(clean, sourcePath)
    ?? app.vault.getAbstractFileByPath(clean);

  return image instanceof TFile ? app.vault.getResourcePath(image) : undefined;
}

function linkElement(app: App, parent: HTMLElement, label: string, raw: string, sourcePath: string): HTMLElement | null {
  const dest = raw.trim();
  if (!dest) return null;

  if (/^https?:\/\//i.test(dest)) {
    const link = parent.createEl("a", {
      text: label,
      attr: { href: dest, target: "_blank", rel: "noopener noreferrer" }
    });

    link.addEventListener("pointerdown", e => e.stopPropagation());
    link.addEventListener("mousedown", e => e.stopPropagation());
    link.addEventListener("click", e => e.stopPropagation());
    return link;
  }

  const target = dest.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
  if (!target) return null;

  const link = parent.createEl("a", {
    cls: "internal-link",
    text: label,
    attr: { href: target, "data-href": target }
  });

  link.addEventListener("pointerdown", e => e.stopPropagation());
  link.addEventListener("mousedown", e => e.stopPropagation());
  link.addEventListener("click", e => {
    e.preventDefault();
    e.stopPropagation();
    void app.workspace.openLinkText(target, sourcePath, e.ctrlKey || e.metaKey);
  });

  return link;
}

function renderCaption(app: App, parent: HTMLElement, text: string, sourcePath: string): void {
  const re = /\[\[([^\]\n]+)\]\]|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let offset = 0;

  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > offset) parent.appendText(text.slice(offset, at));

    if (m[1] !== undefined) {
      const [target, ...label] = m[1].split("|");
      if (!linkElement(app, parent, label.join("|") || target || "", `[[${target}]]`, sourcePath)) parent.appendText(m[0]);
    } else if (m[2] !== undefined && m[3] !== undefined) {
      if (!linkElement(app, parent, m[2], m[3], sourcePath)) parent.appendText(m[0]);
    }

    offset = at + m[0].length;
  }

  if (offset < text.length) parent.appendText(text.slice(offset));
}

export function renderFloatingImage(
  app: App,
  container: HTMLElement,
  doc: FloatingImageDocument,
  sourcePath: string,
  onEdit?: () => void
): void {
  const figure = container.createEl("figure", {
    cls: `wiki-builder-floating-image wiki-builder-float-${doc.lado === "esquerda" ? "left" : "right"}`
  });
  const width = clampNumber(doc.largura, 120, 400, 150);

  figure.style.setProperty("--wb-float-width", `${width}px`);
  figure.style.setProperty("--wb-float-gap", `${clampNumber(doc.espacamento, 0, 40, 16)}px`);
  figure.style.setProperty("--wb-float-radius", `${clampNumber(doc.cantos, 0, 24, 4)}px`);
  figure.classList.toggle("wb-float-has-background", doc.fundoAtivo);
  figure.classList.toggle("wb-float-has-border", doc.bordaAtiva);

  if (doc.temaIndividual) {
    const colors = validFloatingImageTheme(doc.temaIndividual);
    figure.style.setProperty("--wb-float-local-background", colors.fundo);
    figure.style.setProperty("--wb-float-local-border", colors.borda);
    figure.style.setProperty("--wb-float-local-caption", colors.legenda);
  }

  const imageUrl = imageResource(app, doc.imagem, sourcePath);
  const area = figure.createDiv({ cls: "wiki-builder-float-image-area" });

  if (imageUrl) {
    const alt = doc.legenda || doc.imagem.split("/").pop() || t("floating.image.title");

    if (doc.linkImagem.trim()) {
      const link = linkElement(app, area, "", doc.linkImagem, sourcePath);

      if (link) {
        link.addClass("wiki-builder-float-image-link");
        link.createEl("img", { attr: { src: imageUrl, alt, loading: "lazy" } });
      }
    } else {
      const zoom = area.createEl("button", {
        cls: "wiki-builder-float-image-zoom",
        attr: { type: "button", title: t("floating.render.enlarge"), "aria-label": t("floating.render.enlarge") }
      });

      zoom.createEl("img", { attr: { src: imageUrl, alt, loading: "lazy" } });
      zoom.addEventListener("pointerdown", e => e.stopPropagation());
      zoom.addEventListener("mousedown", e => e.stopPropagation());
      zoom.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        new FloatingImagePreviewModal(app, imageUrl, alt).open();
      });
    }
  } else {
    area.createDiv({
      cls: "wiki-builder-float-missing",
      text: doc.imagem ? t("floating.render.missing") : t("floating.render.selectImage")
    });
  }

  if (doc.legenda.trim()) {
    const caption = figure.createEl("figcaption", { cls: "wiki-builder-float-caption" });
    renderCaption(app, caption, doc.legenda, sourcePath);
  }

  if (onEdit) {
    const edit = figure.createEl("button", {
      cls: "wiki-builder-float-edit",
      attr: { type: "button", title: t("floating.render.edit"), "aria-label": t("floating.render.edit") }
    });

    setIcon(edit, "pencil");
    edit.addEventListener("pointerdown", e => e.stopPropagation());
    edit.addEventListener("mousedown", e => {
      e.preventDefault();
      e.stopPropagation();
    });
    edit.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      onEdit();
    });
  }
}
