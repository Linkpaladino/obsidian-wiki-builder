import { t } from "../../../i18n";
import { addDeleteBlockButton } from "../../../shared/blockDeletion";

import {
  App,
  Modal,
  Notice,
  Setting
} from "obsidian";

import { validFloatingImageTheme } from "../floatingImageTheme";

import {
  novaImagemFlutuante,
  type FloatingImageDocument
} from "../floatingImageTypes";

import { renderFloatingImageThemeEditor } from "./FloatingImageThemeEditor";
import { renderFloatingImageSettingsEditor } from "./FloatingImageSettingsEditor";
import { renderFloatingImageTextEditor } from "./FloatingImageTextEditor";

type OnSave = (doc: FloatingImageDocument) => Promise<boolean>;

export class FloatingImageDocumentModal extends Modal {
  private readonly imagemFlutuante: FloatingImageDocument;
  private saving = false;

  constructor(
    app: App,
    private readonly onSave: OnSave,
    initial?: FloatingImageDocument,
    private readonly onDelete?: () => Promise<boolean>
  ) {
    super(app);
    this.imagemFlutuante = initial ? {
      ...initial,
      temaIndividual: initial.temaIndividual ? validFloatingImageTheme(initial.temaIndividual) : undefined
    } : novaImagemFlutuante();
  }

  onOpen(): void {
    this.render();
  }

  onClose(): void {
    this.contentEl.empty();
  }

  private refresh(): void {
    const scroll = this.contentEl.scrollTop;
    this.render();
    this.contentEl.scrollTop = scroll;
    window.requestAnimationFrame(() => {
      this.contentEl.scrollTop = scroll;
    });
  }

  private render(): void {
    const root = this.contentEl;
    root.empty();
    root.addClass("wiki-builder-float-editor-modal");
    this.setTitle(t("floating.modal.title"));
    root.createEl("p", {
      cls: "wiki-builder-float-editor-hint",
      text: t("floating.modal.hint")
    });

    const refresh = () => this.refresh();
    renderFloatingImageThemeEditor(root, this.imagemFlutuante, refresh);
    renderFloatingImageSettingsEditor(root, this.app, this.imagemFlutuante, refresh);
    renderFloatingImageTextEditor(root, this.app, this.imagemFlutuante, refresh);

    const footer = root.createDiv({ cls: "wiki-builder-float-editor-footer" });
    const setting = new Setting(footer);
    addDeleteBlockButton(setting, this.app, "Imagem Flutuante", this.onDelete, () => this.close());
    setting.addButton(button => button.setButtonText(t("floating.modal.cancel")).onClick(() => this.close()));
    setting.addButton(button => button.setCta().setButtonText(this.saving ? t("floating.modal.saving") : t("floating.modal.save"))
      .setDisabled(this.saving)
      .onClick(async () => {
        if (this.saving) return;

        if (!this.imagemFlutuante.imagem.trim()) {
          new Notice(t("floating.validation.chooseImage"));
          return;
        }

        this.saving = true;
        try {
          const ok = await this.onSave(this.imagemFlutuante);
          if (ok) this.close();
        } catch (error) {
          console.error("Wiki Builder: erro ao salvar Imagem Flutuante", error);
          new Notice(t("floating.notice.saveError"));
        } finally {
          this.saving = false;
        }
      }));
  }
}
