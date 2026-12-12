import { t } from "../../i18n";

import {
  App,
  Notice,
  TFile,
  type MarkdownPostProcessorContext
} from "obsidian";

import { deleteWikiBlock } from "../../shared/blockDeletion";
import { FloatingImageDocumentModal } from "./editor/FloatingImageDocumentModal";

import {
  gerarBlocoImagemFlutuante,
  lerImagemFlutuante
} from "./floatingImageParser";

export function editarImagemFlutuante(app: App, ctx: MarkdownPostProcessorContext, el: HTMLElement, source: string): void {
  if (!ctx.getSectionInfo(el)) {
    new Notice(t("floating.notice.notFound"));
    return;
  }

  editarImagemFlutuantePorCaminho(app, ctx.sourcePath, source);
}

// Edita somente um bloco correspondente ao Markdown original.
export function editarImagemFlutuantePorCaminho(app: App, sourcePath: string, source: string): void {
  const file = app.vault.getAbstractFileByPath(sourcePath);

  if (!(file instanceof TFile)) {
    new Notice(t("floating.notice.notFound"));
    return;
  }

  new FloatingImageDocumentModal(app, async doc => {
    let changed = false;
    const norm = (value: string) => value.replace(/\r\n/g, "\n").trim();

    try {
      await app.vault.process(file, content => {
        const lineEnding = content.includes("\r\n") ? "\r\n" : "\n";
        const lines = content.split(/\r?\n/);
        const matches: { start: number; end: number }[] = [];

        for (let i = 0; i < lines.length; i++) {
          if (!/^ {0,3}```\s*flutuante\s*$/i.test(lines[i] ?? "")) continue;

          for (let j = i + 1; j < lines.length; j++) {
            if (!/^ {0,3}```\s*$/.test(lines[j] ?? "")) continue;

            if (norm(lines.slice(i + 1, j).join("\n")) === norm(source)) matches.push({ start: i, end: j });
            i = j;
            break;
          }
        }

        if (matches.length !== 1) return content;

        const match = matches[0];
        if (!match) return content;

        lines.splice(match.start, match.end - match.start + 1, ...gerarBlocoImagemFlutuante(doc).split("\n"));
        changed = true;
        return lines.join(lineEnding);
      });

      new Notice(changed ? t("floating.notice.updated") : t("floating.notice.originalMissing"));
      return changed;
    } catch (error) {
      console.error("Wiki Builder: erro ao salvar Imagem Flutuante", error);
      new Notice(t("floating.notice.updateError"));
      return false;
    }
  }, lerImagemFlutuante(source), () => deleteWikiBlock(app, file, "flutuante", source)).open();
}
