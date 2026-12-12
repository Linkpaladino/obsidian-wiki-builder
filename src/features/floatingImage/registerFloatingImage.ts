import { t } from "../../i18n";

import {
  Notice,
  Plugin
} from "obsidian";

import { FloatingImageDocumentModal } from "./editor/FloatingImageDocumentModal";

import {
  lerImagemFlutuante,
  gerarBlocoImagemFlutuante
} from "./floatingImageParser";

import { renderFloatingImage } from "./floatingImageRenderer";
import { editarImagemFlutuante } from "./floatingImageService";

export function registerFloatingImage(plugin: Plugin): void {
  plugin.registerMarkdownCodeBlockProcessor("flutuante", (source, el, ctx) => {
    renderFloatingImage(
      plugin.app,
      el,
      lerImagemFlutuante(source),
      ctx.sourcePath,
      () => editarImagemFlutuante(plugin.app, ctx, el, source)
    );
  });

  plugin.addCommand({
    id: "criar-imagem-flutuante",
    name: t("floating.command.create"),
    editorCallback: (editor, ctx) => {
      if (!ctx.file) {
        new Notice(t("floating.notice.openNote"));
        return;
      }

      try {
        new FloatingImageDocumentModal(plugin.app, async doc => {
          if (!ctx.file) {
            new Notice(t("floating.notice.noteClosed"));
            return false;
          }

          editor.replaceSelection(gerarBlocoImagemFlutuante(doc) + "\n\n");
          return true;
        }).open();
      } catch (error) {
        console.error("Wiki Builder: erro ao abrir Editor de Imagem Flutuante", error);
        new Notice(t("floating.notice.openError"));
      }
    }
  });
}
