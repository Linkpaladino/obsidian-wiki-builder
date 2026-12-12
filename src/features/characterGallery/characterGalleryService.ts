import { t } from "../../i18n";
import { deleteWikiBlock } from "../../shared/blockDeletion";

import {
  App,
  Notice,
  TFile,
  type MarkdownPostProcessorContext
} from "obsidian";

import { CharacterGalleryDocumentModal } from "./editor/CharacterGalleryDocumentModal";

import {
  gerarBlocoPersonagens,
  lerGaleriaPersonagens
} from "./characterGalleryParser";

// Evita substituir blocos diferentes com conteúdo idêntico.
export function editarGaleriaPersonagens(
  app: App,
  ctx: MarkdownPostProcessorContext,
  el: HTMLElement,
  source: string
): void {
  const file = app.vault.getAbstractFileByPath(ctx.sourcePath);
  if (!(file instanceof TFile) || !ctx.getSectionInfo(el)) {
    new Notice(t("characters.notice.notFound"));
    return;
  }
  new CharacterGalleryDocumentModal(app, async (document) => {
    let saved = false;
    const normalize = (text: string) => text.replace(/\r\n/g, "\n").trim();
    try {
      await app.vault.process(file, content => {
        const lines = content.split("\n");
        const matches: {
          first: number;
          last: number;
        }[] = [];
        for (let i = 0; i < lines.length; i++) {
          if (!/^ {0,3}```\s*personagens\s*$/i.test(lines[i] ?? ""))
            continue;
          for (let j = i + 1; j < lines.length; j++) {
            if (!/^ {0,3}```\s*$/.test(lines[j] ?? ""))
              continue;
            if (normalize(lines.slice(i + 1, j).join("\n")) === normalize(source))
              matches.push({ first: i, last: j });
            i = j;
            break;
          }
        }
        if (matches.length !== 1)
          return content;
        const match = matches[0];
        if (!match)
          return content;
        lines.splice(match.first, match.last - match.first + 1, ...gerarBlocoPersonagens(document).split("\n"));
        saved = true;
        return lines.join("\n");
      });
      new Notice(saved
        ? t("characters.notice.updated")
        : t("characters.notice.originalMissing"));
      return saved;
    } catch (error) {
      console.error("Wiki Builder: falha ao salvar personagens", error);
      new Notice(t("characters.notice.updateError"));
      return false;
    }
  }, lerGaleriaPersonagens(source), () => deleteWikiBlock(app, file, "personagens", source)).open();
}
