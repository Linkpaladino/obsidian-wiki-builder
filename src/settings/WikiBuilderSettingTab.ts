import {
  Notice,
  Plugin,
  Setting
} from "obsidian";

import {
  WikiThemeManager,
  WikiThemeSettingTab
} from "../features/infobox/theme";

import {
  isWikiBuilderLanguage,
  t,
  WikiBuilderLanguageManager
} from "../i18n";

import { renderGlobalBackgroundSettings } from "../features/background/backgroundSettings";
import type { BackgroundManager } from "../features/background/backgroundManager";

export class WikiBuilderSettingTab extends WikiThemeSettingTab {
  constructor(
    plugin: Plugin,
    manager: WikiThemeManager,
    private readonly languageManager: WikiBuilderLanguageManager,
    private readonly backgroundManager: BackgroundManager
  ) {
    super(plugin, manager);
  }

  display(): void {
    super.display();

    const backgroundContainer = this.containerEl.createDiv({ cls: "wb-background-settings" });
    this.containerEl.insertBefore(backgroundContainer, this.containerEl.firstChild);
    renderGlobalBackgroundSettings(backgroundContainer, this.app, this.backgroundManager);

    const languageSetting = new Setting(this.containerEl)
      .setName(t("settings.language.name"))
      .setDesc(t("settings.language.description"))
      .addDropdown(dropdown => dropdown
        .addOption("en", "English")
        .addOption("pt-BR", "Português (Brasil)")
        .setValue(this.languageManager.get())
        .onChange(async value => {
          if (!isWikiBuilderLanguage(value)) return;

          try {
            await this.languageManager.update(value);
          } catch (error) {
            console.error("Wiki Builder: failed to save language settings", error);
            new Notice(t("settings.language.saveError"));
          }

          this.display();
        }));

    // Mantém a opção de idioma antes das configurações de cores existentes.
    this.containerEl.prepend(languageSetting.settingEl);
  }
}
