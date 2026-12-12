import {
  App,
  Setting,
  TFile
} from "obsidian";

import { t } from "../../../i18n";
import { attachTextContextMenu } from "../../../shared/textContextMenu";
import { ImagePickerModal } from "../../infobox/ImagePickerModal";

import type {
  GalleryCategory,
  GalleryImage
} from "../galleryTypes";

import {
  GalleryReorder,
  galleryIconButton
} from "./GalleryReorder";

// Operações compartilhadas pelos editores de categorias e de imagens.
// A classe Modal continua sendo a única proprietária do documento e das miniaturas.
export interface GalleryEditorOperations {
  app: App;
  reorder: GalleryReorder;
  refresh: () => void;
  swap: <T>(items: T[], a: number, b: number) => void;
  move: <T>(items: T[], source: number, target: number) => void;
  observeThumbnail: (preview: HTMLElement, file: TFile) => void;
  resolveImage: (path: string) => TFile | null;
}

export function renderGalleryImage(
  body: HTMLElement,
  categoria: GalleryCategory,
  imagem: GalleryImage,
  imageIndex: number,
  categoryIndex: number,
  operations: GalleryEditorOperations
): void {
  const item = body.createDiv({ cls: "wiki-builder-gallery-editor-image" });
  const row = item.createDiv({ cls: "wiki-builder-gallery-editor-image-header" });
  operations.reorder.enable(row, `image-${categoryIndex}`, imageIndex, source => operations.move(categoria.imagens, source, imageIndex));
  row.createEl("strong", { text: `${t("gallery.image.label")} ${imageIndex + 1}` });
  const actions = row.createDiv({ cls: "wiki-builder-gallery-editor-actions" });
  galleryIconButton(
    actions, "↑", t("gallery.image.moveUp"), imageIndex === 0,
    () => operations.swap(categoria.imagens, imageIndex, imageIndex - 1)
  );
  galleryIconButton(
    actions, "↓", t("gallery.image.moveDown"), imageIndex === categoria.imagens.length - 1,
    () => operations.swap(categoria.imagens, imageIndex, imageIndex + 1)
  );
  galleryIconButton(actions, "✕", t("gallery.image.remove"), false, () => {
    categoria.imagens.splice(imageIndex, 1);
    operations.refresh();
  });

  const content = item.createDiv({ cls: "wiki-builder-gallery-editor-image-content" });
  const preview = content.createDiv({ cls: "wiki-builder-gallery-editor-thumbnail" });
  const file = operations.resolveImage(imagem.caminho);
  if (file) {
    preview.createSpan({ text: t("gallery.image.loadingThumbnail") });
    operations.observeThumbnail(preview, file);
  } else preview.createSpan({ text: t("gallery.image.none") });
  const fields = content.createDiv({ cls: "wiki-builder-gallery-editor-fields" });
  new Setting(fields).setName(t("gallery.image.file")).setDesc(imagem.caminho || t("gallery.image.noneSelected"))
    .addButton(button => button.setButtonText(imagem.caminho ? t("gallery.image.change") : t("gallery.image.select")).onClick(() => {
      new ImagePickerModal(operations.app, file => {
        imagem.caminho = file.path;
        operations.refresh();
      }).open();
    }));
  const captionRow = fields.createDiv({ cls: "wiki-builder-gallery-editor-caption-row" });
  captionRow.createEl("label", { text: t("gallery.image.caption") });
  const caption = captionRow.createEl("textarea", {
    attr: { rows: "2", placeholder: t("gallery.image.captionPlaceholder") }
  });
  caption.value = imagem.legenda;
  caption.addEventListener("input", () => {
    imagem.legenda = caption.value;
  });
  // Permite inserir links internos mesmo sem uma seleção ativa.
  attachTextContextMenu(caption, operations.app, { allowLinkWithoutSelection: true });
}
