import { Setting } from "obsidian";

import { t } from "../../../i18n";

import {
  addThemeColorControl,
  getThemeManager
} from "../../infobox/theme";

import {
  DEFAULT_GALLERY_THEME,
  GALLERY_THEME_FIELDS,
  validGalleryTheme
} from "../galleryTheme";

import type { GalleryDocument } from "../galleryTypes";

export function renderGalleryThemeEditor(el: HTMLElement, documento: GalleryDocument, refresh: () => void): void {
  const tema = el.createDiv({ cls: "wiki-builder-gallery-editor-theme wiki-builder-theme-editor" });
  tema.createEl("h3", { text: t("gallery.theme.title") });
  new Setting(tema).setName(t("gallery.theme.useIndividual"))
    .setDesc(t("gallery.theme.globalDescription"))
    .addToggle(toggle => toggle.setValue(Boolean(documento.temaIndividual)).onChange(value => {
      documento.temaIndividual = value
        ? validGalleryTheme(getThemeManager()?.getGallery() ?? DEFAULT_GALLERY_THEME)
        : undefined;
      refresh();
    }));
  if (documento.temaIndividual) {
    const individual = documento.temaIndividual;
    const labels = {
      categorias: t("gallery.theme.categoryNames"),
      indicador: t("gallery.theme.activeLine"),
      legendas: t("gallery.theme.captions"),
      links: t("gallery.theme.captionLinks")
    };
    for (const [key] of GALLERY_THEME_FIELDS) {
      addThemeColorControl(tema, labels[key], t("gallery.theme.individualDescription"), individual[key], value => {
        individual[key] = value;
      });
    }
    new Setting(tema).setName(t("gallery.theme.reset"))
      .addButton(button => button.setButtonText(t("gallery.theme.resetDefault")).onClick(() => {
        documento.temaIndividual = { ...DEFAULT_GALLERY_THEME };
        refresh();
      }));
  }
}
