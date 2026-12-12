import {
  App,
  Modal,
  TFile,
  setIcon
} from "obsidian";

import type {
  GalleryDocument,
  GalleryImage
} from "./galleryTypes";

import { t } from "../../i18n";
import { validGalleryTheme } from "./galleryTheme";

class GalleryImagePreviewModal extends Modal {
  constructor(app: App, private readonly url: string, private readonly alt: string) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("wiki-builder-gallery-preview-modal");
    this.contentEl.empty();
    this.contentEl.createEl("img", {
      cls: "wiki-builder-gallery-preview-image",
      attr: { src: this.url, alt: this.alt }
    });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

function renderLegenda(app: App, el: HTMLElement, texto: string, sourcePath: string): void {
  const re = /\[\[([^\]\n]+)\]\]|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let pos = 0;
  for (const match of texto.matchAll(re)) {
    const inicio = match.index ?? 0;
    if (inicio > pos) el.appendText(texto.slice(pos, inicio));
    if (match[1] !== undefined) {
      const [destino, ...rotulo] = match[1].split("|");
      const alvo = (destino ?? "").trim();
      if (alvo) {
        const link = el.createEl("a", {
          text: rotulo.join("|").trim() || alvo,
          attr: { href: alvo, "data-href": alvo }
        });
        link.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          void app.workspace.openLinkText(alvo, sourcePath, event.ctrlKey || event.metaKey);
        });
      } else {
        el.appendText(match[0]);
      }
    } else if (match[2] && match[3]) {
      const link = el.createEl("a", {
        text: match[2],
        attr: { href: match[3], target: "_blank", rel: "noopener noreferrer" }
      });
      link.addEventListener("click", event => event.stopPropagation());
    }
    pos = inicio + match[0].length;
  }
  if (pos < texto.length) el.appendText(texto.slice(pos));
}

function resolverImagem(app: App, imagem: GalleryImage, sourcePath: string): string | undefined {
  const caminho = imagem.caminho.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
  const arquivo = app.metadataCache.getFirstLinkpathDest(caminho, sourcePath)
    ?? app.vault.getAbstractFileByPath(caminho);
  return arquivo instanceof TFile ? app.vault.getResourcePath(arquivo) : undefined;
}

export function renderGallery(app: App, container: HTMLElement, documento: GalleryDocument, sourcePath: string, onEdit?: () => void): void {
  const raiz = container.createDiv({ cls: "wiki-builder-gallery" });
  if (documento.temaIndividual) {
    const tema = validGalleryTheme(documento.temaIndividual);
    raiz.style.setProperty("--wiki-builder-gallery-categorias", tema.categorias);
    raiz.style.setProperty("--wiki-builder-gallery-indicador", tema.indicador);
    raiz.style.setProperty("--wiki-builder-gallery-legendas", tema.legendas);
    raiz.style.setProperty("--wiki-builder-gallery-links", tema.links);
  }
  const categorias = documento.categorias;
  if (!categorias.length) {
    raiz.createDiv({ cls: "wiki-builder-gallery-empty", text: t("gallery.render.empty") });
    return;
  }

  // Mantém o botão de edição fora dos controles nativos.
  const toolbar = raiz.createDiv({ cls: "wiki-builder-gallery-toolbar" });
  if (onEdit) {
    const edit = toolbar.createEl("button", {
      cls: "wiki-builder-gallery-edit-button",
      attr: { type: "button", "aria-label": t("gallery.render.edit"), title: t("gallery.render.edit") }
    });
    setIcon(edit, "pencil");
    edit.addEventListener("click", onEdit);
  }
  const tabs = toolbar.createDiv({ cls: "wiki-builder-gallery-tabs" });
  tabs.setAttribute("role", "tablist");
  const painel = raiz.createDiv({ cls: "wiki-builder-gallery-panel" });
  painel.setAttribute("role", "tabpanel");
  const botoes: HTMLButtonElement[] = [];

  const selecionar = (indice: number): void => {
    botoes.forEach((botao, i) => {
      botao.classList.toggle("is-active", i === indice);
      botao.setAttribute("aria-selected", String(i === indice));
      botao.tabIndex = i === indice ? 0 : -1;
    });
    painel.empty();
    const categoria = categorias[indice];
    if (!categoria) return;
    if (!categoria.imagens.length) {
      painel.createDiv({ cls: "wiki-builder-gallery-empty", text: t("gallery.render.noImages") });
      return;
    }
    const grade = painel.createDiv({ cls: "wiki-builder-gallery-grid" });
    for (const imagem of categoria.imagens) {
      const item = grade.createDiv({ cls: "wiki-builder-gallery-item" });
      const url = resolverImagem(app, imagem, sourcePath);
      const area = item.createDiv({ cls: "wiki-builder-gallery-image-area" });
      if (url) {
        const botao = area.createEl("button", {
          cls: "wiki-builder-gallery-image-button",
          attr: { type: "button", "aria-label": `${t("gallery.render.enlarge")}: ${imagem.legenda || imagem.caminho}` }
        });
        botao.createEl("img", {
          attr: { src: url, alt: imagem.legenda || imagem.caminho, loading: "lazy" }
        });
        // Impede que o Live Preview também abra o visualizador nativo.
        botao.addEventListener("mousedown", event => event.stopPropagation());
        botao.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          new GalleryImagePreviewModal(app, url, imagem.legenda || imagem.caminho).open();
        });
      } else {
        area.createDiv({ cls: "wiki-builder-gallery-missing", text: `${t("gallery.render.missingImage")}: ${imagem.caminho}` });
      }
      if (imagem.legenda) {
        const legenda = item.createDiv({ cls: "wiki-builder-gallery-caption" });
        renderLegenda(app, legenda, imagem.legenda, sourcePath);
      }
    }
  };

  categorias.forEach((categoria, indice) => {
    const botao = tabs.createEl("button", {
      cls: "wiki-builder-gallery-tab",
      text: categoria.nome || t("gallery.render.images"),
      attr: { type: "button", role: "tab" }
    });
    botao.addEventListener("click", () => selecionar(indice));
    botao.addEventListener("keydown", event => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const proximo = (indice + (event.key === "ArrowRight" ? 1 : -1) + categorias.length) % categorias.length;
      selecionar(proximo);
      botoes[proximo]?.focus();
    });
    botoes.push(botao);
  });
  selecionar(0);
}
