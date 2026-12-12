/** Campos tradicionais e blocos de conteúdo livre. */
export type InfoboxField = {
  /** Ausente ou "campo" = campo tradicional; "livre" = conteúdo em largura total. */
  tipo?: "campo" | "livre";
  label: string;
  value: string;
  values?: string[];
  /** Sequência ordenada de títulos e textos para conteúdo livre. */
  livreItens?: {
    tipo: "titulo" | "texto";
    texto: string;
  }[];
};

export type InfoboxSection = {
  title: string;
  fields: InfoboxField[];
};

export type InfoboxPosition = "direita" | "esquerda";

export type InfoboxImage = {
  titulo: string;
  caminho: string;
};

export type InfoboxDocument = {
  imagens?: InfoboxImage[];
  temaIndividual?: import("./theme").WikiTheme;
  posicao?: InfoboxPosition;
  nome: string;
  imagem: string;
  secoes: InfoboxSection[];
};

export function criarInfoboxVazia(): InfoboxDocument {
  return {
    nome: "",
    imagem: "",
    imagens: [],
    posicao: "direita",
    secoes: []
  };
}
