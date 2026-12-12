import {
  App,
  Notice,
  TFile,
  type MarkdownPostProcessorContext
} from "obsidian";

import {
  lerDocumentoInfobox,
  gerarDocumentoInfobox
} from "./infoboxDocumentParser";

import type { InfoboxDocument } from "./types";
import { InfoboxDocumentModal } from "./editor/InfoboxDocumentModal";
import { deleteWikiBlock } from "../../shared/blockDeletion";

import { t } from "../../i18n";

type BlocoInfobox = {
  inicio: number;
  fim: number;
  source: string;
};

/** Evita editar blocos ambíguos com conteúdo idêntico. */
function encontrarBloco(conteudo: string, sourceEsperado: string): BlocoInfobox | null {
  const linhas = conteudo.split("\n");
  const candidatos: BlocoInfobox[] = [];

  for (let i = 0; i < linhas.length; i++) {
    if (!/^\s*```infobox\s*$/.test(linhas[i] ?? "")) {
      continue;
    }
    for (let j = i + 1; j < linhas.length; j++) {
      if (!/^\s*```\s*$/.test(linhas[j] ?? "")) {
        continue;
      }
      candidatos.push({
        inicio: i,
        fim: j,
        source: linhas.slice(i + 1, j).join("\n")
      });
      i = j;
      break;
    }
  }

  const normalizar = (texto: string): string => texto.replace(/\r\n/g, "\n").trim();
  const correspondentes = candidatos.filter(bloco => normalizar(bloco.source) === normalizar(sourceEsperado));
  if (correspondentes.length !== 1) {
    return null;
  }

  return correspondentes[0] ?? null;
}

export function editarInfobox(
  app: App,
  ctx: MarkdownPostProcessorContext,
  el: HTMLElement,
  source: string,
  _documento: InfoboxDocument
): void {
  if (!ctx.getSectionInfo(el)) {
    new Notice(t("infobox.notice.notFound"));
    return;
  }
  editarInfoboxPorCaminho(app, ctx.sourcePath, source);
}
/** Abre o editor de cards renderizados fora do bloco original. */
export function editarInfoboxPorCaminho(app: App, sourcePath: string, source: string): void {
  const arquivo = app.vault.getAbstractFileByPath(sourcePath);
  if (!(arquivo instanceof TFile)) {
    new Notice(t("infobox.notice.notFound"));
    return;
  }
  // O editor trabalha com uma cópia independente dos dados.
  const dadosIniciais = lerDocumentoInfobox(source);
  new InfoboxDocumentModal(app, async (novosDados) => {
    let atualizado = false;
    try {
      await app.vault.process(arquivo, conteudo => {
        const bloco = encontrarBloco(conteudo, source);
        if (!bloco) {
          return conteudo;
        }
        const linhas = conteudo.split("\n");
        const novoSource = gerarDocumentoInfobox(novosDados);
        linhas.splice(bloco.inicio + 1, bloco.fim - bloco.inicio - 1, ...novoSource.split("\n"));
        atualizado = true;
        return linhas.join("\n");
      });
      if (atualizado) {
        new Notice(t("infobox.notice.updated"));
      } else {
        new Notice(t("infobox.notice.originalMissing"));
      }
      return atualizado;
    } catch (erro) {
      console.error("Wiki Builder:", erro);
      new Notice(t("infobox.notice.updateError"));
      return false;
    }
  }, dadosIniciais, () => deleteWikiBlock(app, arquivo, "infobox", source)).open();
}
