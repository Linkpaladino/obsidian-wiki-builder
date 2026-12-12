import type { GalleryTheme } from "./galleryTheme";

export interface GalleryImage {
  caminho: string;
  legenda: string;
}

export interface GalleryCategory {
  nome: string;
  imagens: GalleryImage[];
}

export interface GalleryDocument {
  temaIndividual?: GalleryTheme;
  categorias: GalleryCategory[];
}
