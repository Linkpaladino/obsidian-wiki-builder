import type { Plugin } from "obsidian";

import { en } from "./en";
import { ptBR } from "./pt-BR";

export type WikiBuilderLanguage = "en" | "pt-BR";
export type TranslationKey = keyof typeof en;

export const DEFAULT_LANGUAGE: WikiBuilderLanguage = "en";

const translations = { en, "pt-BR": ptBR };
let activeLanguage: WikiBuilderLanguage = DEFAULT_LANGUAGE;

export function isWikiBuilderLanguage(value: unknown): value is WikiBuilderLanguage {
  return value === "en" || value === "pt-BR";
}

export function t(key: TranslationKey): string {
  return translations[activeLanguage][key];
}

export class WikiBuilderLanguageManager {
  private language: WikiBuilderLanguage = DEFAULT_LANGUAGE;

  constructor(private readonly plugin: Plugin) {}

  private get filePath(): string {
    const directory = this.plugin.manifest.dir
      ?? `${this.plugin.app.vault.configDir}/plugins/${this.plugin.manifest.id}`;
    return `${directory}/language.json`;
  }

  get(): WikiBuilderLanguage {
    return this.language;
  }

  async load(): Promise<void> {
    try {
      if (await this.plugin.app.vault.adapter.exists(this.filePath)) {
        const data: unknown = JSON.parse(await this.plugin.app.vault.adapter.read(this.filePath));
        if (typeof data === "object" && data !== null && "language" in data) {
          const value = data.language;
          if (isWikiBuilderLanguage(value)) {
            this.language = value;
          }
        }
      }
    } catch (error) {
      console.error("Wiki Builder: failed to load language settings", error);
    }

    activeLanguage = this.language;
  }

  async update(language: WikiBuilderLanguage): Promise<void> {
    await this.plugin.app.vault.adapter.write(
      this.filePath,
      `${JSON.stringify({ language }, null, 2)}\n`
    );
    this.language = language;
    activeLanguage = language;
  }

  dispose(): void {
    activeLanguage = DEFAULT_LANGUAGE;
  }
}
