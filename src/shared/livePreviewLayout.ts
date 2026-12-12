import {
  EditorSelection,
  Prec
} from "@codemirror/state";

import { EditorView } from "@codemirror/view";
import type { Plugin } from "obsidian";

// Usa o DOM sob o ponteiro para posicionar o cursor, sem estimar alturas.
const FLOAT_WIDGET = ".cm-preview-code-block.cm-embed-block";
const WIKI_CARD = ".wiki-builder-infobox, .wiki-builder-floating-image";
const NON_TEXT = "[contenteditable=false], .cm-embed-block, .cm-preview-code-block, a, button, input, textarea, select";

function hasVisibleFloat(view: EditorView): boolean {
  if (!view.dom.closest(".markdown-source-view.is-live-preview")) return false;
  const win = view.contentDOM.ownerDocument.defaultView;
  if (!win) return false;
  return Array.from(view.contentDOM.querySelectorAll(FLOAT_WIDGET)).some(widget => {
    if (!widget.querySelector(WIKI_CARD)) return false;
    const side = win.getComputedStyle(widget).cssFloat;
    return side === "left" || side === "right";
  });
}

function textLine(view: EditorView, node: Node | null): Element | null {
  const el = node?.nodeType === 1 ? node as Element : node?.parentElement;
  if (!el || !view.contentDOM.contains(el)) return null;
  const line = el.closest(".cm-line");
  // Ignora componentes interativos e widgets.
  if (!line || line.parentElement !== view.contentDOM || el.closest(NON_TEXT)) return null;
  return line;
}

function positionUnderMouse(view: EditorView, event: MouseEvent): number | null {
  const doc = view.contentDOM.ownerDocument;
  const hit = textLine(view, doc.elementFromPoint(event.clientX, event.clientY));
  if (!hit) return null;
  const range = doc.caretRangeFromPoint?.(event.clientX, event.clientY);
  const caret = range ? { node: range.startContainer, offset: range.startOffset } : null;
  // Valida se a posição encontrada pertence à linha apontada.
  if (!caret || textLine(view, caret.node) !== hit) return null;
  try {
    const pos = view.posAtDOM(caret.node, caret.offset);
    return Number.isInteger(pos) && pos >= 0 && pos <= view.state.doc.length ? pos : null;
  } catch {
    return null;
  }
}

function clickRange(view: EditorView, pos: number, clicks: number): { from: number; to: number } {
  if (clicks === 2) {
    const word = view.state.wordAt(pos);
    if (word) return { from: word.from, to: word.to };
  } else if (clicks >= 3) {
    const line = view.state.doc.lineAt(pos);
    return { from: line.from, to: Math.min(line.to + 1, view.state.doc.length) };
  }
  return { from: pos, to: pos };
}

// Mantém seleção e arraste sob controle do CodeMirror.
export function registerLivePreviewLayout(plugin: Plugin): void {
  plugin.registerEditorExtension(Prec.highest(EditorView.mouseSelectionStyle.of((view, event) => {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !hasVisibleFloat(view)
    ) return null;
    if (!textLine(view, event.target as Node | null)) return null;
    const start = positionUnderMouse(view, event);
    if (start === null) return null;

    let anchor = start;
    let last = start;
    let original = view.state.selection;
    const clicks = event.detail || 1;

    return {
      update(update) {
        if (update.docChanged) {
          anchor = update.changes.mapPos(anchor);
          last = update.changes.mapPos(last);
          original = original.map(update.changes);
        }
      },
      get(current, extend, multiple) {
        // Mantém a última posição válida quando o arraste cruza um widget.
        const hit = positionUnderMouse(view, current);
        if (hit !== null) last = hit;
        const end = clickRange(view, last, clicks);
        if (extend) return original.replaceRange(original.main.extend(end.from, end.to));

        const first = clickRange(view, anchor, clicks);
        const range = last < anchor
          ? EditorSelection.range(Math.max(first.to, end.to), Math.min(first.from, end.from))
          : EditorSelection.range(Math.min(first.from, end.from), Math.max(first.to, end.to));
        return multiple ? original.addRange(range) : EditorSelection.create([range]);
      }
    };
  })));
}
