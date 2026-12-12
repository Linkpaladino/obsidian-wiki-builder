export interface FloatingImageTheme {
  fundo: string;
  borda: string;
  legenda: string;
}

// A cor do fundo só é aplicada quando o fundo da imagem está ativado.
export const DEFAULT_FLOATING_IMAGE_THEME: FloatingImageTheme = {
  fundo: "#d6d6d6",
  borda: "#474758",
  legenda: "#b5dce0"
};

export const FLOATING_IMAGE_THEME_FIELDS = [
  ["fundo", "Cor do fundo (quando ativado)"],
  ["borda", "Cor da borda (quando ativada)"],
  ["legenda", "Cor da legenda"]
] as const;

export function validFloatingImageTheme(value?: Partial<FloatingImageTheme>): FloatingImageTheme {
  const valid = (candidate: unknown): candidate is string => typeof candidate === "string" && /^#[\da-fA-F]{6}$/.test(candidate);

  return {
    fundo: valid(value?.fundo) ? value.fundo : DEFAULT_FLOATING_IMAGE_THEME.fundo,
    borda: valid(value?.borda) ? value.borda : DEFAULT_FLOATING_IMAGE_THEME.borda,
    legenda: valid(value?.legenda) ? value.legenda : DEFAULT_FLOATING_IMAGE_THEME.legenda
  };
}
