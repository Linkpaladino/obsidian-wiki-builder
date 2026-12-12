import { Plugin } from "obsidian";

import { t } from "../../i18n";

import {
  lerDocumentoGaleria,
  gerarBlocoGaleria
} from "./galleryParser";

import { renderGallery } from "./galleryRenderer";
import { GalleryDocumentModal } from "./editor/GalleryDocumentModal";
import { editarGaleria } from "./galleryService";

export function registerGallery(plugin: Plugin): void {
  plugin.registerMarkdownCodeBlockProcessor("galeria", (source, el, ctx) => {
    renderGallery(
      plugin.app,
      el,
      lerDocumentoGaleria(source),
      ctx.sourcePath,
      () => editarGaleria(plugin.app, ctx, el, source)
    );
  });

  plugin.addCommand({
    id: "criar-galeria",
    name: t("gallery.command.create"),
    editorCallback: editor => {
      new GalleryDocumentModal(plugin.app, async documento => {
        editor.replaceSelection(gerarBlocoGaleria(documento) + "\n\n");
        return true;
      }).open();
    }
  });
}
