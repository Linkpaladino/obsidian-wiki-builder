import type { FloatingImageTheme } from "./floatingImageTheme";

export interface FloatingImageDocument {
  imagem: string;
  lado: "direita" | "esquerda";
  largura: number;
  espacamento: number;
  cantos: number;
  fundoAtivo: boolean;
  bordaAtiva: boolean;
  legenda: string;
  linkImagem: string;
  temaIndividual?: FloatingImageTheme;
}

export function novaImagemFlutuante(): FloatingImageDocument {
  return {
    imagem: "",
    lado: "direita",
    largura: 150,
    espacamento: 16,
    cantos: 4,
    fundoAtivo: false,
    bordaAtiva: true,
    legenda: "",
    linkImagem: ""
  };
}

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : fallback;
}
