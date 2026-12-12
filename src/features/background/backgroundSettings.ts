import {
  App,
  Notice,
  Setting
} from "obsidian";

import { t } from "../../i18n";
import { renderBackgroundControls } from "./backgroundControls";
import { DEFAULT_BACKGROUND } from "./backgroundTypes";
import type { BackgroundManager } from "./backgroundManager";

export function renderGlobalBackgroundSettings(
  root: HTMLElement,
  app: App,
  manager: BackgroundManager
): void {
  root.empty();
  new Setting(root).setName(t("background.global.title")).setHeading();
  root.createEl("p", { text: t("background.global.description") });

  const current = manager.getGlobal();
  const save = async (): Promise<void> => {
    try {
      await manager.setGlobal(current);
    } catch (error) {
      console.error("Wiki Builder: failed to save global background", error);
      new Notice(t("background.save.error"));
    }
  };

  new Setting(root)
    .setName(t("background.global.enabled"))
    .addToggle(toggle => toggle.setValue(current.enabled).onChange(value => {
      current.enabled = value;
      void save();
    }));

  renderBackgroundControls(root, app, current.options, options => {
    current.options = options;
    void save();
  });

  new Setting(root)
    .setName(t("background.global.reset"))
    .addButton(button => button
      .setButtonText(t("settings.colors.restore"))
      .onClick(async () => {
        current.enabled = false;
        current.options = { ...DEFAULT_BACKGROUND };
        await save();
        renderGlobalBackgroundSettings(root, app, manager);
      }));
}
