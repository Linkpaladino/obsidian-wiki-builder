import {
  App,
  Modal,
  Notice,
  Setting
} from "obsidian";

import { t } from "../../../i18n";
import { addDeleteBlockButton } from "../../../shared/blockDeletion";
import { validCharacterGalleryTheme } from "../characterGalleryTheme";

import type {
  CharacterGalleryDocument,
  CharacterGroup
} from "../characterGalleryTypes";

import { renderCharacterGalleryTheme } from "./CharacterGalleryThemeEditor";

import { renderCharacterGalleryGroups } from "./CharacterGalleryGroupsEditor";

import type { CharacterGalleryEditorOperations } from "./CharacterGalleryCardEditor";

import { CharacterGalleryReorder } from "./CharacterGalleryReorder";

type SaveHandler = (document: CharacterGalleryDocument) => Promise<boolean>;

export class CharacterGalleryDocumentModal extends Modal {
  private document: CharacterGalleryDocument;
  private readonly expanded = new WeakMap<CharacterGroup, boolean>();
  private saving = false;
  private readonly imageCleanups: Array<() => void> = [];
  private readonly reorder = new CharacterGalleryReorder(this.modalEl);

  constructor(
    app: App,
    private readonly onSave: SaveHandler,
    initial?: CharacterGalleryDocument,
    private readonly onDelete?: () => Promise<boolean>
  ) {
    super(app);
    this.document = initial
      ? {
        grupos: initial.grupos.map(group => ({
          nome: group.nome,
          link: group.link ?? "",
          personagens: group.personagens.map(person => ({
            ...person
          }))
        })),
        temaIndividual: initial.temaIndividual
          ? validCharacterGalleryTheme(initial.temaIndividual)
          : undefined
      }
      : { grupos: [{ nome: "", personagens: [] }] };
  }

  onOpen(): void {
    this.render();
  }

  onClose(): void {
    this.clearImageObservers();
    this.contentEl.empty();
  }

  private clearImageObservers(): void {
    for (const dispose of this.imageCleanups)
      dispose();
    this.imageCleanups.length = 0;
  }

  // Evita reconstruir o modal durante a digitação.
  private refresh(): void {
    const contentScroll = this.contentEl.scrollTop;
    const modalScroll = this.modalEl.scrollTop;
    this.render();

    const restore = () => {
      this.contentEl.scrollTop = contentScroll;
      this.modalEl.scrollTop = modalScroll;
    };
    restore();
    window.requestAnimationFrame(() => {
      restore();
      window.requestAnimationFrame(restore);
    });
  }

  private swap<T>(items: T[], a: number, b: number): void {
    const first = items[a], second = items[b];
    if (first === undefined || second === undefined)
      return;
    items[a] = second;
    items[b] = first;
    this.refresh();
  }

  private move<T>(items: T[], from: number, to: number): void {
    if (from < 0 || from >= items.length || to < 0 || to >= items.length)
      return;
    const [entry] = items.splice(from, 1);
    if (entry === undefined)
      return;
    items.splice(to, 0, entry);
    this.refresh();
  }

  private render(): void {
    this.clearImageObservers();
    const root = this.contentEl;
    root.empty();
    root.addClass("wiki-builder-characters-editor-modal");
    this.setTitle(t("characters.modal.title"));
    root.createEl("p", {
      cls: "wiki-builder-characters-editor-hint",
      text: t("characters.modal.hint")
    });

    const operations: CharacterGalleryEditorOperations = {
      refresh: () => this.refresh(),
      swap: <T>(items: T[], a: number, b: number) => this.swap(items, a, b),
      move: <T>(items: T[], from: number, to: number) => this.move(items, from, to),
      reorder: this.reorder,
      imageCleanups: this.imageCleanups
    };

    renderCharacterGalleryTheme(root, this.document, () => this.refresh());
    renderCharacterGalleryGroups(root, this.app, this.document, this.expanded, operations);
    const footer = root.createDiv({ cls: "wiki-builder-characters-editor-footer" });
    const footerSetting = new Setting(footer);
    addDeleteBlockButton(footerSetting, this.app, t("characters.block.name"), this.onDelete, () => this.close());
    footerSetting
      .addButton(button => button.setButtonText(t("characters.modal.cancel")).onClick(() => this.close()))
      .addButton(button => button
        .setCta()
        .setButtonText(this.saving ? t("characters.modal.saving") : t("characters.modal.save"))
        .setDisabled(this.saving)
        .onClick(async () => {
          if (this.saving)
            return;
          if (!this.document.grupos.length) {
            new Notice(t("characters.validation.minGroup"));
            return;
          }
          if (this.document.grupos.some(group => !group.nome.trim())) {
            new Notice(t("characters.validation.groupNames"));
            return;
          }
          if (this.document.grupos.some(group => group.personagens.some(person => !person.nome.trim() || !person.caminho.trim()))) {
            new Notice(t("characters.validation.completeCards"));
            return;
          }
          this.saving = true;
          try {
            const saved = await this.onSave(this.document);
            if (saved)
              this.close();
          } catch (error) {
            console.error("Wiki Builder: falha ao salvar Galeria de Personagens", error);
            new Notice(t("characters.notice.saveError"));
          } finally {
            this.saving = false;
          }
        }));
  }
}
