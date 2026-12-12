import type {
  CharacterGalleryDocument,
  CharacterGroup,
  CharacterCard
} from "./characterGalleryTypes";

import { novoPersonagem } from "./characterGalleryTypes";

import {
  validCharacterGalleryTheme,
  type CharacterGalleryTheme
} from "./characterGalleryTheme";

const LIMITS = { zoom: [50, 250], pos: [0, 100] } as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function numberValue(value: string, min: number, max: number, fallback: number): number {
  const n = Number(value);
  return value.trim() && Number.isFinite(n) ? clamp(n, min, max) : fallback;
}

export function lerGaleriaPersonagens(source: string): CharacterGalleryDocument {
  const doc: CharacterGalleryDocument = { grupos: [] };
  const theme: Partial<CharacterGalleryTheme> = {};
  let grupo: CharacterGroup | undefined;
  let personagem: CharacterCard | undefined;
  for (const line of source.split(/\r?\n/)) {
    const value = line.trim();
    if (!value || value.startsWith("//"))
      continue;
    const color = /^@cor-(fundo|faixa|nome|borda|titulos):\s*(#[\da-f]{6})$/i.exec(value);
    if (color) {
      theme[color[1]!.toLowerCase() as keyof CharacterGalleryTheme] = color[2]!;
      continue;
    }
    const group = /^\[([^\]\r\n]+)\]$/.exec(value);
    if (group) {
      grupo = { nome: group[1]!.trim(), personagens: [] };
      doc.grupos.push(grupo);
      personagem = undefined;
      continue;
    }
    const groupLink = /^@link-grupo:\s*(.*)$/i.exec(value);
    if (groupLink) {
      if (grupo)
        grupo.link = groupLink[1]!.trim();
      continue;
    }
    const person = /^@personagem:\s*(.*)$/i.exec(value);
    if (person) {
      // Compatibilidade com blocos antigos sem cabeçalho de grupo.
      if (!grupo) {
        grupo = { nome: "Personagens", personagens: [] };
        doc.grupos.push(grupo);
      }
      personagem = novoPersonagem();
      personagem.nome = person[1]!.trim();
      grupo.personagens.push(personagem);
      continue;
    }
    if (!personagem)
      continue;
    const field = /^@(imagem|link|ajuste|zoom|posicao):\s*(.*)$/i.exec(value);
    if (!field)
      continue;
    const entry = field[2]!.trim();
    switch (field[1]!.toLowerCase()) {
      case "imagem":
        personagem.caminho = entry;
        break;
      case "link":
        personagem.link = entry;
        break;
      case "ajuste":
        personagem.ajuste = entry.toLowerCase() === "preencher" ? "preencher" : "conter";
        break;
      case "zoom":
        personagem.zoom = numberValue(entry, ...LIMITS.zoom, 100);
        break;
      case "posicao": {
        const xy = /^([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/.exec(entry);
        if (xy) {
          personagem.posX = numberValue(xy[1]!, ...LIMITS.pos, 50);
          personagem.posY = numberValue(xy[2]!, ...LIMITS.pos, 50);
        }
        break;
      }
    }
  }
  if (Object.keys(theme).length === 5)
    doc.temaIndividual = validCharacterGalleryTheme(theme);
  return doc;
}

function lineValue(input: string): string {
  return input.replace(/\r?\n/g, " ").trim();
}

export function gerarBlocoPersonagens(doc: CharacterGalleryDocument): string {
  const lines = ["```personagens"];
  if (doc.temaIndividual) {
    const theme = validCharacterGalleryTheme(doc.temaIndividual);
    for (const key of ["fundo", "faixa", "nome", "borda", "titulos"] as const)
      lines.push(`@cor-${key}: ${theme[key]}`);
  }
  for (const grupo of doc.grupos) {
    lines.push("", `[${lineValue(grupo.nome).replace(/[[\]]/g, "")}]`);
    if (grupo.link?.trim())
      lines.push(`@link-grupo: ${lineValue(grupo.link)}`);
    for (const personagem of grupo.personagens) {
      lines.push(`@personagem: ${lineValue(personagem.nome)}`);
      lines.push(`@imagem: ${lineValue(personagem.caminho)}`);
      if (personagem.link.trim())
        lines.push(`@link: ${lineValue(personagem.link)}`);
      if (personagem.ajuste !== "conter")
        lines.push("@ajuste: preencher");
      if (personagem.zoom !== 100)
        lines.push(`@zoom: ${clamp(personagem.zoom, ...LIMITS.zoom)}`);
      if (personagem.posX !== 50 || personagem.posY !== 50)
        lines.push(`@posicao: ${clamp(personagem.posX, ...LIMITS.pos)}, ${clamp(personagem.posY, ...LIMITS.pos)}`);
      lines.push("");
    }
  }
  lines.push("```");
  return lines.join("\n");
}
