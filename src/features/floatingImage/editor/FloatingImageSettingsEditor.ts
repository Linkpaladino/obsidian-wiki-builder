import { t } from "../../../i18n";

import {
  App,
  Setting,
  TFile
} from "obsidian";

import { ImagePickerModal } from "../../infobox/ImagePickerModal";

import {
  clampNumber,
  type FloatingImageDocument
} from "../floatingImageTypes";

function resolveImage(app: App, documento: FloatingImageDocument): TFile | null {
  const clean = documento.imagem.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
  const file = app.vault.getAbstractFileByPath(clean);
  return file instanceof TFile ? file : null;
}

function addSlider(
  root: HTMLElement,
  name: string,
  min: number,
  max: number,
  step: number,
  get: () => number,
  update: (n: number) => void
): void {
  const wrap = root.createDiv({ cls: "wiki-builder-float-editor-range" });
  const head = wrap.createDiv({ cls: "wiki-builder-float-editor-range-header" });
  head.createEl("label", { text: name });
  const value = head.createSpan({ text: `${get()} px` });
  const input = wrap.createEl("input", {
    attr: { type: "range", min: String(min), max: String(max), step: String(step), value: String(get()), "aria-label": name }
  });

  input.addEventListener("input", () => {
    const n = clampNumber(Number(input.value), min, max, get());
    update(n);
    value.setText(`${n} px`);
  });
}

export function renderFloatingImageSettingsEditor(
  root: HTMLElement,
  app: App,
  documento: FloatingImageDocument,
  refresh: () => void
): void {
  const section = root.createDiv({ cls: "wiki-builder-float-editor-section" });
  section.createEl("h3", { text: t("floating.image.title") });
  const pickerRow = section.createDiv({ cls: "wiki-builder-float-editor-picker" });
  const preview = pickerRow.createDiv({ cls: "wiki-builder-float-editor-preview" });
  const file = resolveImage(app, documento);

  if (file) {
    preview.createEl("img", { attr: { src: app.vault.getResourcePath(file), alt: file.basename } });
  } else {
    preview.createSpan({ text: t("floating.image.none") });
  }

  const selection = pickerRow.createDiv({ cls: "wiki-builder-float-editor-picker-info" });
  selection.createEl("strong", { text: t("floating.image.file") });
  selection.createEl("small", { text: documento.imagem || t("floating.image.noneSelected") });
  const choose = selection.createEl("button", {
    text: documento.imagem ? t("floating.image.change") : t("floating.image.select"),
    attr: { type: "button" }
  });

  choose.addEventListener("click", () => new ImagePickerModal(app, image => {
    documento.imagem = image.path;
    refresh();
  }).open());

  const placement = root.createDiv({ cls: "wiki-builder-float-editor-section" });
  placement.createEl("h3", { text: t("floating.placement.title") });
  new Setting(placement)
    .setName(t("floating.placement.note"))
    .setDesc(t("floating.placement.description"))
    .addDropdown(dropdown => dropdown
      .addOption("direita", t("floating.placement.right"))
      .addOption("esquerda", t("floating.placement.left"))
      .setValue(documento.lado)
      .onChange(value => {
        documento.lado = value === "esquerda" ? "esquerda" : "direita";
      }));

  addSlider(placement, t("floating.placement.width"), 120, 400, 10, () => documento.largura, n => {
    documento.largura = n;
  });
  addSlider(placement, t("floating.placement.spacing"), 0, 40, 2, () => documento.espacamento, n => {
    documento.espacamento = n;
  });
  addSlider(placement, t("floating.placement.corners"), 0, 24, 1, () => documento.cantos, n => {
    documento.cantos = n;
  });

  const appearance = root.createDiv({ cls: "wiki-builder-float-editor-section" });
  appearance.createEl("h3", { text: t("floating.appearance.title") });
  new Setting(appearance)
    .setName(t("floating.appearance.background"))
    .setDesc(t("floating.appearance.backgroundDescription"))
    .addToggle(toggle => toggle.setValue(documento.fundoAtivo).onChange(active => {
      documento.fundoAtivo = active;
    }));

  new Setting(appearance)
    .setName(t("floating.appearance.border"))
    .setDesc(t("floating.appearance.borderDescription"))
    .addToggle(toggle => toggle.setValue(documento.bordaAtiva).onChange(active => {
      documento.bordaAtiva = active;
    }));
}
