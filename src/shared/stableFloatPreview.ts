import {
  RangeSetBuilder,
  StateEffect,
  StateField
} from "@codemirror/state";

import {
  Decoration,
  EditorView,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate
} from "@codemirror/view";

import {
  MarkdownView,
  type Plugin
} from "obsidian";

import { renderInfobox } from "../features/infobox/infoboxRenderer";
import { lerDocumentoInfobox } from "../features/infobox/infoboxDocumentParser";
import { editarInfoboxPorCaminho } from "../features/infobox/infoboxService";
import { renderFloatingImage } from "../features/floatingImage/floatingImageRenderer";
import { lerImagemFlutuante } from "../features/floatingImage/floatingImageParser";
import { editarImagemFlutuantePorCaminho } from "../features/floatingImage/floatingImageService";

import {
  applyBlockClearances,
  blockClearanceField,
  scanStructuralBlocks,
  type FloatObstacle
} from "./stableFloatClearance";

/**
 * Mantém os cards fora do conteúdo virtualizado no Live Preview.
 * Decorações de linha reservam espaço para o texto sem alterar o DOM do editor.
 */

type Side = "left" | "right";
type Kind = "infobox" | "flutuante";

type SourceBlock = {
  id: string;
  kind: Kind;
  from: number;
  to: number;
  closingLine: number;
  source: string;
  side: Side;
  width: number;
  gap: number;
};

type Card = { block: SourceBlock; element: HTMLDivElement; height: number };
type Inset = { from: number; left: number; right: number };

const MIN_COLUMN = 580;
const MIN_TEXT = 190;
const setInsets = StateEffect.define<readonly Inset[]>();

function decoratedInsets(insets: readonly Inset[]): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  for (const item of insets) {
    builder.add(item.from, item.from, Decoration.line({
      attributes: {
        class: "wb-stable-line-inset",
        style: `--wb-stable-inset-left:${Math.round(item.left)}px;--wb-stable-inset-right:${Math.round(item.right)}px;`
      }
    }));
  }
  return builder.finish();
}

// O CodeMirror mede as linhas decoradas, inclusive após quebras de texto.
const insetField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    let next = transaction.docChanged ? value.map(transaction.changes) : value;
    for (const effect of transaction.effects) {
      if (effect.is(setInsets)) next = decoratedInsets(effect.value);
    }
    return next;
  },
  provide: field => EditorView.decorations.from(field)
});

function getMarkdownView(plugin: Plugin, editor: EditorView): MarkdownView | null {
  for (const leaf of plugin.app.workspace.getLeavesOfType("markdown")) {
    const candidate = leaf.view;
    if (candidate instanceof MarkdownView && candidate.containerEl.contains(editor.dom)) return candidate;
  }
  return null;
}

function scanBlocks(view: EditorView): SourceBlock[] {
  const doc = view.state.doc;
  const result: SourceBlock[] = [];
  for (let i = 1; i <= doc.lines; i++) {
    const begin = doc.line(i);
    const match = /^ {0,3}```\s*(infobox|flutuante)\s*$/i.exec(begin.text);
    if (!match) continue;
    const kind = match[1]!.toLowerCase() as Kind;
    let end = i + 1;
    while (end <= doc.lines && !/^ {0,3}```\s*$/.test(doc.line(end).text)) end++;
    if (end > doc.lines) continue;
    const source = doc.sliceString(begin.to + 1, doc.line(end).from).replace(/\n$/, "");
    let side: Side;
    let width: number;
    let gap: number;
    try {
      if (kind === "infobox") {
        const data = lerDocumentoInfobox(source);
        side = data.posicao === "esquerda" ? "left" : "right";
        width = 300;
        gap = 24;
      } else {
        const data = lerImagemFlutuante(source);
        side = data.lado === "esquerda" ? "left" : "right";
        const configuredWidth = Number(data.largura);
        const configuredGap = Number(data.espacamento);
        width = Number.isFinite(configuredWidth) ? Math.max(120, Math.min(400, configuredWidth)) : 150;
        gap = Number.isFinite(configuredGap) ? Math.max(0, Math.min(40, configuredGap)) : 16;
      }
      result.push({
        id: `${kind}:${begin.from}:${source}`,
        kind, from: begin.from, to: doc.line(end).to,
        closingLine: end, source, side, width, gap
      });
    } catch (error) {
      console.warn("Wiki Builder: bloco não analisado pelo contorno do Live Preview", error);
    }
    i = end;
  }
  return result;
}

