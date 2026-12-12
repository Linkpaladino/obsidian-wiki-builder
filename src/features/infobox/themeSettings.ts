import {
  Plugin,
  PluginSettingTab,
  Setting
} from "obsidian";

import { t } from "../../i18n";

import {
  DEFAULT_GALLERY_THEME,
  GALLERY_THEME_FIELDS
} from "../gallery/galleryTheme";

import {
  DEFAULT_CHARACTER_GALLERY_THEME,
  CHARACTER_GALLERY_THEME_FIELDS
} from "../characterGallery/characterGalleryTheme";

import {
  DEFAULT_FLOATING_IMAGE_THEME,
  FLOATING_IMAGE_THEME_FIELDS
} from "../floatingImage/floatingImageTheme";

import {
  DEFAULT_THEME,
  THEME_TEXT_COLORS,
  colorOk
} from "./themeDefinitions";

import type { WikiThemeManager } from "./themeManager";

export function addThemeColorControl(
  container: HTMLElement,
  name: string,
  description: string,
  initial: string,
  onChange: (color: string) => void
): void {
  const setting = new Setting(container).setName(name).setDesc(description);
  const picker = setting.controlEl.createEl("input", {
    attr: { type: "color", "aria-label": name }
  });
  picker.value = initial;
  picker.addClass("wiki-builder-color-picker");

  const hex = setting.controlEl.createEl("input", {
    attr: { type: "text", "aria-label": t("settings.colors.hexAria").replace("{name}", name), maxlength: "7" }
  });
  hex.value = initial;
  hex.addClass("wiki-builder-color-hex");

  picker.addEventListener("input", () => {
    hex.value = picker.value;
    onChange(picker.value);
  });

  hex.addEventListener("change", () => {
    if (colorOk(hex.value)) {
      picker.value = hex.value;
      onChange(hex.value);
    } else {
      hex.value = picker.value;
    }
  });
}

const THEME_TEXT_LABEL_KEYS = {
  nome: "infobox.colors.name",
  titulos: "infobox.colors.sectionTitles",
  campos: "infobox.colors.fieldLabels",
  valores: "infobox.colors.values",
  livreTitulos: "infobox.colors.freeTitles",
  links: "infobox.colors.links"
} as const;

const GALLERY_LABEL_KEYS = {
  categorias: "gallery.theme.categoryNames",
  indicador: "gallery.theme.activeLine",
  legendas: "gallery.theme.captions",
  links: "gallery.theme.captionLinks"
} as const;

const CHARACTER_LABEL_KEYS = {
  fundo: "characters.theme.cardBackground",
  faixa: "characters.theme.nameStripe",
  nome: "characters.theme.nameText",
  borda: "characters.theme.cardBorder",
  titulos: "characters.theme.groupTitles"
} as const;

const FLOATING_LABEL_KEYS = {
  fundo: "floating.theme.backgroundColor",
  borda: "floating.theme.borderColor",
  legenda: "floating.theme.captionColor"
} as const;

export class WikiThemeSettingTab extends PluginSettingTab {
  constructor(plugin: Plugin, private readonly manager: WikiThemeManager) {
    super(plugin.app, plugin);
  }

  display(): void {
    const root = this.containerEl;
    root.empty();
    new Setting(root).setName(t("settings.colors.infoboxTitle")).setHeading();
    root.createEl("p", { text: t("settings.colors.infoboxIntro") });

    const current = this.manager.get();
    addThemeColorControl(root, t("settings.colors.primary"), t("settings.colors.primaryDescription"), current.principal, color => {
      void this.manager.update({ principal: color });
    });
    addThemeColorControl(root, t("settings.colors.accent"), t("settings.colors.accentDescription"), current.destaque, color => {
      void this.manager.update({ destaque: color });
    });
    for (const [key] of THEME_TEXT_COLORS) {
      addThemeColorControl(root, t(THEME_TEXT_LABEL_KEYS[key]), t("settings.colors.infoboxTextDescription"), current[key], color => {
        void this.manager.update({ [key]: color });
      });
    }

    new Setting(root).setName(t("settings.colors.infoboxReset")).addButton(button => button
      .setButtonText(t("settings.colors.restore"))
      .onClick(async () => {
        await this.manager.update(DEFAULT_THEME);
        this.display();
      }));

    new Setting(root).setName(t("settings.colors.galleryTitle")).setHeading();
    root.createEl("p", { text: t("settings.colors.galleryIntro") });
    const gallery = this.manager.getGallery();
    for (const [key] of GALLERY_THEME_FIELDS) {
      addThemeColorControl(root, t(GALLERY_LABEL_KEYS[key]), t("settings.colors.galleryDescription"), gallery[key], color => {
        void this.manager.updateGallery({ [key]: color });
      });
    }
    new Setting(root).setName(t("settings.colors.galleryReset")).addButton(button => button
      .setButtonText(t("settings.colors.restore"))
      .onClick(async () => {
        await this.manager.updateGallery(DEFAULT_GALLERY_THEME);
        this.display();
      }));

    new Setting(root).setName(t("settings.colors.charactersTitle")).setHeading();
    root.createEl("p", { text: t("settings.colors.charactersIntro") });
    const characters = this.manager.getCharacters();
    for (const [key] of CHARACTER_GALLERY_THEME_FIELDS) {
      addThemeColorControl(root, t(CHARACTER_LABEL_KEYS[key]), t("settings.colors.charactersDescription"), characters[key], color => {
        void this.manager.updateCharacters({ [key]: color });
      });
    }
    new Setting(root).setName(t("settings.colors.charactersReset")).addButton(button => button
      .setButtonText(t("settings.colors.restore"))
      .onClick(async () => {
        await this.manager.updateCharacters(DEFAULT_CHARACTER_GALLERY_THEME);
        this.display();
      }));

    new Setting(root).setName(t("settings.colors.floatingTitle")).setHeading();
    root.createEl("p", { text: t("settings.colors.floatingIntro") });
    const floating = this.manager.getFloatingImage();
    for (const [key] of FLOATING_IMAGE_THEME_FIELDS) {
      addThemeColorControl(root, t(FLOATING_LABEL_KEYS[key]), t("settings.colors.floatingDescription"), floating[key], color => {
        void this.manager.updateFloatingImage({ [key]: color });
      });
    }
    new Setting(root).setName(t("settings.colors.floatingReset")).addButton(button => button
      .setButtonText(t("settings.colors.restore"))
      .onClick(async () => {
        await this.manager.updateFloatingImage(DEFAULT_FLOATING_IMAGE_THEME);
        this.display();
      }));
  }
}
