import {
  App,
  Modal,
  Notice,
  Setting,
  TFile
} from "obsidian";

import { t } from "../../../i18n";
import { addDeleteBlockButton } from "../../../shared/blockDeletion";

import type {
  GalleryCategory,
  GalleryDocument
} from "../galleryTypes";

import { validGalleryTheme } from "../galleryTheme";
import { GalleryThumbnailCache } from "./galleryThumbnailCache";
import { GalleryReorder } from "./GalleryReorder";
import { renderGalleryThemeEditor } from "./GalleryThemeEditor";
import { renderGalleryCategories } from "./GalleryCategoriesEditor";

export type GallerySaveHandler = (documento: GalleryDocument) => Promise<boolean>;

export class GalleryDocumentModal extends Modal {
  private documento: GalleryDocument;
  private saving = false;
  private readonly expanded = new WeakMap<GalleryCategory, boolean>();
  private readonly reorder = new GalleryReorder(this.modalEl);
  private readonly thumbnails = new GalleryThumbnailCache(this.app);
  private thumbnailObserver?: IntersectionObserver;
  private readonly thumbnailTargets = new Map<HTMLElement, TFile>();

  constructor(
    app: App,
    private readonly onSave: GallerySaveHandler,
    documento?: GalleryDocument,
    private readonly onDelete?: () => Promise<boolean>
  ) {
    super(app);
    this.documento = documento
      ? {
          categorias: documento.categorias.map(c => ({ nome: c.nome, imagens: c.imagens.map(i => ({ ...i })) })),
          temaIndividual: documento.temaIndividual ? validGalleryTheme(documento.temaIndividual) : undefined
        }
      : { categorias: [{ nome: "", imagens: [] }] };
  }

  onOpen(): void {
    this.render();
  }
  onClose(): void {
    this.thumbnailObserver?.disconnect();
    this.thumbnailTargets.clear();
    this.contentEl.empty();
    this.thumbnails.dispose();
  }

  private observeThumbnail(preview: HTMLElement, file: TFile): void {
    if (!this.thumbnailObserver) {
      void this.showThumbnail(preview, file);
      return;
    }
    this.thumbnailTargets.set(preview, file);
    this.thumbnailObserver.observe(preview);
  }

  private async showThumbnail(preview: HTMLElement, file: TFile): Promise<void> {
    const src = await this.thumbnails.get(file);
    if (!src || !preview.isConnected) return;
    preview.empty();
    preview.createEl("img", {
      attr: {
        src,
        alt: file.name,
        loading: "lazy",
        decoding: "async"
      }
    });
  }

  private resetThumbnailObserver(): void {
    this.thumbnailObserver?.disconnect();
    this.thumbnailTargets.clear();
    if (typeof IntersectionObserver !== "function") {
      this.thumbnailObserver = undefined;
      return;
    }
    this.thumbnailObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const preview = entry.target as HTMLElement;
        const file = this.thumbnailTargets.get(preview);
        this.thumbnailTargets.delete(preview);
        this.thumbnailObserver?.unobserve(preview);
        if (file) void this.showThumbnail(preview, file);
      });
    }, { rootMargin: "250px 0px" });
  }

  private refresh(): void {
    const scrolls = [this.modalEl, ...Array.from(this.modalEl.querySelectorAll<HTMLElement>("*"))]
      .filter(el => el.scrollHeight > el.clientHeight || el.scrollTop !== 0)
      .map(el => ({ el, top: el.scrollTop, left: el.scrollLeft }));
    this.render();
    const restore = () => scrolls.forEach(({ el, top, left }) => {
      if (el.isConnected) {
        el.scrollTop = top;
        el.scrollLeft = left;
      }
    });

    restore();
    window.requestAnimationFrame(() => {
      restore();
      window.requestAnimationFrame(restore);
    });
  }

  private swap<T>(items: T[], a: number, b: number): void {
    const first = items[a], second = items[b];
    if (first === undefined || second === undefined) return;
    items[a] = second;
    items[b] = first;
    this.refresh();
  }

  private move<T>(items: T[], source: number, target: number): void {
    if (source < 0 || source >= items.length || target < 0 || target >= items.length) return;
    const [item] = items.splice(source, 1);
    if (item === undefined) return;
    items.splice(target, 0, item);
    this.refresh();
  }

  private render(): void {
    const el = this.contentEl;
    this.resetThumbnailObserver();
    el.empty();
    el.addClass("wiki-builder-gallery-editor-modal");
    this.setTitle(t("gallery.modal.title"));
    el.createEl("p", {
      cls: "wiki-builder-gallery-editor-hint",
      text: t("gallery.modal.hint")
    });

    renderGalleryThemeEditor(el, this.documento, () => this.refresh());
    renderGalleryCategories(el, this.documento, this.expanded, {
      app: this.app,
      reorder: this.reorder,
      refresh: () => this.refresh(),
      swap: (items, a, b) => this.swap(items, a, b),
      move: (items, source, target) => this.move(items, source, target),
      observeThumbnail: (preview, file) => this.observeThumbnail(preview, file),
      resolveImage: path => this.resolveImage(path)
    });

    const footer = el.createDiv({ cls: "wiki-builder-gallery-editor-footer" });
    const footerSetting = new Setting(footer);
    addDeleteBlockButton(footerSetting, this.app, "Galeria de Arte", this.onDelete, () => this.close());
    footerSetting
      .addButton(button => button.setButtonText(t("gallery.modal.cancel")).onClick(() => this.close()))
      .addButton(button => button
        .setCta()
        .setButtonText(this.saving ? t("gallery.modal.saving") : t("gallery.modal.save"))
        .setDisabled(this.saving)
        .onClick(async () => {
          if (this.saving) return;
          if (!this.documento.categorias.length) {
            new Notice(t("gallery.validation.missingCategory"));
            return;
          }
          if (this.documento.categorias.some(c => !c.nome.trim())) {
            new Notice(t("gallery.validation.missingNames"));
            return;
          }
          if (this.documento.categorias.some(c => c.imagens.some(i => !i.caminho.trim()))) {
            new Notice(t("gallery.validation.missingFiles"));
            return;
          }
          this.saving = true;
          try {
            const ok = await this.onSave(this.documento);
            if (ok) this.close();
          } catch (error) {
            console.error("Wiki Builder: erro ao salvar galeria", error);
            new Notice(t("gallery.notice.saveError"));
          } finally {
            this.saving = false;
          }
        }));
  }

  private resolveImage(path: string): TFile | null {
    const cleaned = path.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
    const file = this.app.vault.getAbstractFileByPath(cleaned);
    return file instanceof TFile ? file : null;
  }
}
