import { Setting } from "obsidian";

import {
  addThemeColorControl,
  DEFAULT_THEME,
  getThemeManager,
  THEME_TEXT_COLORS,
  validTheme
} from "../theme";

import type { InfoboxDocument } from "../types";
import { t } from "../../../i18n";

/** Monta os controles do tema individual da Infobox. */
export function renderInfoboxThemeEditor(
  container: HTMLElement,
  documento: InfoboxDocument,
  onChange: () => void
): void {
  const themePanel = container.createDiv({ cls: "wiki-builder-theme-editor" });
  themePanel.createEl("h3", { text: t("infobox.modal.colors") });
  new Setting(themePanel)
    .setName(t("infobox.modal.useCustomColors"))
    .setDesc(t("infobox.modal.customColorsDescription"))
    .addToggle(toggle => toggle
      .setValue(Boolean(documento.temaIndividual))
      .onChange(enabled => {
        documento.temaIndividual = enabled
          ? validTheme(getThemeManager()?.get() ?? DEFAULT_THEME)
          : undefined;
        onChange();
      }));
  if (documento.temaIndividual) {
    const local = documento.temaIndividual;
    addThemeColorControl(themePanel, t("infobox.colors.primary"), t("infobox.colors.primaryDescription"), local.principal, color => {
      local.principal = color;
    });
    addThemeColorControl(themePanel, t("infobox.colors.accent"), t("infobox.colors.accentDescription"), local.destaque, color => {
      local.destaque = color;
    });
    const individualTextColorNames = {
      nome: t("infobox.colors.name"),
      titulos: t("infobox.colors.sectionTitles"),
      campos: t("infobox.colors.fieldLabels"),
      valores: t("infobox.colors.values"),
      livreTitulos: t("infobox.colors.freeTitles"),
      links: t("infobox.colors.links")
    };
    for (const [key] of THEME_TEXT_COLORS) {
      addThemeColorControl(themePanel, `${individualTextColorNames[key]} ${t("infobox.colors.individualSuffix")}`, t("infobox.colors.textDescription"), local[key], color => {
        local[key] = color;
      });
    }
  }
}