// Estimativa conservadora para trechos ainda não medidos pelo editor.
function estimateLineHeight(
  text: string,
  availableWidth: number,
  glyphWidth: number,
  lineHeight: number
): number {
  const clean = text.replace(/\t/g, "    ");
  const width = Math.max(70, availableWidth);
  const visualLines = Math.max(1, Math.ceil((clean.length * glyphWidth * 1.12) / width));
  return visualLines * lineHeight;
}

class StableFloatPreview {
  private readonly doc: Document;
  private readonly win: Window;
  private readonly layer: HTMLDivElement;
  private readonly mutation: MutationObserver;
  private readonly resize: ResizeObserver;
  private readonly cards = new Map<string, Card>();
  private blocks: SourceBlock[] = [];
  private lastPath = "";
  private lastDoc = "";
  private lastInsets = "";
  private scheduled = 0;
  private destroyed = false;
  private wasEnabled = false;
  private source: HTMLElement | null = null;

  constructor(private readonly view: EditorView, private readonly plugin: Plugin) {
    this.doc = view.dom.ownerDocument;
    this.win = this.doc.defaultView ?? window;
    this.layer = this.doc.createElement("div");
    this.layer.className = "wb-stable-float-layer";
    this.layer.setAttribute("aria-label", "Elementos flutuantes do Wiki Builder");
    view.dom.appendChild(this.layer);
    this.mutation = new MutationObserver(() => this.schedule());
    this.source = this.getSource();
    if (this.source) this.mutation.observe(this.source, { attributes: true, attributeFilter: ["class"] });
    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(view.contentDOM);
    this.resize.observe(view.scrollDOM);
    this.view.scrollDOM.addEventListener("scroll", this.onScroll, { passive: true });
    this.win.addEventListener("resize", this.onScroll);
    this.doc.addEventListener("load", this.onImageLoad, true);
    this.schedule();
  }

  private getSource(): HTMLElement | null {
    const current = this.view.dom.closest<HTMLElement>(".markdown-source-view");
    if (current && current !== this.source) {
      this.source = current;
      if (this.mutation) this.mutation.observe(current, { attributes: true, attributeFilter: ["class"] });
    }
    return current;
  }

  private isEnabled(): boolean {
    return !!this.getSource()?.matches(".markdown-source-view.is-live-preview:not(.wb-stable-flow-off)");
  }

  private readonly onScroll = (): void => this.schedule();
  private readonly onImageLoad = (event: Event): void => {
    if (event.target instanceof HTMLImageElement && this.layer.contains(event.target)) this.schedule();
  };

  private schedule(): void {
    if (this.destroyed || this.scheduled) return;
    this.scheduled = this.win.requestAnimationFrame(() => {
      this.scheduled = 0;
      if (!this.destroyed) this.synchronize();
    });
  }

  private applyInsets(insets: Inset[]): void {
    const signature = insets.map(x => `${x.from}:${x.left}:${x.right}`).join("|");
    if (signature === this.lastInsets) return;
    this.lastInsets = signature;
    this.view.dispatch({ effects: setInsets.of(insets) });
  }

  private setLayerVisible(visible: boolean): void {
    this.layer.classList.toggle("wb-stable-float-hidden", !visible);
    this.layer.classList.toggle("wb-stable-float-visible", visible);
  }

