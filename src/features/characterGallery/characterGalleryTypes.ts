import type { CharacterGalleryTheme } from "./characterGalleryTheme";

export type CharacterFit = "conter" | "preencher";

export interface CharacterCard {
  nome: string;
  caminho: string;
  /** Caminho de nota ([[Nota]] ou Nota) ou URL https://... */
  link: string;
  ajuste: CharacterFit;
  zoom: number;
  posX: number;
  posY: number;
}

export interface CharacterGroup {
  nome: string;
  /** Destino opcional do título do grupo: nota interna ou URL externa. */
  link?: string;
  personagens: CharacterCard[];
}

export interface CharacterGalleryDocument {
  temaIndividual?: CharacterGalleryTheme;
  grupos: CharacterGroup[];
}

export function novoPersonagem(): CharacterCard {
  return { nome: "", caminho: "", link: "", ajuste: "conter", zoom: 100, posX: 50, posY: 50 };
}
