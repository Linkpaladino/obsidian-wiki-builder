import { t } from "../../i18n";
import { deleteWikiBlock } from "../../shared/blockDeletion";

import {
  App,
  Notice,
  TFile,
  type MarkdownPostProcessorContext
} from "obsidian";

import { GalleryDocumentModal } from "./editor/GalleryDocumentModal";

import {
  gerarBlocoGaleria,
  lerDocumentoGaleria
} from "./galleryParser";

// Só atualiza a galeria quando o bloco correspondente é único.
export function editarGaleria(app: App, ctx: MarkdownPostProcessorContext, el: HTMLElement, source: string): void {
  const arquivo = app.vault.getAbstractFileByPath(ctx.sourcePath);
  if (!(arquivo instanceof TFile) || !ctx.getSectionInfo(el)) {
    new Notice(t("gallery.notice.notFound"));
    return;
  }
  new GalleryDocumentModal(app, async documento => {
    let atualizado = false;
    const normalizar = (value: string): string => value.replace(/\r\n/g, "\n").trim();
    try {
      await app.vault.process(arquivo, content => {
        const linhas = content.split("\n");
        const matches: { start: number; end: number }[] = [];
        for (let i = 0; i < linhas.length; i++) {
          if (!/^ {0,3}```\s*galeria\s*$/i.test(linhas[i] ?? "")) continue;
          for (let j = i + 1; j < linhas.length; j++) {
            if (!/^ {0,3}```\s*$/.test(linhas[j] ?? "")) continue;
            if (normalizar(linhas.slice(i + 1, j).join("\n")) === normalizar(source)) {
              matches.push({ start: i, end: j });
            }
            i = j;
            break;
          }
        }
        if (matches.length !== 1) return content;
        const match = matches[0];
        if (!match) return content;
        const novoBloco = gerarBlocoGaleria(documento).split("\n");
        linhas.splice(match.start, match.end - match.start + 1, ...novoBloco);
        atualizado = true;
        return linhas.join("\n");
      });
      new Notice(atualizado ? t("gallery.notice.updated") : t("gallery.notice.originalMissing"));
      return atualizado;
    } catch (error) {
      console.error("Wiki Builder: erro ao atualizar galeria", error);
      new Notice(t("gallery.notice.updateError"));
      return false;
    }
  }, lerDocumentoGaleria(source), () => deleteWikiBlock(app, arquivo, "galeria", source)).open();
}
