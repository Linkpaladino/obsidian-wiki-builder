import {
  RangeSetBuilder,
  StateEffect,
  StateField,
  type Text
} from "@codemirror/state";

import {
  BlockType,
  Decoration,
  EditorView,
  WidgetType,
  type DecorationSet
} from "@codemirror/view";

export type StructuralBlock = {
  from: number;
  closingLine: number;
};

export type FloatObstacle = {
  from: number;
  bottom: number;
};

type Clearance = {
  from: number;
  height: number;
  after?: boolean;
};

const MAX_CLEARANCE = 1600;

class BlockClearanceWidget extends WidgetType {
  constructor(readonly height: number) {
    super();
  }

  eq(other: WidgetType): boolean {
    return other instanceof BlockClearanceWidget && this.height === other.height;
  }

  get estimatedHeight(): number {
    return this.height;
  }

  toDOM(view: EditorView): HTMLElement {
    const element = view.dom.ownerDocument.createElement("div");
    element.className = "wb-stable-block-clearance";
    element.style.height = `${this.height}px`;
    element.setAttribute("aria-hidden", "true");
    return element;
  }

  ignoreEvent(): boolean {
    return true;
  }
}

const setBlockClearances = StateEffect.define<readonly Clearance[]>();

function decorateClearances(items: readonly Clearance[]): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  for (const item of items) {
    builder.add(item.from, item.from, Decoration.widget({
      widget: new BlockClearanceWidget(item.height),
      block: true,
      side: item.after ? 1 : -1
    }));
  }
  return builder.finish();
}

export const blockClearanceField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    let next = transaction.docChanged ? value.map(transaction.changes) : value;
    for (const effect of transaction.effects) {
      if (effect.is(setBlockClearances)) next = decorateClearances(effect.value);
    }
    return next;
  },
  provide: field => EditorView.decorations.from(field)
});

// Afasta blocos estruturais sem alterar o Markdown salvo na nota.
export function scanStructuralBlocks(doc: Text): StructuralBlock[] {
  const result: StructuralBlock[] = [];
  for (let lineNo = 1; lineNo <= doc.lines; lineNo++) {
    const line = doc.line(lineNo);
    if (!/^ {0,3}```\s*(galeria|personagens|infobox|flutuante)\s*$/i.test(line.text)) continue;
    let closingLine = lineNo + 1;
    while (closingLine <= doc.lines && !/^ {0,3}```\s*$/.test(doc.line(closingLine).text)) closingLine++;
    if (closingLine > doc.lines) continue;
    result.push({ from: line.from, closingLine });
    lineNo = closingLine;
  }
  return result;
}

// A linha ANTERIOR à galeria não se move quando o espaçador muda de altura.
// Isso evita calcular o próximo afastamento a partir do próprio resultado.
export function calculateClearanceHeight(
  precedingBottom: number,
  blockFrom: number,
  obstacles: readonly FloatObstacle[],
  lineHeight: number
): number {
  let bottom = -Infinity;
  for (const obstacle of obstacles) {
    if (obstacle.from < blockFrom) bottom = Math.max(bottom, obstacle.bottom);
  }
  if (!Number.isFinite(bottom)) return 0;
  const required = bottom + lineHeight - precedingBottom;
  if (!Number.isFinite(required) || required <= 0) return 0;
  // Arredonda para evitar atualizações repetidas por pequenas variações subpixel.
  return Math.min(MAX_CLEARANCE, Math.ceil(required / 4) * 4);
}

export function applyBlockClearances(
  view: EditorView,
  blocks: readonly StructuralBlock[],
  obstacles: readonly FloatObstacle[],
  lineHeight: number
): void {
  const previous = new Map<number, number>();
  let previousTail = 0;
  view.state.field(blockClearanceField).between(0, view.state.doc.length, (from, _to, decoration) => {
    const spec = decoration.spec as { widget?: unknown; side?: unknown };
    const widget = spec.widget;
    if (!(widget instanceof BlockClearanceWidget)) return;
    if (spec.side === 1) previousTail = widget.height;
    else previous.set(from, widget.height);
  });

  const desired: Clearance[] = [];
  const doc = view.state.doc;
  for (const block of blocks) {
    // Não insere espaço em galerias fora da área medida: evita deslocar a viewport.
    if (block.from < view.viewport.from || block.from > view.viewport.to) {
      const old = previous.get(block.from);
      if (old) desired.push({ from: block.from, height: old });
      continue;
    }
    if (block.from === 0) continue;
    const precedingLine = doc.lineAt(block.from - 1);
    const precedingBottom = view.lineBlockAt(precedingLine.from).bottom;
    const height = calculateClearanceHeight(precedingBottom, block.from, obstacles, lineHeight);
    if (height) desired.push({ from: block.from, height });
  }

  // Reserva o espaço do último card para que ele permaneça acessível ao rolar.
  // A medida vem da última linha, antes do próprio espaçador, sem retroalimentação.
  let tailHeight = 0;
  const lastObstacle = obstacles[obstacles.length - 1];
  if (lastObstacle && doc.length > 0) {
    const lastLine = doc.line(doc.lines);
    // Se a última linha estiver vazia, mede a anterior para não incluir o próprio widget.
    const anchorLine = lastLine.from === doc.length && doc.lines > 1
      ? doc.line(doc.lines - 1)
      : lastLine;
    const lineBlock = view.lineBlockAt(anchorLine.from);
    const parts = typeof lineBlock.type === "number" ? [lineBlock] : lineBlock.type;
    // O bloco da linha pode incluir o próprio espaçador final.
    const tail = parts.find(part =>
      part.from === doc.length &&
      part.type === BlockType.WidgetAfter &&
      part.widget instanceof BlockClearanceWidget
    );
    const contentBottom = tail?.top ?? lineBlock.bottom;
    tailHeight = calculateClearanceHeight(contentBottom, doc.length, obstacles, lineHeight);
    if (tailHeight) desired.push({ from: doc.length, height: tailHeight, after: true });
  }

  if (tailHeight === previousTail &&
    desired.length - (tailHeight ? 1 : 0) === previous.size &&
    desired.every(item => item.after || previous.get(item.from) === item.height)) return;
  view.dispatch({ effects: setBlockClearances.of(desired) });
}
