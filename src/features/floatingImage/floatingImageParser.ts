import type { FloatingImageDocument } from "./floatingImageTypes";

import {
  clampNumber,
  novaImagemFlutuante
} from "./floatingImageTypes";

import {
  validFloatingImageTheme,
  type FloatingImageTheme
} from "./floatingImageTheme";

export function lerImagemFlutuante(source: string): FloatingImageDocument {
  const doc = novaImagemFlutuante();
  const theme: Partial<FloatingImageTheme> = {};

  for (const raw of source.split(/\r?\n/)) {
    const match = /^@([\w-]+):\s*(.*)$/.exec(raw.trim());
    if (!match) continue;

    const key = (match[1] ?? "").toLowerCase();
    const value = (match[2] ?? "").trim();

    if (key === "imagem") doc.imagem = value;
    else if (key === "lado") doc.lado = value === "esquerda" ? "esquerda" : "direita";
    else if (key === "largura") doc.largura = clampNumber(Number(value), 120, 400, 150);
    else if (key === "espacamento") doc.espacamento = clampNumber(Number(value), 0, 40, 16);
    else if (key === "cantos") doc.cantos = clampNumber(Number(value), 0, 24, 4);
    else if (key === "fundo") doc.fundoAtivo = value === "sim";
    else if (key === "borda") doc.bordaAtiva = value !== "nao";
    else if (key === "legenda") doc.legenda = value;
    else if (key === "link-imagem") doc.linkImagem = value;
    else if (key === "cor-fundo" && /^#[\da-f]{6}$/i.test(value)) theme.fundo = value;
    else if (key === "cor-borda" && /^#[\da-f]{6}$/i.test(value)) theme.borda = value;
    else if (key === "cor-legenda" && /^#[\da-f]{6}$/i.test(value)) theme.legenda = value;
  }

  if (Object.keys(theme).length === 3) doc.temaIndividual = validFloatingImageTheme(theme);
  return doc;
}

export function gerarBlocoImagemFlutuante(doc: FloatingImageDocument): string {
  const safe = (text: string): string => text.replace(/\r?\n/g, " ").trim();
  const lines = [
    "```flutuante",
    `@imagem: ${safe(doc.imagem)}`,
    `@lado: ${doc.lado === "esquerda" ? "esquerda" : "direita"}`,
    `@largura: ${clampNumber(doc.largura, 120, 400, 150)}`,
    `@espacamento: ${clampNumber(doc.espacamento, 0, 40, 16)}`,
    `@cantos: ${clampNumber(doc.cantos, 0, 24, 4)}`,
    `@fundo: ${doc.fundoAtivo ? "sim" : "nao"}`,
    `@borda: ${doc.bordaAtiva ? "sim" : "nao"}`
  ];

  if (doc.legenda.trim()) lines.push(`@legenda: ${safe(doc.legenda)}`);
  if (doc.linkImagem.trim()) lines.push(`@link-imagem: ${safe(doc.linkImagem)}`);

  if (doc.temaIndividual) {
    const colors = validFloatingImageTheme(doc.temaIndividual);
    lines.push(`@cor-fundo: ${colors.fundo}`, `@cor-borda: ${colors.borda}`, `@cor-legenda: ${colors.legenda}`);
  }

  lines.push("```");
  return lines.join("\n");
}
