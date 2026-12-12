/** Cores exclusivas da Galeria de Personagens. */
export interface CharacterGalleryTheme {
  fundo: string;
  faixa: string;
  nome: string;
  borda: string;
  titulos: string;
}

export const DEFAULT_CHARACTER_GALLERY_THEME: CharacterGalleryTheme = {
  fundo: "#bdbdbd",
  faixa: "#101010",
  nome: "#a6dde3",
  borda: "#438ea8",
  titulos: "#b5dce0"
};

export const CHARACTER_GALLERY_THEME_FIELDS = [
  ["fundo", "Fundo dos cartões"],
  ["faixa", "Faixa atrás do nome"],
  ["nome", "Texto do personagem"],
  ["borda", "Borda dos cartões"],
  ["titulos", "Títulos dos grupos"]
] as const;

export function validCharacterGalleryTheme(input?: Partial<CharacterGalleryTheme>): CharacterGalleryTheme {
  const valid = (value: unknown): value is string => typeof value === "string" && /^#[\da-fA-F]{6}$/.test(value);
  return {
    fundo: valid(input?.fundo) ? input.fundo : DEFAULT_CHARACTER_GALLERY_THEME.fundo,
    faixa: valid(input?.faixa) ? input.faixa : DEFAULT_CHARACTER_GALLERY_THEME.faixa,
    nome: valid(input?.nome) ? input.nome : DEFAULT_CHARACTER_GALLERY_THEME.nome,
    borda: valid(input?.borda) ? input.borda : DEFAULT_CHARACTER_GALLERY_THEME.borda,
    titulos: valid(input?.titulos) ? input.titulos : DEFAULT_CHARACTER_GALLERY_THEME.titulos
  };
}
