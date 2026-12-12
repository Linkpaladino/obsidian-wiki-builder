import {
  App,
  Setting
} from "obsidian";

import { attachTextContextMenu } from "../../../shared/textContextMenu";

import { t } from "../../../i18n";

import type {
  InfoboxField,
  InfoboxSection
} from "../types";

export function renderSectionEditor(
  container: HTMLElement,
  section: InfoboxSection,
  onChange: () => void,
  expanded = true,
  onToggle?: (expanded: boolean) => void,
  onMoveField?: (from: number, to: number) => void,
  app?: App
): void {
  const details = container.createEl("details", {
    cls: "wiki-builder-section-editor"
  });
  details.open = expanded;
  details.addEventListener("toggle", () => onToggle?.(details.open));

  const summary = details.createEl("summary", {
    cls: "wiki-builder-section-summary"
  });
  summary.createSpan({
    cls: "wiki-builder-section-name",
    text: section.title.trim() || t("infobox.sections.new")
  });
  summary.createSpan({
    cls: "wiki-builder-section-count",
    text: `${section.fields.length} ${section.fields.length === 1 ? t("infobox.fields.itemSingular") : t("infobox.fields.itemPlural")}`
  });
  const body = details.createDiv({ cls: "wiki-builder-section-body" });

  new Setting(body)
    .setClass("wiki-builder-fullwidth-name")
    .setName(t("infobox.sections.name"))
    .addText(text => {
      text.setPlaceholder(t("infobox.sections.placeholder"))
        .setValue(section.title)
        .onChange(value => {
          section.title = value;
          const name = summary.querySelector(".wiki-builder-section-name");
          if (name)
            name.textContent = value.trim() || t("infobox.sections.new");
        });
    });

  const fieldsEl = body.createDiv({ cls: "wiki-builder-fields-editor" });
  section.fields.forEach((field, index) => {
    renderFieldEditor(fieldsEl, field, index, () => {
      section.fields.splice(index, 1);
      onChange();
    }, onChange, onMoveField, app);
  });

  new Setting(body)
    .setClass("wiki-builder-add-field")
    .addButton(button => button
      .setButtonText(t("infobox.fields.add"))
      .onClick(() => {
        section.fields.push({ label: "", value: "", values: [""] });
        onChange();
      }))
    .addButton(button => button
      .setButtonText(t("infobox.fields.addFree"))
      .onClick(() => {
        section.fields.push({ tipo: "livre", label: "", value: "", values: [""] });
        onChange();
      }));
}

