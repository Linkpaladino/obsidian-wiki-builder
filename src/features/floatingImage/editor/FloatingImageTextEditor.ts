import { t } from "../../../i18n";
import { attachTextContextMenu } from "../../../shared/textContextMenu";

import {
  App,
  Setting,
  SuggestModal,
  TFile
} from "obsidian";

import type { FloatingImageDocument } from "../floatingImageTypes";

class FloatingLinkPicker extends SuggestModal<TFile> {
  constructor(app: App, private readonly onPick: (file: TFile) => void) {
    super(app);
    this.setPlaceholder(t("floating.linkPicker.search"));
  }

  getSuggestions(query: string): TFile[] {
    const q = query.trim().toLowerCase();
    return this.app.vault.getMarkdownFiles().filter(file => file.path.toLowerCase().includes(q)).slice(0, 100);
  }

  renderSuggestion(file: TFile, el: HTMLElement): void {
    el.createDiv({ text: file.basename });
    el.createEl("small", { text: file.path });
  }

  onChooseSuggestion(file: TFile): void {
    this.onPick(file);
  }
}

export function renderFloatingImageTextEditor(
  root: HTMLElement,
  app: App,
  documento: FloatingImageDocument,
  refresh: () => void
): void {
  const text = root.createDiv({ cls: "wiki-builder-float-editor-section" });
  text.createEl("h3", { text: t("floating.caption.title") });
  const caption = new Setting(text)
    .setName(t("floating.caption.label"))
    .setDesc(t("floating.caption.description"));
  caption.settingEl.addClass("wiki-builder-float-editor-caption-setting");

  caption.addTextArea(input => {
    input.setPlaceholder(t("floating.caption.placeholder"))
      .setValue(documento.legenda)
      .onChange(value => {
        documento.legenda = value;
      });
    attachTextContextMenu(input.inputEl, app);
  });

  const imageLink = new Setting(text)
    .setName(t("floating.link.behavior"))
    .setDesc(t("floating.link.description"));

  imageLink.addText(input => {
    input.setPlaceholder(t("floating.link.placeholder"))
      .setValue(documento.linkImagem)
      .onChange(value => {
        documento.linkImagem = value;
      });
    attachTextContextMenu(input.inputEl, app, {
      allowLinkWithoutSelection: true,
      onInternalLink: file => {
        documento.linkImagem = `[[${file.path}]]`;
        refresh();
      },
      onExternalLink: url => {
        documento.linkImagem = url;
        refresh();
      },
      hasLink: () => Boolean(documento.linkImagem.trim()),
      onRemoveLink: () => {
        documento.linkImagem = "";
        refresh();
      },
      currentExternalLink: () => documento.linkImagem
    });
  });

  imageLink.addButton(button => button.setButtonText(t("floating.link.pickNote")).onClick(() => {
    new FloatingLinkPicker(app, file => {
      documento.linkImagem = `[[${file.path}]]`;
      refresh();
    }).open();
  }));
}
