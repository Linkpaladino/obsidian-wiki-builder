import {
  MarkdownView,
  Platform,
  Plugin
} from "obsidian";

// Desloca o cursor para depois do bloco ao abrir notas no Live Preview.
export function registerLivePreviewCursor(plugin: Plugin): void {
  let timerAbertura: number | undefined;

  const ajustarCursorNaAbertura = (): void => {
    if (timerAbertura !== undefined) window.clearTimeout(timerAbertura);

    timerAbertura = window.setTimeout(() => {
      timerAbertura = undefined;

      const view = plugin.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || view.getMode() !== "source") return;

      const state = view.getState() as { source?: boolean };
      if (state.source === true) return;

      const editor = view.editor;
      const cursor = editor.getCursor();
      let inicio = -1;
      let fim = -1;
      let dentro = false;

      for (let linha = 0; linha < editor.lineCount(); linha++) {
        const texto = editor.getLine(linha);

        if (!dentro && /^ {0,3}```\s*(?:infobox|galeria|personagens|flutuante)\s*$/i.test(texto)) {
          inicio = linha;
          dentro = true;
        } else if (dentro && /^ {0,3}```\s*$/.test(texto)) {
          fim = linha;
          if (cursor.line >= inicio && cursor.line <= fim) break;
          dentro = false;
          inicio = -1;
          fim = -1;
        }
      }

      if (inicio < 0 || fim < 0 || cursor.line < inicio || cursor.line > fim) return;

      // Garante uma linha editável após um bloco no fim da nota.
      if (fim + 1 >= editor.lineCount()) {
        const ultimaColuna = editor.getLine(fim).length;
        editor.replaceRange("\n", { line: fim, ch: ultimaColuna });
      }

      // Preserva a rolagem mobile ao mover o cursor para fora do bloco.
      const scroll = Platform.isMobile ? editor.getScrollInfo() : null;
      const path = view.file?.path;
      editor.setCursor({ line: fim + 1, ch: 0 });

      if (!scroll) return;
      editor.scrollTo(scroll.left, scroll.top);
      view.containerEl.ownerDocument.defaultView?.requestAnimationFrame(() => {
        if (plugin.app.workspace.getActiveViewOfType(MarkdownView) !== view ||
          view.file?.path !== path) return;
        editor.scrollTo(scroll.left, scroll.top);
      });
    }, 100);
  };

  plugin.registerEvent(plugin.app.workspace.on("file-open", ajustarCursorNaAbertura));
  plugin.register(() => {
    if (timerAbertura !== undefined) window.clearTimeout(timerAbertura);
  });
}