  private clear(notifyEditor = true): void {
    for (const card of this.cards.values()) this.resize.unobserve(card.element);
    this.cards.clear();
    this.layer.replaceChildren();
    this.setLayerVisible(false);
    this.blocks = [];
    this.lastDoc = "";
    this.lastPath = "";
    this.wasEnabled = false;
    this.getSource()?.classList.remove("wb-stable-flow-ready");
    if (notifyEditor) {
      this.applyInsets([]);
      applyBlockClearances(this.view, [], [], 0);
    }
  }

  private makeCard(block: SourceBlock, path: string): Card {
    const element = this.doc.createElement("div");
    element.className = `wb-stable-float-card wb-stable-float-${block.kind}`;
    this.layer.appendChild(element);
    if (block.kind === "infobox") {
      renderInfobox({
        app: this.plugin.app,
        container: element,
        dados: lerDocumentoInfobox(block.source),
        sourcePath: path,
        onEdit: () => editarInfoboxPorCaminho(this.plugin.app, path, block.source)
      });
    } else {
      renderFloatingImage(
        this.plugin.app, element, lerImagemFlutuante(block.source), path,
        () => editarImagemFlutuantePorCaminho(this.plugin.app, path, block.source)
      );
    }
    element.querySelectorAll<HTMLImageElement>("img").forEach(img => {
      img.loading = "eager";
    });
    this.resize.observe(element);
    return { block, element, height: 0 };
  }

  private reconcile(path: string): void {
    const doc = this.view.state.doc.toString();
    if (doc === this.lastDoc && path === this.lastPath) return;
    const blocks = scanBlocks(this.view);
    const ids = new Set(blocks.map(block => block.id));
    for (const [id, card] of this.cards) {
      if (ids.has(id) && path === this.lastPath) continue;
      this.resize.unobserve(card.element);
      card.element.remove();
      this.cards.delete(id);
    }
    this.blocks = blocks;
    this.lastDoc = doc;
    this.lastPath = path;
    for (const block of blocks) {
      if (this.cards.has(block.id)) continue;
      try {
        this.cards.set(block.id, this.makeCard(block, path));
      } catch (error) {
        console.error("Wiki Builder: falha no card do contorno do Live Preview", error);
      }
    }
  }

