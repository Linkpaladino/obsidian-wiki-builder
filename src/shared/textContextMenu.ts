import {
  App,
  Menu,
  Modal,
  Notice,
  Platform,
  Setting,
  SuggestModal,
  TFile
} from "obsidian";

import { t } from "../i18n";

type EditableText = HTMLInputElement | HTMLTextAreaElement;

// Permite inserir links Markdown ou definir destinos em campos separados.
export interface TextContextMenuOptions {
  allowLinkWithoutSelection?: boolean;
  onInternalLink?: (file: TFile) => void;
  onExternalLink?: (url: string) => void;
  onRemoveLink?: () => void;
  hasLink?: () => boolean;
  currentExternalLink?: () => string;
}

class WikiBuilderLinkPicker extends SuggestModal<TFile> {
  constructor(app: App, private readonly onPick: (file: TFile) => void) {
    super(app);
    this.setPlaceholder(t("shared.links.searchNote"));
  }

  getSuggestions(query: string): TFile[] {
    const q = query.trim().toLocaleLowerCase();
    return this.app.vault.getMarkdownFiles()
      .filter(file =>
        !q || file.basename.toLocaleLowerCase().includes(q) || file.path.toLocaleLowerCase().includes(q))
      .slice(0, 100);
  }

  renderSuggestion(file: TFile, el: HTMLElement): void {
    el.createDiv({ text: file.basename });
    el.createEl("small", { text: file.path });
  }

  onChooseSuggestion(file: TFile): void {
    this.onPick(file);
  }
}

class WikiBuilderExternalLinkModal extends Modal {
  constructor(
    app: App,
    private readonly onPick: (url: string) => void,
    private readonly initialUrl = ""
  ) {
    super(app);
  }

  onOpen(): void {
    this.setTitle(t("shared.links.externalTitle"));
    const root = this.contentEl;
    root.empty();
    let url = /^https?:\/\//i.test(this.initialUrl) ? this.initialUrl : "";
    const submit = () => {
      try {
        const parsed = new URL(url.trim());
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
          throw new Error("Protocolo inválido");
        this.onPick(parsed.href);
        this.close();
      } catch {
        new Notice(t("shared.links.invalidUrl"));
      }
    };
    new Setting(root).setName(t("shared.links.urlLabel")).addText(text => {
      text.setPlaceholder(t("shared.links.exampleUrl")).setValue(url).onChange(value => {
        url = value;
      });
      text.inputEl.focus();
      text.inputEl.addEventListener("keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          submit();
        }
      });
    });
    new Setting(root).addButton(button => button.setButtonText(t("shared.links.add")).setCta().onClick(submit));
  }
}

// Menu de contexto para campos de texto dos editores visuais.
export function attachTextContextMenu(input: EditableText, app: App, options: TextContextMenuOptions = {}): void {
  const openMenu = (anchor: HTMLElement | MouseEvent) => {
    // Guarda a seleção antes de o campo perder o foco.
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? start;
    const selected = input.value.slice(start, end);
    const hasSelection = end > start;
    const enableLink = Boolean(selected.trim()) || Boolean(options.allowLinkWithoutSelection &&
      (options.onInternalLink || options.onExternalLink ? input.value.trim() : true));
    const menu = new Menu();

    const replace = (text: string, from = start, to = end) => {
      input.setRangeText(text, from, to, "end");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    };

    menu.addItem(item => item.setTitle(t("shared.menu.cut")).setIcon("scissors").setDisabled(!hasSelection).onClick(async () => {
      try {
        await navigator.clipboard.writeText(selected);
        replace("");
      }
      catch {
        new Notice(t("shared.menu.clipboardError"));
      }
    }));
    menu.addItem(item => item.setTitle(t("shared.menu.copy")).setIcon("copy").setDisabled(!hasSelection).onClick(async () => {
      try {
        await navigator.clipboard.writeText(selected);
      } catch {
        new Notice(t("shared.menu.copyError"));
      }
    }));
    menu.addItem(item => item.setTitle(t("shared.menu.paste")).setIcon("clipboard-paste").onClick(async () => {
      try {
        replace(await navigator.clipboard.readText());
      } catch {
        new Notice(t("shared.menu.pasteError"));
      }
    }));
    menu.addSeparator();
    menu.addItem(item => item.setTitle(t("shared.menu.internalLink")).setIcon("link").setDisabled(!enableLink).onClick(() => {
      new WikiBuilderLinkPicker(app, file => {
        if (options.onInternalLink) {
          options.onInternalLink(file);
          return;
        }
        const target = app.metadataCache.fileToLinktext(file, "", true);
        const link = !selected.trim() || selected === file.basename || selected === target
          ? `[[${target}]]` : `[[${target}|${selected}]]`;
        replace(link);
      }).open();
    }));
    menu.addItem(item => item.setTitle(t("shared.menu.externalLink")).setIcon("external-link").setDisabled(!enableLink).onClick(() => {
      new WikiBuilderExternalLinkModal(app, url => {
        if (options.onExternalLink) {
          options.onExternalLink(url);
          return;
        }
        const label = (selected || "Site").replace(/\]/g, "\\]");
        replace(`[${label}](${url})`);
      }, options.currentExternalLink?.()).open();
    }));
    const removeLink = options.onRemoveLink;
    if (options.hasLink?.() && removeLink) {
      menu.addSeparator();
      menu.addItem(item => item.setTitle(t("shared.menu.removeLink")).setIcon("unlink").onClick(() => removeLink()));
    }

    if (anchor instanceof MouseEvent) menu.showAtMouseEvent(anchor);
    else {
      const rect = anchor.getBoundingClientRect();
      menu.showAtPosition({ x: rect.left, y: rect.bottom });
    }
  };

  input.addEventListener("contextmenu", event => {
    event.preventDefault();
    event.stopPropagation();
    openMenu(event as MouseEvent);
  });

  // Mantém o menu disponível para dispositivos móveis.
  if (Platform.isMobile) {
    const button = input.ownerDocument.createElement("button");
    button.type = "button";
    button.className = "wiki-builder-mobile-link-menu";
    button.setAttribute("aria-label", t("shared.menu.actions"));
    button.title = t("shared.menu.actions");
    button.textContent = "🔗";
    button.addEventListener("pointerdown", event => event.preventDefault());
    button.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      openMenu(button);
    });
    input.insertAdjacentElement("afterend", button);
  }
}
