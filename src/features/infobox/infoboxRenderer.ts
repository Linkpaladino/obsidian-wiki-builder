import {
  App,
  Modal,
  setIcon
} from "obsidian";

import { t } from "../../i18n";

import { registerInfoboxGallerySwipe } from "./infoboxGallerySwipe";
import { validTheme } from "./theme";
import type { InfoboxDocument } from "./types";

type RenderOptions = {
  app: App;
  container: HTMLElement;
  dados: InfoboxDocument;
  sourcePath: string;
  onEdit: () => void;
};
/** Renderiza links sem interpretar conteúdo como HTML. */
function renderWikiLinks(app: App, parent: HTMLElement, value: string, sourcePath: string): void {
  // Aceita links internos [[Nota|Rótulo]] e externos Markdown.
  const re = /\[\[([^\]\n]+)\]\]|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let cursor = 0;
  for (const match of value.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > cursor)
      parent.appendText(value.slice(cursor, index));
    if (match[1] !== undefined) {
      const parts = match[1].split("|");
      const target = (parts[0] ?? "").trim();
      const label = (parts.slice(1).join("|") || target).trim();
      if (target) {
        const anchor = parent.createEl("a", {
          cls: "wiki-builder-internal-link",
          text: label,
          attr: { href: target, "data-href": target }
        });
        anchor.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          void app.workspace.openLinkText(target, sourcePath, event.ctrlKey || event.metaKey);
        });
      } else
        parent.appendText(match[0]);
    } else if (match[2] !== undefined && match[3] !== undefined) {
      const url = match[3];
      const anchor = parent.createEl("a", {
        cls: "wiki-builder-external-link",
        text: match[2],
        attr: { href: url, target: "_blank", rel: "noopener noreferrer" }
      });
      anchor.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }
    cursor = index + match[0].length;
  }
  if (cursor < value.length)
    parent.appendText(value.slice(cursor));
}
/** Visualizador ampliado; usa o modal nativo para Esc e clique fora. */
class InfoboxImagePreviewModal extends Modal {
  constructor(app: App, private readonly imageUrl: string, private readonly imageAlt: string) {
    super(app);
  }
  onOpen(): void {
    this.modalEl.addClass("wiki-builder-image-preview-modal");
    this.contentEl.empty();
    const image = this.contentEl.createEl("img", {
      cls: "wiki-builder-image-preview-full",
      attr: { src: this.imageUrl, alt: this.imageAlt }
    });
    image.addEventListener("click", event => event.stopPropagation());
  }
  onClose(): void {
    this.contentEl.empty();
  }
}

