import type { Plugin } from "obsidian";

import {
  DEFAULT_GALLERY_THEME,
  GALLERY_THEME_FIELDS,
  validGalleryTheme,
  type GalleryTheme
} from "../gallery/galleryTheme";

import {
  DEFAULT_CHARACTER_GALLERY_THEME,
  CHARACTER_GALLERY_THEME_FIELDS,
  validCharacterGalleryTheme,
  type CharacterGalleryTheme
} from "../characterGallery/characterGalleryTheme";

import {
  DEFAULT_FLOATING_IMAGE_THEME,
  FLOATING_IMAGE_THEME_FIELDS,
  validFloatingImageTheme,
  type FloatingImageTheme
} from "../floatingImage/floatingImageTheme";

import {
  DEFAULT_THEME,
  validTheme,
  type WikiTheme
} from "./themeDefinitions";

export class WikiThemeManager {
  private theme: WikiTheme = { ...DEFAULT_THEME };
  private galleryTheme: GalleryTheme = { ...DEFAULT_GALLERY_THEME };
  private characterTheme: CharacterGalleryTheme = { ...DEFAULT_CHARACTER_GALLERY_THEME };
  private floatingImageTheme: FloatingImageTheme = { ...DEFAULT_FLOATING_IMAGE_THEME };

  constructor(private readonly plugin: Plugin) { }

  async load(): Promise<void> {
    const data = await this.plugin.loadData() as {
      theme?: Partial<WikiTheme>;
      galleryTheme?: Partial<GalleryTheme>;
      characterGalleryTheme?: Partial<CharacterGalleryTheme>;
      floatingImageTheme?: Partial<FloatingImageTheme>;
    } | null;

    this.theme = validTheme(data?.theme);
    this.galleryTheme = validGalleryTheme(data?.galleryTheme);
    this.characterTheme = validCharacterGalleryTheme(data?.characterGalleryTheme);
    this.floatingImageTheme = validFloatingImageTheme(data?.floatingImageTheme);
    this.apply();
  }

  get(): WikiTheme {
    return { ...this.theme };
  }

  getGallery(): GalleryTheme {
    return { ...this.galleryTheme };
  }

  getCharacters(): CharacterGalleryTheme {
    return { ...this.characterTheme };
  }

  getFloatingImage(): FloatingImageTheme {
    return { ...this.floatingImageTheme };
  }

  async updateFloatingImage(patch: Partial<FloatingImageTheme>): Promise<void> {
    this.floatingImageTheme = validFloatingImageTheme({ ...this.floatingImageTheme, ...patch });
    this.apply();
    await this.persist();
  }

  async updateCharacters(patch: Partial<CharacterGalleryTheme>): Promise<void> {
    this.characterTheme = validCharacterGalleryTheme({ ...this.characterTheme, ...patch });
    this.apply();
    await this.persist();
  }

  async updateGallery(patch: Partial<GalleryTheme>): Promise<void> {
    this.galleryTheme = validGalleryTheme({ ...this.galleryTheme, ...patch });
    this.apply();
    await this.persist();
  }

  private async persist(): Promise<void> {
    await this.plugin.saveData({
      theme: this.theme,
      galleryTheme: this.galleryTheme,
      characterGalleryTheme: this.characterTheme,
      floatingImageTheme: this.floatingImageTheme
    });
  }

  async update(patch: Partial<WikiTheme>): Promise<void> {
    this.theme = validTheme({ ...this.theme, ...patch });
    this.apply();
    await this.persist();
  }

  apply(): void {
    for (const [key] of GALLERY_THEME_FIELDS) {
      document.body.style.setProperty(`--wiki-builder-gallery-global-${key}`, this.galleryTheme[key]);
    }
    for (const [key] of CHARACTER_GALLERY_THEME_FIELDS) {
      document.body.style.setProperty(`--wiki-builder-characters-global-${key}`, this.characterTheme[key]);
    }
    for (const [key] of FLOATING_IMAGE_THEME_FIELDS) {
      document.body.style.setProperty(`--wiki-builder-float-global-${key}`, this.floatingImageTheme[key]);
    }

    document.body.style.setProperty("--wiki-builder-global-main", this.theme.principal);
    document.body.style.setProperty("--wiki-builder-global-accent", this.theme.destaque);
    for (const key of ["nome", "titulos", "campos", "valores", "livreTitulos", "links"] as const) {
      document.body.style.setProperty(`--wiki-builder-global-${key}`, this.theme[key]);
    }
  }

  dispose(): void {
    for (const [key] of GALLERY_THEME_FIELDS) {
      document.body.style.removeProperty(`--wiki-builder-gallery-global-${key}`);
    }
    for (const [key] of CHARACTER_GALLERY_THEME_FIELDS) {
      document.body.style.removeProperty(`--wiki-builder-characters-global-${key}`);
    }
    for (const [key] of FLOATING_IMAGE_THEME_FIELDS) {
      document.body.style.removeProperty(`--wiki-builder-float-global-${key}`);
    }

    document.body.style.removeProperty("--wiki-builder-global-main");
    document.body.style.removeProperty("--wiki-builder-global-accent");
    for (const key of ["nome", "titulos", "campos", "valores", "livreTitulos", "links"] as const) {
      document.body.style.removeProperty(`--wiki-builder-global-${key}`);
    }
  }
}

let activeManager: WikiThemeManager | undefined;

export function setThemeManager(manager: WikiThemeManager | undefined): void {
  activeManager = manager;
}

export function getThemeManager(): WikiThemeManager | undefined {
  return activeManager;
}
