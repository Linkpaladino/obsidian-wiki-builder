import {
  App,
  Setting
} from "obsidian";

import type { InfoboxDocument } from "../types";
import { ImagePickerModal } from "../ImagePickerModal";
import { t } from "../../../i18n";

/** Monta nome, galeria de imagens e posição, mantendo o documento como fonte de verdade. */
export function renderInfoboxBasicsEditor(
  container: HTMLElement,
  app: App,
  documento: InfoboxDocument,
  onChange: () => void
): void {
  const basics = container.createDiv({ cls: "wiki-builder-basics" });
  basics.createEl("h3", { text: t("infobox.modal.mainInfo") });

  new Setting(basics)
    .setClass("wiki-builder-fullwidth-name")
    .setName(t("infobox.modal.name"))
    .addText(text => text
      .setPlaceholder(t("infobox.modal.namePlaceholder"))
      .setValue(documento.nome)
      .onChange(value => { documento.nome = value; }));

  // A imagem legada e as demais compartilham o mesmo editor.
  const galeria = basics.createDiv({ cls: "wiki-builder-gallery-editor" });
  galeria.createEl("h4", { text: t("infobox.images.title") });
  galeria.createEl("p", { text: t("infobox.images.hint") });

  const imagens = documento.imagens ?? (documento.imagens = []);
  imagens.forEach((item, index) => {
    const linha = galeria.createDiv({ cls: "wiki-builder-gallery-editor-row" });
    new Setting(linha)
      .setName(`${t("infobox.images.item")} ${index + 1}${index === 0 ? ` ${t("infobox.images.primarySuffix")}` : ""}`)
      .setDesc(item.caminho || t("infobox.images.none"))
      .addText(text => text
        .setPlaceholder(imagens.length === 1 ? t("infobox.images.optionalTitle") : t("infobox.images.requiredTitle"))
        .setValue(item.titulo)
        .onChange(value => { item.titulo = value; }))
      .addButton(button => button
        .setButtonText(item.caminho ? t("infobox.images.change") : t("infobox.images.select"))
        .onClick(() => new ImagePickerModal(app, file => {
          item.caminho = file.path;
          onChange();
        }).open()))
      .addButton(button => button
        .setIcon("arrow-up")
        .setTooltip(t("infobox.fields.moveUp"))
        .setDisabled(index === 0)
        .onClick(() => {
          const atual = imagens[index];
          const anterior = imagens[index - 1];
          if (atual && anterior) {
            imagens[index - 1] = atual;
            imagens[index] = anterior;
          }
          onChange();
        }))
      .addButton(button => button
        .setIcon("arrow-down")
        .setTooltip(t("infobox.fields.moveDown"))
        .setDisabled(index === imagens.length - 1)
        .onClick(() => {
          const atual = imagens[index];
          const proxima = imagens[index + 1];
          if (atual && proxima) {
            imagens[index] = proxima;
            imagens[index + 1] = atual;
          }
          onChange();
        }))
      .addButton(button => button
        .setIcon("x")
        .setTooltip(t("infobox.images.remove"))
        .onClick(() => { imagens.splice(index, 1); onChange(); }));
  });
  new Setting(galeria).setClass("wiki-builder-add-image").addButton(button => button
    .setButtonText(t("infobox.images.add"))
    .onClick(() => { imagens.push({ titulo: "", caminho: "" }); onChange(); }));

  new Setting(basics)
    .setName(t("infobox.position.title"))
    .setDesc(t("infobox.position.description"))
    .addDropdown(dropdown => dropdown
      .addOption("direita", t("infobox.position.right"))
      .addOption("esquerda", t("infobox.position.left"))
      .setValue(documento.posicao ?? "direita")
      .onChange(value => {
        if (value === "direita" || value === "esquerda") {
          documento.posicao = value;
        }
      }));
}