export function renderInfobox({ app, container, dados, sourcePath, onEdit }: RenderOptions): void {
  const box = container.createDiv({
    cls: "wiki-builder-infobox"
  });
  if (dados.temaIndividual) {
    const tema = validTheme(dados.temaIndividual);
    box.style.setProperty("--wiki-builder-main", tema.principal);
    box.style.setProperty("--wiki-builder-accent", tema.destaque);
    for (const key of ["nome", "titulos", "campos", "valores", "livreTitulos", "links"] as const)
      box.style.setProperty(`--wiki-builder-${key}`, tema[key]);
  }
  const posicao = dados.posicao === "esquerda" ? "esquerda" : "direita";
  box.addClass(`wiki-builder-position-${posicao}`);
  const topo = box.createDiv({
    cls: "wiki-builder-title"
  });
  topo.createSpan({
    text: dados.nome || t("infobox.render.unnamed")
  });
  const editar = topo.createEl("button", {
    cls: "wiki-builder-edit",
    attr: { type: "button", "aria-label": t("infobox.render.edit"), title: t("infobox.render.edit") }
  });
  setIcon(editar, "pencil");
  // Evita que o CodeMirror abra o Markdown antes do clique em editar.
  editar.addEventListener("pointerdown", event => {
    event.stopPropagation();
  });
  editar.addEventListener("mousedown", event => {
    event.preventDefault();
    event.stopPropagation();
  });
  editar.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    onEdit();
  });
  // Imagens legadas entram na galeria sem duplicar o caminho.
  const imagens = (dados.imagens ?? []).filter(item => item.caminho.trim());
  const galeria = dados.imagem && !imagens.some(item => item.caminho === dados.imagem)
    ? [{ titulo: "", caminho: dados.imagem }, ...imagens]
    : imagens;
  const resolvidas = galeria.map(item => ({
    titulo: item.titulo.trim(),
    arquivo: app.metadataCache.getFirstLinkpathDest(item.caminho, sourcePath)
  })).filter((item): item is {
    titulo: string;
    arquivo: import("obsidian").TFile;
  } => item.arquivo !== null);
  const primeira = resolvidas[0];
  if (primeira) {
    const area = box.createDiv({ cls: "wiki-builder-gallery" });
    const imagemArea = area.createDiv({ cls: "wiki-builder-image" });
    const img = imagemArea.createEl("img", {
      attr: { src: app.vault.getResourcePath(primeira.arquivo), alt: primeira.titulo || dados.nome }
    });
    // Reutiliza o elemento para ampliar sempre a imagem ativa.
    img.addClass("wiki-builder-image-clickable");
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", t("infobox.images.enlarge"));
    const ampliarImagem = () => new InfoboxImagePreviewModal(app, img.src, img.alt).open();
    img.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      ampliarImagem();
    });
    img.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        ampliarImagem();
      }
    });
    // Uma única imagem com título mantém a aba, sem setas.
    if (resolvidas.length === 1 && primeira.titulo) {
      const navegacao = area.createDiv({ cls: "wiki-builder-gallery-nav wiki-builder-gallery-nav-single" });
      const trilho = navegacao.createDiv({ cls: "wiki-builder-gallery-tabs" });
      trilho.createSpan({
        cls: "wiki-builder-gallery-tab is-active",
        text: primeira.titulo
      });
      area.insertBefore(navegacao, imagemArea);
    }
    if (resolvidas.length > 1) {
      const navegacao = area.createDiv({ cls: "wiki-builder-gallery-nav" });
      const anterior = navegacao.createEl("button", {
        cls: "wiki-builder-gallery-arrow", text: "‹",
        attr: { type: "button", "aria-label": t("infobox.images.scrollLeft") }
      });
      const trilho = navegacao.createDiv({ cls: "wiki-builder-gallery-tabs" });
      const proximo = navegacao.createEl("button", {
        cls: "wiki-builder-gallery-arrow", text: "›",
        attr: { type: "button", "aria-label": t("infobox.images.scrollRight") }
      });
      const abas: HTMLButtonElement[] = [];
      let indiceAtivo = 0;
      const selecionarImagem = (index: number, acompanharAba = false): void => {
        const item = resolvidas[index];
        if (!item)
          return;
        indiceAtivo = index;
        img.src = app.vault.getResourcePath(item.arquivo);
        img.alt = item.titulo || dados.nome;
        abas.forEach(botao => {
          botao.removeClass("is-active");
          botao.setAttribute("aria-pressed", "false");
        });
        const aba = abas[index]!;
        aba.addClass("is-active");
        aba.setAttribute("aria-pressed", "true");
        if (acompanharAba) {
          const deslocamento = aba.getBoundingClientRect().left - trilho.getBoundingClientRect().left;
          trilho.scrollTo({
            left: trilho.scrollLeft + deslocamento - (trilho.clientWidth - aba.clientWidth) / 2,
            behavior: "smooth"
          });
        }
      };
      resolvidas.forEach((item, index) => {
        const aba = trilho.createEl("button", {
          cls: "wiki-builder-gallery-tab" + (index === 0 ? " is-active" : ""),
          text: item.titulo || `${t("infobox.images.item")} ${index + 1}`,
          attr: { type: "button", "aria-pressed": index === 0 ? "true" : "false" }
        });
        abas.push(aba);
        aba.addEventListener("click", () => selecionarImagem(index));
      });
      registerInfoboxGallerySwipe(img, {
        getAdjacent: direction => {
          const item = resolvidas[indiceAtivo + direction];
          return item
            ? { src: app.vault.getResourcePath(item.arquivo), alt: item.titulo || dados.nome }
            : null;
        },
        onSwipe: direction => selecionarImagem(indiceAtivo + direction, true)
      });
      anterior.addEventListener("click", () => trilho.scrollBy({ left: -150, behavior: "smooth" }));
      proximo.addEventListener("click", () => trilho.scrollBy({ left: 150, behavior: "smooth" }));
      area.insertBefore(navegacao, imagemArea);
    }
  }
  for (const secao of dados.secoes) {
    if (secao.fields.length === 0)
      continue;
    // Recolher uma seção não altera o Markdown.
    const cabecalho = box.createDiv({ cls: "wiki-builder-section" });
    const botao = cabecalho.createEl("button", {
      cls: "wiki-builder-section-toggle",
      attr: { type: "button", "aria-expanded": "true" }
    });
    botao.createSpan({ cls: "wiki-builder-section-label", text: secao.title });
    const seta = botao.createSpan({ cls: "wiki-builder-section-chevron" });
    setIcon(seta, "chevron-up");
    const conteudo = box.createDiv({ cls: "wiki-builder-section-content" });
    botao.addEventListener("click", () => {
      const expandida = botao.getAttribute("aria-expanded") === "true";
      conteudo.hidden = expandida;
      botao.setAttribute("aria-expanded", String(!expandida));
      setIcon(seta, expandida ? "chevron-down" : "chevron-up");
    });
    const tabela = conteudo.createEl("table");
    for (const campo of secao.fields) {
      const valores = campo.values?.length
        ? campo.values
        : campo.value
          ? [campo.value]
          : [];
      const valoresValidos = valores.filter(valor => valor.trim().length > 0);
      if (valoresValidos.length === 0 && campo.tipo !== "livre")
        continue;
      const linha = tabela.createEl("tr");
      if (campo.tipo === "livre") {
        linha.addClass("wiki-builder-free-row");
        const celula = linha.createEl("td", { cls: "wiki-builder-free-content", attr: { colspan: "2" } });
        if (campo.label.trim())
          celula.createDiv({ cls: "wiki-builder-free-title", text: campo.label });
        const itens = campo.livreItens ?? valoresValidos.map(texto => ({ tipo: "texto" as const, texto }));
        for (const item of itens) {
          if (!item.texto.trim())
            continue;
          if (item.tipo === "titulo") {
            celula.createDiv({ cls: "wiki-builder-free-title", text: item.texto });
          } else {
            const elemento = celula.createDiv({ cls: "wiki-builder-free-value" });
            renderWikiLinks(app, elemento, item.texto, sourcePath);
          }
        }
        continue;
      }
      linha.createEl("td", {
        text: campo.label,
        cls: "wiki-builder-field-label"
      });
      const celulaValores = linha.createEl("td", {
        cls: "wiki-builder-field-values"
      });
      for (const valor of valoresValidos) {
        celulaValores.createDiv({
          cls: "wiki-builder-field-value",
        });
        const item = celulaValores.lastElementChild as HTMLElement;
        renderWikiLinks(app, item, valor, sourcePath);
      }
    }
  }
}
