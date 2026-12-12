/** Tema exclusivo das galerias; não altera o tema das Infoboxes. */
export interface GalleryTheme {
  categorias: string;
  indicador: string;
  legendas: string;
  links: string;
}

export const DEFAULT_GALLERY_THEME: GalleryTheme = {
  categorias: "#b4c9ff",
  indicador: "#b4c9ff",
  legendas: "#adb8e1",
  links: "#70afff"
};

export const GALLERY_THEME_FIELDS = [
  ["categorias", "Nomes das categorias"],
  ["indicador", "Linha da categoria ativa"],
  ["legendas", "Legendas das imagens"],
  ["links", "Links das legendas"]
] as const;

export function validGalleryTheme(input?: Partial<GalleryTheme>): GalleryTheme {
  const valid = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
  return {
    categorias: valid(input?.categorias) ? input.categorias : DEFAULT_GALLERY_THEME.categorias,
    indicador: valid(input?.indicador) ? input.indicador : DEFAULT_GALLERY_THEME.indicador,
    legendas: valid(input?.legendas) ? input.legendas : DEFAULT_GALLERY_THEME.legendas,
    links: valid(input?.links) ? input.links : DEFAULT_GALLERY_THEME.links
  };
}
