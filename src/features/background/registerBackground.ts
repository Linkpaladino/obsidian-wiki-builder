import {
  MarkdownView,
  Notice,
  type Plugin
} from "obsidian";

import { t } from "../../i18n";
import { BackgroundNoteModal } from "./backgroundNoteModal";
import type { BackgroundManager } from "./backgroundManager";

export function registerBackground(plugin: Plugin, manager: BackgroundManager): void {
  manager.register();
  plugin.addCommand({
    id: "configurar-fundo-da-nota",
    name: t("background.command.note"),
    callback: () => {
      const view = plugin.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view?.file) {
        new Notice(t("background.note.openNote"));
        return;
      }
      new BackgroundNoteModal(plugin.app, manager, view.file).open();
    }
  });
}
