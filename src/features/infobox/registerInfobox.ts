import {
  MarkdownView,
  Notice,
  Plugin
} from "obsidian";
import {
  lerDocumentoInfobox,
  gerarBlocoDocumentoInfobox
} from "./infoboxDocumentParser";

import { t } from "../../i18n";

import { InfoboxDocumentModal } from "./editor/InfoboxDocumentModal";
import { renderInfobox } from "./infoboxRenderer";
import { editarInfobox } from "./infoboxService";

export function registerInfobox(plugin: Plugin): void {
  plugin.registerMarkdownCodeBlockProcessor("infobox", (source, el, ctx) => {
    const documento = lerDocumentoInfobox(source);
    renderInfobox({
      app: plugin.app,
      container: el,
      dados: documento,
      sourcePath: ctx.sourcePath,
      onEdit: () => {
        editarInfobox(plugin.app, ctx, el, source, documento);
      }
    });
  });

  plugin.addCommand({
    id: "criar-infobox",
    name: t("infobox.command.create"),
    editorCallback: editor => {
      new InfoboxDocumentModal(plugin.app, async (documento) => {
        editor.replaceSelection(gerarBlocoDocumentoInfobox(documento) + "\n\n");
        return true;
      }).open();
    }
  });

  plugin.addRibbonIcon("layout-template", "Wiki Builder", () => {
    const view = plugin.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view) {
      new Notice(t("infobox.notice.openNote"));
      return;
    }
    new InfoboxDocumentModal(plugin.app, async (documento) => {
      view.editor.replaceSelection(gerarBlocoDocumentoInfobox(documento) + "\n\n");
      return true;
    }).open();
  });
}
