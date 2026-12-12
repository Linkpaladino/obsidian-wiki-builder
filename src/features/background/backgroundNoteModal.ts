import {
  App,
  Modal,
  Notice,
  Setting,
  TFile
} from "obsidian";

import { t } from "../../i18n";
import { renderBackgroundControls } from "./backgroundControls";
import type { BackgroundManager } from "./backgroundManager";
import type { BackgroundMode, NoteBackground } from "./backgroundTypes";

export class BackgroundNoteModal extends Modal {
  private readonly draft: NoteBackground;
  private saving = false;

  constructor(app: App, private readonly manager: BackgroundManager, private readonly file: TFile) {
    super(app);
    this.draft = manager.getNote(file.path);
  }

  onOpen(): void {
    this.render();
  }

  onClose(): void {
    this.contentEl.empty();
  }

  private render(): void {
    const root = this.contentEl;
    root.empty();
    root.addClass("wb-background-note-modal");
    this.setTitle(t("background.note.title"));
    root.createEl("p", { text: this.file.path });

    new Setting(root)
      .setName(t("background.note.mode"))
      .addDropdown(dropdown => dropdown
        .addOption("global", t("background.note.global"))
        .addOption("custom", t("background.note.custom"))
        .addOption("off", t("background.note.off"))
        .setValue(this.draft.mode)
        .onChange(value => {
          this.draft.mode = value as BackgroundMode;
          this.render();
        }));

    if (this.draft.mode === "custom") {
      renderBackgroundControls(root, this.app, this.draft.options, options => {
        this.draft.options = options;
      });
    } else {
      root.createEl("p", {
        text: this.draft.mode === "off"
          ? t("background.note.offDescription")
          : t("background.note.globalDescription")
      });
    }

    const footer = new Setting(root);
    footer.addButton(button => button
      .setButtonText(t("background.cancel"))
      .onClick(() => this.close()));
    footer.addButton(button => button
      .setCta()
      .setButtonText(t("background.save"))
      .onClick(async () => {
        if (this.saving) return;
        if (this.draft.mode === "custom" && !this.draft.options.image) {
          new Notice(t("background.image.required"));
          return;
        }
        if (this.app.vault.getAbstractFileByPath(this.file.path) !== this.file) {
          new Notice(t("background.note.missing"));
          return;
        }
        this.saving = true;
        try {
          await this.manager.setNote(this.file.path, this.draft);
          this.close();
        } catch (error) {
          console.error("Wiki Builder: failed to save note background", error);
          new Notice(t("background.save.error"));
        } finally {
          this.saving = false;
        }
      }));
  }
}
