import {
  App,
  Setting,
  TFile
} from "obsidian";

import { t } from "../../../i18n";
import { attachTextContextMenu } from "../../../shared/textContextMenu";
import { ImagePickerModal } from "../../infobox/ImagePickerModal";

import {
  observeCharacterImagePosition,
  updateCharacterImagePosition
} from "../characterImagePosition";

import type {
  CharacterCard,
  CharacterGroup
} from "../characterGalleryTypes";

import {
  characterIconButton,
  type CharacterGalleryReorder
} from "./CharacterGalleryReorder";

export interface CharacterGalleryEditorOperations {
  refresh: () => void;
  swap: <T>(items: T[], a: number, b: number) => void;
  move: <T>(items: T[], from: number, to: number) => void;
  reorder: CharacterGalleryReorder;
  imageCleanups: Array<() => void>;
}

function resolveCharacterPreview(app: App, path: string): TFile | null {
  const clean = path.replace(/^\[\[|\]\]$/g, "").split("|")[0]?.trim() ?? "";
  const file = app.vault.getAbstractFileByPath(clean);
  return file instanceof TFile ? file : null;
}

export function renderCharacterCard(
  parent: HTMLElement,
  app: App,
  group: CharacterGroup,
  groupIndex: number,
  person: CharacterCard,
  index: number,
  operations: CharacterGalleryEditorOperations
): void {
  const card = parent.createDiv({ cls: "wiki-builder-characters-editor-card" });
  const header = card.createDiv({ cls: "wiki-builder-characters-editor-card-header" });
  operations.reorder.enable(header, `person-${groupIndex}`, index, from => operations.move(group.personagens, from, index));
  header.createEl("strong", { text: person.nome || `${t("characters.person.label")} ${index + 1}` });
  const actions = header.createDiv({ cls: "wiki-builder-characters-editor-actions" });
  characterIconButton(actions, "arrow-up", t("characters.person.moveUp"), index === 0, () => operations.swap(group.personagens, index, index - 1));
  characterIconButton(
    actions,
    "arrow-down",
    t("characters.person.moveDown"),
    index === group.personagens.length - 1,
    () => operations.swap(group.personagens, index, index + 1)
  );
  characterIconButton(actions, "x", t("characters.person.remove"), false, () => {
    group.personagens.splice(index, 1);
    operations.refresh();
  });
  const content = card.createDiv({ cls: "wiki-builder-characters-editor-card-content" });
  const preview = content.createDiv({ cls: "wiki-builder-characters-editor-preview" });
  const imageFile = resolveCharacterPreview(app, person.caminho);
  let img: HTMLImageElement | undefined;
  if (imageFile)
    img = preview.createEl("img", { attr: { src: app.vault.getResourcePath(imageFile), alt: person.nome } });
  else
    preview.createSpan({ text: t("characters.person.noImage") });
  const updatePreview = () => {
    if (!img)
      return;
    updateCharacterImagePosition(img, preview, person);
  };
  if (img)
    operations.imageCleanups.push(observeCharacterImagePosition(img, preview, person));
  const fields = content.createDiv({ cls: "wiki-builder-characters-editor-fields" });
  new Setting(fields).setName(t("characters.person.file")).setDesc(person.caminho || t("characters.person.noneSelected"))
    .addButton(button => button.setButtonText(person.caminho ? t("characters.person.change") : t("characters.person.select")).onClick(() => {
      new ImagePickerModal(app, file => {
        person.caminho = file.path;
        operations.refresh();
      }).open();
    }));
  const nameSetting = new Setting(fields).setName(t("characters.person.name"))
    .setDesc(person.link.trim()
      ? `${t("characters.link.bound")} ${person.link}`
      : t("characters.person.linkHint"));
  nameSetting.addText(input => {
    input.setPlaceholder(t("characters.person.name"))
      .setValue(person.nome)
      .onChange(value => {
        person.nome = value;
        header.querySelector<HTMLElement>("strong")?.setText(value || `${t("characters.person.label")} ${index + 1}`);
      });
    // Guarda o destino do link separado do nome exibido.
    attachTextContextMenu(input.inputEl, app, {
      allowLinkWithoutSelection: true,
      onInternalLink: file => {
        person.link = `[[${file.path}]]`;
        operations.refresh();
      },
      onExternalLink: url => {
        person.link = url;
        operations.refresh();
      },
      currentExternalLink: () => person.link,
      hasLink: () => Boolean(person.link.trim()),
      onRemoveLink: () => {
        person.link = "";
        operations.refresh();
      }
    });
  });
  const sliders = fields.createDiv({ cls: "wiki-builder-characters-editor-sliders" });
  const addRange = (
    label: string,
    min: number,
    max: number,
    current: number,
    suffix: string,
    change: (n: number) => void
  ): void => {
    const row = sliders.createDiv({ cls: "wiki-builder-characters-editor-range" });
    const headerRow = row.createDiv({ cls: "wiki-builder-characters-editor-range-label" });
    headerRow.createEl("label", { text: label });
    const number = headerRow.createSpan({ text: `${current}${suffix}` });
    const input = row.createEl("input", {
      attr: {
        type: "range",
        min: String(min),
        max: String(max),
        step: "1",
        value: String(current),
        "aria-label": label
      }
    });
    input.addEventListener("input", () => {
      const next = Number(input.value);
      number.setText(`${next}${suffix}`);
      change(next);
      updatePreview();
    });
  };
  addRange(t("characters.person.zoom"), 50, 250, person.zoom, "%", value => {
    person.zoom = value;
  });
  addRange(t("characters.person.horizontal"), 0, 100, person.posX, "%", value => {
    person.posX = value;
  });
  addRange(t("characters.person.vertical"), 0, 100, person.posY, "%", value => {
    person.posY = value;
  });
  const reset = fields.createEl("button", {
    cls: "wiki-builder-characters-editor-reset",
    text: t("characters.person.resetView"),
    attr: { type: "button" }
  });
  reset.addEventListener("click", () => {
    person.ajuste = "conter";
    person.zoom = 100;
    person.posX = 50;
    person.posY = 50;
    operations.refresh();
  });
}
