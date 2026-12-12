import { t } from "../../../i18n";
import { Setting } from "obsidian";

import {
  addThemeColorControl,
  getThemeManager
} from "../../infobox/theme";

import {
  DEFAULT_FLOATING_IMAGE_THEME,
  FLOATING_IMAGE_THEME_FIELDS,
  validFloatingImageTheme
} from "../floatingImageTheme";

import type { FloatingImageDocument } from "../floatingImageTypes";

export function renderFloatingImageThemeEditor(
  root: HTMLElement,
  documento: FloatingImageDocument,
  refresh: () => void
): void {
  const themeRoot = root.createDiv({ cls: "wiki-builder-float-editor-colors" });
  themeRoot.createEl("h3", { text: t("floating.theme.title") });

  new Setting(themeRoot)
    .setName(t("floating.theme.useIndividual"))
    .setDesc(t("floating.theme.globalDescription"))
    .addToggle(toggle => toggle.setValue(Boolean(documento.temaIndividual)).onChange(active => {
      documento.temaIndividual = active
        ? validFloatingImageTheme(getThemeManager()?.getFloatingImage() ?? DEFAULT_FLOATING_IMAGE_THEME)
        : undefined;
      refresh();
    }));

  if (!documento.temaIndividual) return;

  const individual = documento.temaIndividual;
  const labels = {
    fundo: t("floating.theme.backgroundColor"),
    borda: t("floating.theme.borderColor"),
    legenda: t("floating.theme.captionColor")
  };
  for (const [key] of FLOATING_IMAGE_THEME_FIELDS) {
    addThemeColorControl(themeRoot, labels[key], t("floating.theme.individualDescription"), individual[key], color => {
      individual[key] = color;
    });
  }

  new Setting(themeRoot)
    .setName(t("floating.theme.reset"))
    .addButton(button => button.setButtonText(t("floating.theme.restoreDefault")).onClick(() => {
      documento.temaIndividual = { ...DEFAULT_FLOATING_IMAGE_THEME };
      refresh();
    }));
}