  // Evita duplicar o card quando o Markdown original está visível.
  private isSourceCodeVisible(block: SourceBlock): boolean {
    if (block.from < this.view.viewport.from || block.from > this.view.viewport.to) return false;
    try {
      const location = this.view.domAtPos(block.from);
      const node = location.node;
      const element = node.nodeType === 1 ? (node as Element) : node.parentElement;
      const line = element?.closest(".cm-line");
      if (!line || !this.view.contentDOM.contains(line)) return false;
      const text = (line.textContent ?? "").replace(/\u200b/g, "").trimStart();
      return /^`{3,}\s*(infobox|flutuante)\b/i.test(text);
    } catch {
      // Widgets fora da área visível podem não ter posição no DOM.
      return false;
    }
  }

  // Galerias isoladas não são texto e usam o fluxo nativo do editor.
  private hasTextToWrap(): boolean {
    const doc = this.view.state.doc;
    for (let i = 0; i < this.blocks.length; i++) {
      const block = this.blocks[i]!;
      const nextBlockStart = this.blocks[i + 1]?.from ?? doc.length;
      const content = doc.sliceString(block.to, nextBlockStart);
      if (block.kind !== "flutuante") {
        if (content.trim().length > 0) return true;
        continue;
      }
      const lines = content.split("\n");
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
        const line = lines[lineIndex]!;
        if (/^ {0,3}```\s*galeria\s*$/i.test(line)) {
          let closing = lineIndex + 1;
          while (closing < lines.length && !/^ {0,3}```\s*$/.test(lines[closing]!)) closing++;
          if (closing < lines.length) {
            lineIndex = closing;
            continue;
          }
        }
        if (line.trim().length > 0) return true;
      }
    }
    return false;
  }

  private synchronize(): void {
    const source = this.getSource();
    if (!this.isEnabled()) {
      if (this.wasEnabled || this.cards.size || this.lastInsets) this.clear();
      return;
    }
    const markdownView = getMarkdownView(this.plugin, this.view);
    const path = markdownView?.file?.path ?? "";
    if (!path) {
      this.clear();
      return;
    }
    const contentRect = this.view.contentDOM.getBoundingClientRect();
    if (contentRect.width < MIN_COLUMN) {
      this.setLayerVisible(false);
      source?.classList.remove("wb-stable-flow-ready");
      this.applyInsets([]);
      applyBlockClearances(this.view, [], [], 0);
      this.wasEnabled = true;
      return;
    }
    this.wasEnabled = true;
    this.reconcile(path);
    // Evita placeholders de altura zero em notas com apenas um card.
    const ready = this.blocks.length > 0 &&
      this.cards.size === this.blocks.length && this.hasTextToWrap();
    source?.classList.toggle("wb-stable-flow-ready", ready);
    if (!ready) {
      this.setLayerVisible(false);
      this.applyInsets([]);
      applyBlockClearances(this.view, [], [], 0);
      return;
    }
    this.setLayerVisible(true);

    const layerRect = this.layer.getBoundingClientRect();
    const width = contentRect.width;
    const selectedRanges = this.view.state.selection.ranges;
    const endOnSide: Record<Side, number> = { left: -Infinity, right: -Infinity };
    let previousCardBottom = -Infinity;
    const reservations = new Map<number, { left: number; right: number }>();
    const structuralBlocks = scanStructuralBlocks(this.view.state.doc);
    const structuralByStart = new Map(structuralBlocks.map(block => [block.from, block]));
    const obstacles: FloatObstacle[] = [];
    // Usa a fonte base para não superestimar alturas a partir de títulos.
    const style = this.win.getComputedStyle(this.view.contentDOM);
    const fontSize = Number.parseFloat(style.fontSize) || 16;
    const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.5;
    const glyphWidth = fontSize * 0.51;

    for (const block of this.blocks) {
      const card = this.cards.get(block.id);
      if (!card) continue;
      const { element } = card;
      // Oculta o card se o bloco original estiver expandido.
      const selected = selectedRanges.some(range => range.head >= block.from && range.head <= block.to);
      const sourceVisible = this.isSourceCodeVisible(block);
      element.hidden = selected || sourceVisible;
      if (selected || sourceVisible) continue;
      // O espaço para o texto não aumenta a largura visual da Infobox.
      const totalWidth = Math.min(width - MIN_TEXT, block.width + block.gap);
      const visualWidth = block.kind === "infobox"
        ? Math.min(block.width, totalWidth)
        : totalWidth;
      element.style.width = `${visualWidth}px`;
      if (block.kind === "flutuante") {
        const figure = element.querySelector<HTMLElement>(".wiki-builder-floating-image");
        figure?.style.setProperty("--wb-float-width", `${Math.max(100, totalWidth - block.gap)}px`);
      }
      const measured = element.getBoundingClientRect().height;
      if (measured > 0) card.height = measured;
      if (card.height <= 0) continue;

      const documentY = this.view.documentTop + this.view.lineBlockAt(block.from).top;
      // Mantém a ordem dos cards; os espaçadores reservam a altura no documento.
      const y = Math.max(documentY, endOnSide[block.side], previousCardBottom);
      endOnSide[block.side] = y + card.height + 14;
      previousCardBottom = endOnSide[block.side];
      obstacles.push({ from: block.from, bottom: y - this.view.documentTop + card.height + 14 });
      const x = block.side === "left"
        ? contentRect.left - layerRect.left
        : contentRect.right - layerRect.left - visualWidth;
      element.style.transform = `translate(${Math.round(x)}px, ${Math.round(y - layerRect.top)}px)`;

      // Combina estimativa e geometria do editor para manter o recuo até o fim do card.
      const doc = this.view.state.doc;
      const available = Math.max(MIN_TEXT, width - totalWidth - 12);
      let covered = 0;
      const cardHeight = card.height + 14;
      // Mantém uma margem extra para linhas fora da viewport e variações de fonte.
      const cardBottom = y - this.view.documentTop + cardHeight;
      const extraSafety = Math.max(8, lineHeight * 0.6);
      // Limita a varredura de linhas em notas grandes.
      const maxLines = Math.ceil(cardHeight / Math.max(12, lineHeight)) * 8 + 48;
      let visitedTextLines = 0;
      for (let lineNo = block.closingLine + 1;
        lineNo <= doc.lines && visitedTextLines < maxLines; lineNo++) {
        const line = doc.line(lineNo);
        // Ignora o Markdown dos demais widgets.
        const nextBlock = this.blocks.find(item => item.from === line.from);
        if (nextBlock) {
          lineNo = nextBlock.closingLine;
          continue;
        }
        const structural = structuralByStart.get(line.from);
        if (structural) {
          lineNo = structural.closingLine;
          continue;
        }
        visitedTextLines++;
        // A geometria pode ser estimada fora da viewport; não reduzimos a proteção.
        const lineTop = this.view.lineBlockAt(line.from).top;
        if (covered >= cardHeight &&
          (!Number.isFinite(lineTop) || lineTop >= cardBottom + extraSafety)) break;

        const insets = reservations.get(line.from) ?? { left: 0, right: 0 };
        if (block.side === "left") insets.left = Math.max(insets.left, totalWidth);
        else insets.right = Math.max(insets.right, totalWidth);
        reservations.set(line.from, insets);
        covered += estimateLineHeight(line.text, available, glyphWidth, lineHeight);
      }
    }

    const insets: Inset[] = [];
    for (const [from, reserve] of reservations) {
      let left = reserve.left;
      let right = reserve.right;
      const maxMargin = Math.max(0, width - MIN_TEXT);
      if (left + right > maxMargin && left + right > 0) {
        const ratio = maxMargin / (left + right);
        left = Math.floor(left * ratio);
        right = Math.floor(right * ratio);
      }
      if (left || right) insets.push({ from, left, right });
    }
    insets.sort((a, b) => a.from - b.from);
    this.applyInsets(insets);
    applyBlockClearances(this.view, structuralBlocks, obstacles, lineHeight);
  }

  update(update: ViewUpdate): void {
    if (update.docChanged) this.lastDoc = "";
    if (
      update.docChanged ||
      update.selectionSet ||
      update.viewportChanged ||
      update.geometryChanged
    ) this.schedule();
  }

  destroy(): void {
    this.destroyed = true;
    if (this.scheduled) this.win.cancelAnimationFrame(this.scheduled);
    this.mutation.disconnect();
    this.resize.disconnect();
    this.view.scrollDOM.removeEventListener("scroll", this.onScroll);
    this.win.removeEventListener("resize", this.onScroll);
    this.doc.removeEventListener("load", this.onImageLoad, true);
    this.clear(false);
    this.layer.remove();
  }
}

export function registerStableFloatPreview(plugin: Plugin): void {
  plugin.registerEditorExtension([
    insetField,
    blockClearanceField,
    ViewPlugin.define(view => new StableFloatPreview(view, plugin))
  ]);
  // Remove estados temporários de versões anteriores.
  plugin.app.workspace.containerEl.querySelectorAll(".wb-stable-flow-off")
    .forEach(element => element.classList.remove("wb-stable-flow-off"));
  plugin.register(() => {
    plugin.app.workspace.containerEl.querySelectorAll(".wb-stable-flow-off")
      .forEach(element => element.classList.remove("wb-stable-flow-off"));
  });
}