function renderFieldEditor(
  container: HTMLElement,
  field: InfoboxField,
  index: number,
  onRemove: () => void,
  onChange: () => void,
  onMoveField?: (from: number, to: number) => void,
  app?: App
): void {
  const fieldEl = container.createDiv({ cls: "wiki-builder-field-editor" });

  // A área de arraste não interfere nos inputs.
  const handle = fieldEl.createDiv({
    cls: "wiki-builder-field-drag-zone",
    attr: { title: t("infobox.fields.drag"), draggable: "true", "aria-label": t("infobox.fields.reorder") }
  });

  const header = fieldEl.createDiv({ cls: "wiki-builder-field-header" });
  handle.addEventListener("dragstart", event => {
    event.stopPropagation();
    event.dataTransfer?.setData("application/x-wiki-builder-field", String(index));
    if (event.dataTransfer)
      event.dataTransfer.effectAllowed = "move";
    fieldEl.addClass("wiki-builder-dragging");
  });
  handle.addEventListener("dragend", () => fieldEl.removeClass("wiki-builder-dragging"));
  fieldEl.addEventListener("dragover", event => {
    if (!event.dataTransfer?.types.includes("application/x-wiki-builder-field"))
      return;
    event.preventDefault();
    event.stopPropagation();
    fieldEl.addClass("wiki-builder-drop-target");
  });
  fieldEl.addEventListener("dragleave", () => fieldEl.removeClass("wiki-builder-drop-target"));
  fieldEl.addEventListener("drop", event => {
    event.preventDefault();
    event.stopPropagation();
    fieldEl.removeClass("wiki-builder-drop-target");
    const from = Number(event.dataTransfer?.getData("application/x-wiki-builder-field"));
    if (Number.isInteger(from) && from !== index)
      onMoveField?.(from, index);
  });

  const livre = field.tipo === "livre";
  header.createSpan({ cls: "wiki-builder-field-heading", text: livre ? t("infobox.fields.free") : t("infobox.fields.normal") });
  new Setting(header)
    .setClass("wiki-builder-field-name-setting")
    .addText(text => text
      .setPlaceholder(livre ? t("infobox.fields.freeTitlePlaceholder") : t("infobox.fields.labelPlaceholder"))
      .setValue(field.label)
      .onChange(value => {
        const cleaned = value.replace(/:+\s*$/, "");
        field.label = cleaned;
        if (cleaned !== value)
          text.inputEl.value = cleaned;
      }))
    .addExtraButton(button => button
      .setIcon("trash-2")
      .setTooltip(livre ? t("infobox.fields.removeFree") : t("infobox.fields.remove"))
      .onClick(onRemove));
  if (livre) {
    // Converte conteúdo livre legado sem mudar o Markdown.
    if (!field.livreItens) {
      const anteriores = field.values?.length ? field.values : (field.value ? [field.value] : []);
      field.livreItens = anteriores.map(texto => ({ tipo: "texto" as const, texto }));
    }
    fieldEl.createDiv({ cls: "wiki-builder-values-heading", text: t("infobox.fields.freeBlocks") });
    field.livreItens.forEach((item, i) => {
      const linha = fieldEl.createDiv({ cls: "wiki-builder-free-item-editor" });
      new Setting(linha)
        .setName(item.tipo === "titulo" ? `${t("infobox.fields.blockTitle")} ${i + 1}` : `${t("infobox.fields.blockText")} ${i + 1}`)
        .addText(text => {
          text.setPlaceholder(item.tipo === "titulo" ? t("infobox.fields.blockTitlePlaceholder") : t("infobox.fields.blockTextPlaceholder"))
            .setValue(item.texto).onChange(value => { item.texto = value; });
          if (app && item.tipo === "texto")
            attachTextContextMenu(text.inputEl, app);
        })
        .addButton(btn => btn.setIcon("arrow-up").setTooltip(t("infobox.fields.moveUp")).setDisabled(i === 0).onClick(() => {
          const anterior = field.livreItens?.[i - 1];
          if (anterior && field.livreItens) {
            field.livreItens[i - 1] = item;
            field.livreItens[i] = anterior;
            onChange();
          }
        }))
        .addButton(btn => btn
          .setIcon("arrow-down")
          .setTooltip(t("infobox.fields.moveDown"))
          .setDisabled(i === (field.livreItens?.length ?? 0) - 1)
          .onClick(() => {
            const proximo = field.livreItens?.[i + 1];
            if (proximo && field.livreItens) {
              field.livreItens[i + 1] = item;
              field.livreItens[i] = proximo;
              onChange();
            }
          }))
        .addButton(btn => btn.setIcon("x").setTooltip(t("infobox.fields.removeItem")).onClick(() => {
          field.livreItens?.splice(i, 1);
          onChange();
        }));
    });
    new Setting(fieldEl).setClass("wiki-builder-add-value")
      .addButton(btn => btn.setButtonText(t("infobox.fields.addText")).onClick(() => {
        field.livreItens?.push({ tipo: "texto", texto: "" });
        onChange();
      }))
      .addButton(btn => btn.setButtonText(t("infobox.fields.addTitle")).onClick(() => {
        field.livreItens?.push({ tipo: "titulo", texto: "" });
        onChange();
      }));
    return;
  }

  // Normaliza valores de campos legados no editor.
  if (!field.values)
    field.values = field.value ? [field.value] : [""];
  if (field.values.length === 0)
    field.values.push("");
  fieldEl.createDiv({ cls: "wiki-builder-values-heading", text: livre ? t("infobox.fields.contentOnePerLine") : t("infobox.fields.values") });
  const valuesEl = fieldEl.createDiv({ cls: "wiki-builder-values-editor" });
  field.values.forEach((value, index) => {
    new Setting(valuesEl)
      .setClass("wiki-builder-value-setting")
      .setName(`${index + 1}.`)
      .addText(text => {
        text.setPlaceholder(t("infobox.fields.blockTextPlaceholder"))
          .setValue(value)
          .onChange(next => {
            if (field.values)
              field.values[index] = next;
          });
        if (app)
          attachTextContextMenu(text.inputEl, app);
      })
      .addExtraButton(button => button
        .setIcon("x")
        .setTooltip(t("infobox.fields.removeValue"))
        .onClick(() => {
          field.values?.splice(index, 1);
          onChange();
        }));
  });
  new Setting(fieldEl)
    .setClass("wiki-builder-add-value")
    .addButton(button => button
      .setButtonText(t("infobox.fields.addValue"))
      .onClick(() => {
        field.values?.push("");
        onChange();
      }));
}
