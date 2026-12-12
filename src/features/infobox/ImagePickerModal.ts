import {
  App,
  SuggestModal,
  TFile
} from "obsidian";

import { t } from "../../i18n";

export class ImagePickerModal extends SuggestModal<TFile> {
  constructor(app: App, private onSelectImage: (file: TFile) => void) {
    super(app);
    this.setPlaceholder(t("infobox.picker.search"));
  }

  getSuggestions(query: string): TFile[] {
    return this.app.vault.getFiles().filter(file =>
      /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name) &&
      file.path.toLowerCase().includes(query.toLowerCase())
    );
  }

  renderSuggestion(file: TFile, el: HTMLElement): void {
    el.createDiv({ text: file.name });
    el.createEl("small", {
      text: file.parent?.path || "/"
    });
  }

  onChooseSuggestion(file: TFile): void {
    this.onSelectImage(file);
  }
}
