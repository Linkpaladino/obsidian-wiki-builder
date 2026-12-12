import {
  App,
  Modal,
  Notice,
  Setting,
  TFile
} from "obsidian";

import { t, type TranslationKey } from "../i18n";

type BlockKind = "infobox" | "galeria" | "personagens" | "flutuante";

const BLOCK_NAMES: Record<BlockKind, TranslationKey> = {
  infobox: "shared.blocks.infobox",
  galeria: "shared.blocks.gallery",
  personagens: "shared.blocks.characters",
  flutuante: "shared.blocks.floating"
};

const MODAL_LABELS: Record<string, TranslationKey> = {
  Infobox: "shared.blocks.infobox",
  "Galeria de Arte": "shared.blocks.gallery",
  "Art Gallery": "shared.blocks.gallery",
  "Imagem Flutuante": "shared.blocks.floating",
  "Floating Image": "shared.blocks.floating",
  "Galeria de Personagens": "shared.blocks.characters",
  "Character Gallery": "shared.blocks.characters"
};

const blockLabel = (label: string): string => {
  const key = MODAL_LABELS[label];
  return key ? t(key) : label;
};

const withBlockName = (key: TranslationKey, block: string): string =>
  t(key).replace("{block}", block);

// Evita excluir o bloco errado quando há cópias idênticas na nota.
export async function deleteWikiBlock(
  app: App,
  file: TFile,
  kind: BlockKind,
  source: string
): Promise<boolean> {
  const normalize = (text: string): string => text.replace(/\r\n/g, "\n").trim();
  const expected = normalize(source);
  const openFence = new RegExp("^ {0,3}```\\s*" + kind + "\\s*$", "i");
  const closeFence = /^ {0,3}```\s*$/;
  const result: { state: "deleted" | "missing" | "ambiguous" } = { state: "missing" };

  try {
    await app.vault.process(file, content => {
      const separator = content.includes("\r\n") ? "\r\n" : "\n";
      const lines = content.split(/\r?\n/);
      const matches: { start: number; end: number }[] = [];

      for (let start = 0; start < lines.length; start++) {
        if (!openFence.test(lines[start] ?? "")) continue;
        for (let end = start + 1; end < lines.length; end++) {
          if (!closeFence.test(lines[end] ?? "")) continue;
          if (normalize(lines.slice(start + 1, end).join("\n")) === expected) {
            matches.push({ start, end });
          }
          start = end;
          break;
        }
      }

      if (matches.length === 0) {
        result.state = "missing";
        return content;
      }
      if (matches.length !== 1) {
        result.state = "ambiguous";
        return content;
      }
      const match = matches[0];
      if (!match) return content;
      lines.splice(match.start, match.end - match.start + 1);
      result.state = "deleted";
      return lines.join(separator);
    });
  } catch (error) {
    console.error("Wiki Builder: erro ao excluir bloco", error);
    new Notice(withBlockName("shared.delete.error", t(BLOCK_NAMES[kind])));
    return false;
  }

  if (result.state === "deleted") {
    new Notice(withBlockName("shared.delete.success", t(BLOCK_NAMES[kind])));
    return true;
  }
  new Notice(result.state === "ambiguous"
    ? t("shared.delete.ambiguous")
    : t("shared.delete.missing"));
  return false;
}

// A exclusão exige confirmação no modal.
export function confirmWikiBlockDeletion(
  app: App,
  label: string,
  onDelete: () => Promise<boolean>,
  onDeleted: () => void
): void {
  class ConfirmationModal extends Modal {
    private busy = false;

    onOpen(): void {
      this.setTitle(withBlockName("shared.delete.confirmTitle", label));
      this.contentEl.createEl("p", {
        text: t("shared.delete.confirmDescription")
      });
      new Setting(this.contentEl)
        .addButton(button => button.setButtonText(t("shared.delete.cancel")).onClick(() => this.close()))
        .addButton(button => button.setButtonText(withBlockName("shared.delete.action", label)).setWarning().onClick(async () => {
          if (this.busy) return;
          this.busy = true;
          button.setDisabled(true);
          try {
            const deleted = await onDelete();
            if (deleted) {
              this.close();
              onDeleted();
            }
          } catch (error) {
            console.error("Wiki Builder: erro ao confirmar exclusão", error);
            new Notice(withBlockName("shared.delete.error", label));
          } finally {
            this.busy = false;
            button.setDisabled(false);
          }
        }));
    }
  }
  new ConfirmationModal(app).open();
}

// Exibe a exclusão apenas em blocos já salvos.
export function addDeleteBlockButton(
  setting: Setting,
  app: App,
  label: string,
  onDelete: (() => Promise<boolean>) | undefined,
  onDeleted: () => void
): void {
  if (!onDelete) return;
  label = blockLabel(label);
  setting.setClass("wiki-builder-footer-with-delete")
    .addButton(button => button
      .setButtonText(withBlockName("shared.delete.action", label))
      .setWarning()
      .onClick(() => confirmWikiBlockDeletion(app, label, onDelete, onDeleted)));
}
