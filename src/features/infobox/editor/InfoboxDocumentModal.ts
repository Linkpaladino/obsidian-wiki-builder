import { addDeleteBlockButton } from "../../../shared/blockDeletion";

import {
  App,
  Modal,
  Notice,
  Setting
} from "obsidian";

import {
  criarInfoboxVazia,
  type InfoboxDocument,
  type InfoboxSection
} from "../types";

import { validTheme } from "../theme";
import { renderInfoboxThemeEditor } from "./InfoboxThemeEditor";
import { renderInfoboxBasicsEditor } from "./InfoboxBasicsEditor";

import {
  renderInfoboxSectionsList,
  type InfoboxSectionDragState
} from "./InfoboxSectionsList";

import { t } from "../../../i18n";

export type InfoboxDocumentSaveHandler = (documento: InfoboxDocument) => Promise<boolean>;
export class InfoboxDocumentModal extends Modal {
  private documento: InfoboxDocument;
  private readonly onSave: InfoboxDocumentSaveHandler;
  private readonly onDelete?: () => Promise<boolean>;
  private readonly expandedSections = new WeakMap<InfoboxSection, boolean>();
  private readonly sectionDragState: InfoboxSectionDragState = {
    draggingSection: false,
    draggingSectionIndex: -1
  };
  private saving = false;

  constructor(
    app: App,
    onSave: InfoboxDocumentSaveHandler,
    documento?: InfoboxDocument,
    onDelete?: () => Promise<boolean>
  ) {
    super(app);
    this.onSave = onSave;
    this.onDelete = onDelete;
    this.documento = documento
      ? {
        nome: documento.nome,
        temaIndividual: documento.temaIndividual ? validTheme(documento.temaIndividual) : undefined,
        imagem: documento.imagem,
        imagens: [
          ...(documento.imagem && !(documento.imagens ?? []).some(item => item.caminho === documento.imagem)
            ? [{ titulo: "", caminho: documento.imagem }] : []),
          ...(documento.imagens?.map(item => ({ ...item })) ?? [])
        ],
        posicao: documento.posicao === "esquerda" ? "esquerda" : "direita",
        secoes: documento.secoes.map(secao => ({
          title: secao.title,
          fields: secao.fields.map(campo => ({
            ...campo,
            values: campo.values ? [...campo.values] : undefined
          }))
        }))
      }
      : criarInfoboxVazia();
  }
  onOpen(): void {
    this.render();
  }

  onClose(): void {
    this.contentEl.empty();
  }

  private render(): void {
    const { contentEl } = this;
    // Mantém o scroll ao reconstruir os campos do modal.
    const scrollPositions = [this.modalEl, ...Array.from(this.modalEl.querySelectorAll<HTMLElement>("*"))]
      .filter(element => element.scrollHeight > element.clientHeight || element.scrollTop !== 0)
      .map(element => ({ element, top: element.scrollTop, left: element.scrollLeft }));
    contentEl.empty();
    contentEl.addClass("wiki-builder-document-modal");
    this.setTitle(t("infobox.modal.title"));

    const intro = contentEl.createDiv({ cls: "wiki-builder-editor-intro" });
    intro.setText(t("infobox.modal.intro"));

    renderInfoboxThemeEditor(contentEl, this.documento, () => this.render());
    renderInfoboxBasicsEditor(contentEl, this.app, this.documento, () => this.render());
    renderInfoboxSectionsList(
      contentEl,
      this.app,
      this.documento,
      this.expandedSections,
      this.sectionDragState,
      () => this.render()
    );

    const footer = contentEl.createDiv({ cls: "wiki-builder-editor-footer" });
    const footerSetting = new Setting(footer);
    addDeleteBlockButton(footerSetting, this.app, "Infobox", this.onDelete, () => this.close());
    footerSetting
      .addButton(button => button
        .setButtonText(t("infobox.modal.cancel"))
        .onClick(() => this.close()))
      .addButton(button => button
        .setButtonText(t("infobox.modal.save"))
        .setCta()
        .setDisabled(this.saving)
        .onClick(async () => {
          if (this.saving)
            return;
          // Evita dois-pontos duplicados no rótulo.
          for (const section of this.documento.secoes) {
            for (const field of section.fields) {
              field.label = field.label.trim().replace(/:+\s*$/, "");
            }
          }
          if (!this.documento.nome.trim()) {
            new Notice(t("infobox.validation.missingName"));
            return;
          }
          if (this.documento.secoes.some(section =>
            !section.title.trim() || section.fields.some(field => field.tipo !== "livre" && !field.label.trim())
          )) {
            new Notice(t("infobox.validation.missingSections"));
            return;
          }
          const imagens = this.documento.imagens ?? [];
          if (imagens.some(item => !item.caminho.trim())) {
            new Notice(t("infobox.validation.emptyImages"));
            return;
          }
          if (imagens.length > 1 && imagens.some(item => !item.titulo.trim())) {
            new Notice(t("infobox.validation.missingImageTitles"));
            return;
          }
          // Preserva o formato legado para uma única imagem sem título.
          if (imagens.length === 1 && imagens[0] && !imagens[0].titulo.trim()) {
            this.documento.imagem = imagens[0].caminho;
            this.documento.imagens = [];
          } else {
            this.documento.imagem = "";
          }
          this.saving = true;
          button.setDisabled(true);
          try {
            const saved = await this.onSave(this.documento);
            if (saved)
              this.close();
          } catch (error) {
            console.error("Wiki Builder: erro ao salvar", error);
            new Notice(t("infobox.notice.saveError"));
          } finally {
            this.saving = false;
            button.setDisabled(false);
          }
        }));

    // Restaura o scroll após os ajustes de layout.
    const restoreScroll = () => {
      for (const { element, top, left } of scrollPositions) {
        if (!element.isConnected)
          continue;
        element.scrollTop = top;
        element.scrollLeft = left;
      }
    };
    restoreScroll();
    window.requestAnimationFrame(() => {
      restoreScroll();
      window.requestAnimationFrame(restoreScroll);
    });
  }
}
