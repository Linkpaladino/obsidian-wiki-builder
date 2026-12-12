import { Setting } from "obsidian";
import { t } from "../../../i18n";

import {
  addThemeColorControl,
  getThemeManager
} from "../../infobox/theme";

import {
  CHARACTER_GALLERY_THEME_FIELDS,
  DEFAULT_CHARACTER_GALLERY_THEME,
  validCharacterGalleryTheme
} from "../characterGalleryTheme";

import type { CharacterGalleryDocument } from "../characterGalleryTypes";

export function renderCharacterGalleryTheme(
root: HTMLElement,
document: CharacterGalleryDocument,
refresh: () => void
): void {
  const theme = root.createDiv({ cls: "wiki-builder-characters-editor-theme wiki-builder-theme-editor" });
  theme.createEl("h3", { text: t("characters.theme.title") });
  new Setting(theme).setName(t("characters.theme.useIndividual"))
    .setDesc(t("characters.theme.globalDescription"))
    .addToggle(toggle => toggle.setValue(Boolean(document.temaIndividual)).onChange(enabled => {
      document.temaIndividual = enabled
        ? validCharacterGalleryTheme(getThemeManager()?.getCharacters() ?? DEFAULT_CHARACTER_GALLERY_THEME)
        : undefined;
      refresh();
    }));
  const individual = document.temaIndividual;
  if (!individual)
    return;
  const labels = {
    fundo: t("characters.theme.cardBackground"),
    faixa: t("characters.theme.nameStripe"),
    nome: t("characters.theme.nameText"),
    borda: t("characters.theme.cardBorder"),
    titulos: t("characters.theme.groupTitles")
  };
  for (const [key] of CHARACTER_GALLERY_THEME_FIELDS) {
    addThemeColorControl(theme, labels[key], t("characters.theme.individualDescription"), individual[key], color => {
      individual[key] = color;
    });
  }
  new Setting(theme).setName(t("characters.theme.reset"))
    .addButton(button => button.setButtonText(t("characters.theme.restoreDefault")).onClick(() => {
      document.temaIndividual = { ...DEFAULT_CHARACTER_GALLERY_THEME };
      refresh();
    }));
}
