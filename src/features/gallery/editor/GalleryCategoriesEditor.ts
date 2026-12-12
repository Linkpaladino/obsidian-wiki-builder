import {
  Notice,
  Setting
} from "obsidian";

import { t } from "../../../i18n";

import type {
  GalleryCategory,
  GalleryDocument
} from "../galleryTypes";

import { galleryIconButton } from "./GalleryReorder";

import {
  renderGalleryImage,
  type GalleryEditorOperations
} from "./GalleryImageEditor";

export function renderGalleryCategories(
  el: HTMLElement,
  documento: GalleryDocument,
  expanded: WeakMap<GalleryCategory, boolean>,
  operations: GalleryEditorOperations
): void {
  documento.categorias.forEach((categoria, index) => {
    const card = el.createDiv({ cls: "wiki-builder-gallery-editor-category" });
    const header = card.createDiv({ cls: "wiki-builder-gallery-editor-header" });
    operations.reorder.enable(header, "category", index, source => operations.move(documento.categorias, source, index));
    const isExpanded = expanded.get(categoria) !== false;
    const toggle = header.createEl("button", {
      cls: "wiki-builder-gallery-editor-toggle",
      text: `${isExpanded ? "▾" : "▸"} ${categoria.nome || `${t("gallery.category.label")} ${index + 1}`} (${categoria.imagens.length})`,
      attr: { type: "button", "aria-expanded": String(isExpanded) }
    });
    toggle.addEventListener("click", () => {
      expanded.set(categoria, !isExpanded);
      operations.refresh();
    });
    const controls = header.createDiv({ cls: "wiki-builder-gallery-editor-actions" });
    galleryIconButton(
      controls, "↑", t("gallery.category.moveUp"), index === 0,
      () => operations.swap(documento.categorias, index, index - 1)
    );
    galleryIconButton(
      controls, "↓", t("gallery.category.moveDown"), index === documento.categorias.length - 1,
      () => operations.swap(documento.categorias, index, index + 1)
    );
    galleryIconButton(controls, "✕", t("gallery.category.remove"), false, () => {
      documento.categorias.splice(index, 1);
      operations.refresh();
    });
    if (!isExpanded) return;
    const body = card.createDiv({ cls: "wiki-builder-gallery-editor-body" });
    new Setting(body).setName(t("gallery.category.name")).addText(input => input
      .setPlaceholder(t("gallery.category.placeholder"))
      .setValue(categoria.nome)
      .onChange(value => {
        categoria.nome = value;
        toggle.setText(`▾ ${value || `${t("gallery.category.label")} ${index + 1}`} (${categoria.imagens.length})`);
      }));

    categoria.imagens.forEach((imagem, imageIndex) => {
      renderGalleryImage(body, categoria, imagem, imageIndex, index, operations);
    });
    new Setting(body).addButton(button => button.setButtonText(t("gallery.image.add")).onClick(() => {
      categoria.imagens.push({ caminho: "", legenda: "" });
      operations.refresh();
    }));
  });

  new Setting(el).addButton(button => button.setButtonText(t("gallery.category.add")).onClick(() => {
    if (documento.categorias.some(c => !c.nome.trim())) {
      new Notice(t("gallery.validation.nameBeforeAdding"));
      return;
    }
    const categoria: GalleryCategory = { nome: "", imagens: [] };
    documento.categorias.push(categoria);
    operations.refresh();
  }));
}
