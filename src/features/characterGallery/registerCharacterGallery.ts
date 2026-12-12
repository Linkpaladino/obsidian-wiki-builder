import { t } from "../../i18n";

import {
  MarkdownRenderChild,
  Plugin
} from "obsidian";

import { CharacterGalleryDocumentModal } from "./editor/CharacterGalleryDocumentModal";

import {
  lerGaleriaPersonagens,
  gerarBlocoPersonagens
} from "./characterGalleryParser";

import { renderCharacterGallery } from "./characterGalleryRenderer";
import { editarGaleriaPersonagens } from "./characterGalleryService";

// Libera observadores quando o bloco é recriado no Live Preview.
class CharacterGalleryRenderChild extends MarkdownRenderChild {
  constructor(containerEl: HTMLElement, private readonly dispose: () => void) {
    super(containerEl);
  }

  onunload(): void {
    this.dispose();
  }
}
export function registerCharacterGallery(plugin: Plugin): void {
  plugin.registerMarkdownCodeBlockProcessor("personagens", (source, el, ctx) => {
    const dispose = renderCharacterGallery(
      plugin.app,
      el,
      lerGaleriaPersonagens(source),
      ctx.sourcePath,
      () => editarGaleriaPersonagens(plugin.app, ctx, el, source)
    );
    ctx.addChild(new CharacterGalleryRenderChild(el, dispose));
  });
  plugin.addCommand({
    id: "criar-galeria-personagens",
    name: t("characters.command.create"),
    editorCallback: editor => {
      new CharacterGalleryDocumentModal(plugin.app, async (doc) => {
        editor.replaceSelection(gerarBlocoPersonagens(doc) + "\n\n");
        return true;
      }).open();
    }
  });
}
