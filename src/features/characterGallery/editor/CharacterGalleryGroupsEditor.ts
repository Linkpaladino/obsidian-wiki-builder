import {
  App,
  Notice,
  Setting
} from "obsidian";

import { t } from "../../../i18n";
import { attachTextContextMenu } from "../../../shared/textContextMenu";

import {
  novoPersonagem,
  type CharacterGalleryDocument,
  type CharacterGroup
} from "../characterGalleryTypes";

import {
  renderCharacterCard,
  type CharacterGalleryEditorOperations
} from "./CharacterGalleryCardEditor";

import { characterIconButton } from "./CharacterGalleryReorder";

export function renderCharacterGalleryGroups(
  root: HTMLElement,
  app: App,
  documento: CharacterGalleryDocument,
  expanded: WeakMap<CharacterGroup, boolean>,
  operations: CharacterGalleryEditorOperations
): void {
  documento.grupos.forEach((group, groupIndex) => {
    const section = root.createDiv({ cls: "wiki-builder-characters-editor-group" });
    const header = section.createDiv({ cls: "wiki-builder-characters-editor-header" });
    operations.reorder.enable(header, "group", groupIndex, from => operations.move(documento.grupos, from, groupIndex));
    const opened = expanded.get(group) !== false;
    const label = header.createEl("button", {
      cls: "wiki-builder-characters-editor-toggle",
      attr: { type: "button", "aria-expanded": String(opened) }
    });
    label.createSpan({ cls: "wiki-builder-characters-editor-caret", text: opened ? "▾" : "▸" });
    const groupName = label.createSpan({ text: group.nome || `${t("characters.group.label")} ${groupIndex + 1}` });
    label.addEventListener("click", () => {
      expanded.set(group, !opened);
      operations.refresh();
    });
    header.createSpan({
      cls: "wiki-builder-characters-editor-count",
      text: `${group.personagens.length} ${group.personagens.length === 1 ? t("characters.group.oneCharacter") : t("characters.group.manyCharacters")}`
    });
    const actions = header.createDiv({ cls: "wiki-builder-characters-editor-actions" });
    characterIconButton(
      actions,
      "arrow-up",
      t("characters.group.moveUp"),
      groupIndex === 0,
      () => operations.swap(documento.grupos, groupIndex, groupIndex - 1)
    );
    characterIconButton(
      actions,
      "arrow-down",
      t("characters.group.moveDown"),
      groupIndex === documento.grupos.length - 1,
      () => operations.swap(documento.grupos, groupIndex, groupIndex + 1)
    );
    characterIconButton(actions, "x", t("characters.group.remove"), false, () => {
      documento.grupos.splice(groupIndex, 1);
      operations.refresh();
    });
    if (!opened)
      return;
    const body = section.createDiv({ cls: "wiki-builder-characters-editor-body" });
    const groupNameSetting = new Setting(body).setName(t("characters.group.name"))
      .setDesc(group.link?.trim()
        ? `${t("characters.link.bound")} ${group.link}`
        : t("characters.group.linkHint"));
    groupNameSetting.addText(input => {
      input.setPlaceholder(t("characters.group.name"))
        .setValue(group.nome)
        .onChange(value => {
          group.nome = value;
          groupName.setText(value || `${t("characters.group.label")} ${groupIndex + 1}`);
        });
      attachTextContextMenu(input.inputEl, app, {
        allowLinkWithoutSelection: true,
        onInternalLink: file => {
          group.link = `[[${file.path}]]`;
          operations.refresh();
        },
        onExternalLink: url => {
          group.link = url;
          operations.refresh();
        },
        currentExternalLink: () => group.link ?? "",
        hasLink: () => Boolean(group.link?.trim()),
        onRemoveLink: () => {
          group.link = "";
          operations.refresh();
        }
      });
    });
    group.personagens.forEach((person, index) => renderCharacterCard(body, app, group, groupIndex, person, index, operations));
    const addCharacter = body.createEl("button", {
      cls: "wiki-builder-characters-editor-add-button",
      text: t("characters.person.add"),
      attr: { type: "button" }
    });
    addCharacter.addEventListener("click", () => {
      group.personagens.push(novoPersonagem());
      operations.refresh();
    });
  });
  const addGroup = root.createEl("button", {
    cls: "wiki-builder-characters-editor-add-button wiki-builder-characters-editor-add-group",
    text: t("characters.group.add"),
    attr: { type: "button" }
  });
  addGroup.addEventListener("click", () => {
    if (documento.grupos.some(group => !group.nome.trim())) {
      new Notice(t("characters.validation.nameBeforeAdding"));
      return;
    }
    documento.grupos.push({ nome: "", personagens: [] });
    operations.refresh();
  });
}
