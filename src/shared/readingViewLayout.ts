import {
  MarkdownView,
  Notice,
  type Plugin
} from "obsidian";

/**
 * Mantém os blocos flutuantes renderizados no Modo de Leitura.
 * Baseado na técnica do projeto Reading View Full Range (licença MIT):
 * https://github.com/Trosses/reading-view-full-range
 * Usa APIs internas do Obsidian, sujeitas a mudanças.
 */

type ReadingRenderer = {
  renderExtra: number;
  renderExtraMinPx: number;
  previewEl: HTMLElement;
  updateVirtualDisplay(): void;
  queueRender(): void;
};

type RendererSnapshot = {
  renderer: ReadingRenderer;
  originalValue: number;
  hadOwnProperty: boolean;
};

type MarkdownViewInternal = MarkdownView & {
  previewMode?: { renderer?: unknown };
};

function isReadingRenderer(value: unknown): value is ReadingRenderer {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<ReadingRenderer>;
  return (
    typeof item.renderExtra === "number" &&
    typeof item.renderExtraMinPx === "number" &&
    !Number.isNaN(item.renderExtraMinPx) &&
    typeof item.updateVirtualDisplay === "function" &&
    typeof item.queueRender === "function" &&
    typeof item.previewEl === "object" && item.previewEl !== null
  );
}

class ReadingViewLayoutController {
  private observedView: MarkdownView | null = null;
  private viewObserver: MutationObserver | null = null;
  private snapshot: RendererSnapshot | null = null;
  private unsupportedRenderers = new WeakSet<object>();
  private warned = false;
  private disposed = false;

  constructor(private readonly plugin: Plugin) { }

  sync(): void {
    if (this.disposed) return;

    const activeView = this.plugin.app.workspace.getActiveViewOfType(MarkdownView);

    if (this.observedView !== activeView) {
      this.viewObserver?.disconnect();
      this.viewObserver = null;
      this.observedView = activeView;

      if (activeView) {
        const WindowMutationObserver =
          activeView.containerEl.ownerDocument.defaultView?.MutationObserver;
        if (WindowMutationObserver) {
          this.viewObserver = new WindowMutationObserver(() => this.sync());
          this.viewObserver.observe(activeView.containerEl, {
            attributes: true,
            attributeFilter: ["data-mode"],
          });
        }
      }
    }

    const isReading = Boolean(activeView?.file && activeView.getMode() === "preview");
    const rendererCandidate = isReading && activeView
      ? (activeView as MarkdownViewInternal).previewMode?.renderer
      : null;

    if (rendererCandidate && rendererCandidate === this.snapshot?.renderer) return;

    // Restaura o renderizador anterior antes de trocar de nota ou modo.
    this.restore();
    if (this.snapshot || !isReading || rendererCandidate == null) return;

    if (!isReadingRenderer(rendererCandidate)) {
      this.warnIncompatible();
      return;
    }
    if (this.unsupportedRenderers.has(rendererCandidate)) return;

    // Respeita um ajuste já aplicado por outro plugin.
    if (rendererCandidate.renderExtraMinPx === Infinity) return;

    this.snapshot = {
      renderer: rendererCandidate,
      originalValue: rendererCandidate.renderExtraMinPx,
      hadOwnProperty: Object.prototype.hasOwnProperty.call(
        rendererCandidate,
        "renderExtraMinPx"
      ),
    };

    try {
      // Amplia o alcance sem substituir a rolagem nativa.
      rendererCandidate.renderExtraMinPx = Infinity;
      if (rendererCandidate.renderExtraMinPx !== Infinity) {
        throw new Error("renderExtraMinPx could not be modified");
      }
      rendererCandidate.updateVirtualDisplay();
      rendererCandidate.queueRender();
    } catch (error) {
      console.warn("Wiki Builder: falha ao estabilizar Modo de Leitura", error);
      this.unsupportedRenderers.add(rendererCandidate);
      this.restore();
      this.warnIncompatible();
    }
  }

  private restore(): void {
    const saved = this.snapshot;
    if (!saved) return;
    const { renderer } = saved;

    try {
      // Não sobrescreve alterações posteriores de outros plugins.
      if (renderer.renderExtraMinPx === Infinity) {
        if (saved.hadOwnProperty) {
          renderer.renderExtraMinPx = saved.originalValue;
          if (!Object.is(renderer.renderExtraMinPx, saved.originalValue)) {
            throw new Error("renderExtraMinPx could not be restored");
          }
        } else {
          delete (renderer as Partial<ReadingRenderer>).renderExtraMinPx;
          if (Object.prototype.hasOwnProperty.call(renderer, "renderExtraMinPx")) {
            throw new Error("renderExtraMinPx override could not be removed");
          }
        }
      }
    } catch (error) {
      console.warn("Wiki Builder: falha ao restaurar Modo de Leitura", error);
      this.warnIncompatible();
      return;
    }

    this.snapshot = null;
    try {
      if (renderer.previewEl?.isConnected) renderer.updateVirtualDisplay();
    } catch (error) {
      console.warn("Wiki Builder: falha ao atualizar Modo de Leitura", error);
    }
  }

  private warnIncompatible(): void {
    if (this.warned || this.disposed) return;
    this.warned = true;
    new Notice(
      "Wiki Builder: nao foi possivel estabilizar o modo de leitura nesta versao do Obsidian."
    );
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.viewObserver?.disconnect();
    this.viewObserver = null;
    this.observedView = null;
    this.restore();
  }
}

// Ativa a renderização completa no painel Markdown em leitura.
export function registerReadingViewLayout(plugin: Plugin): void {
  const controller = new ReadingViewLayoutController(plugin);
  const sync = () => controller.sync();

  plugin.registerEvent(plugin.app.workspace.on("active-leaf-change", sync));
  plugin.registerEvent(plugin.app.workspace.on("layout-change", sync));
  plugin.registerEvent(plugin.app.workspace.on("file-open", sync));
  plugin.app.workspace.onLayoutReady(sync);
  plugin.register(() => controller.dispose());
}
