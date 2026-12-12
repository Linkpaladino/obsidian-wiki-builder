import type {
  GalleryCategory,
  GalleryDocument,
  GalleryImage
} from "./galleryTypes";

import {
  validGalleryTheme,
  type GalleryTheme
} from "./galleryTheme";

// Formato do bloco: [Categoria], @imagem: caminho e @legenda: texto.
export function lerDocumentoGaleria(source: string): GalleryDocument {
  const documento: GalleryDocument = { categorias: [] };
  let categoria: GalleryCategory | undefined;
  let imagem: GalleryImage | undefined;
  const cores: Partial<GalleryTheme> = {};

  for (const raw of source.split(/\r?\n/)) {
    const linha = raw.trim();
    if (!linha || linha.startsWith("//")) continue;
    const cor = /^@cor-(categorias|indicador|legendas|links):\s*(#[0-9a-fA-F]{6})$/i.exec(linha);
    if (cor) {
      const chave = cor[1]?.toLowerCase() as keyof GalleryTheme;
      cores[chave] = cor[2] ?? "";
      continue;
    }

    const matchCategoria = /^\[([^\]\r\n]+)\]$/.exec(linha);
    if (matchCategoria) {
      categoria = { nome: (matchCategoria[1] ?? "").trim(), imagens: [] };
      documento.categorias.push(categoria);
      imagem = undefined;
      continue;
    }

    const matchImagem = /^@imagem:\s*(.+)$/i.exec(linha);
    if (matchImagem) {
      if (!categoria) {
        categoria = { nome: "Imagens", imagens: [] };
        documento.categorias.push(categoria);
      }
      imagem = { caminho: (matchImagem[1] ?? "").trim(), legenda: "" };
      categoria.imagens.push(imagem);
      continue;
    }

    const matchLegenda = /^@legenda:\s*(.*)$/i.exec(linha);
    if (matchLegenda && imagem) {
      imagem.legenda = matchLegenda[1] ?? "";
    }
  }

  if (Object.keys(cores).length === 4) documento.temaIndividual = validGalleryTheme(cores);
  return documento;
}

export function gerarBlocoGaleria(documento: GalleryDocument): string {
  const linhas = ["```galeria"];
  if (documento.temaIndividual) {
    const tema = validGalleryTheme(documento.temaIndividual);
    linhas.push(`@cor-categorias: ${tema.categorias}`);
    linhas.push(`@cor-indicador: ${tema.indicador}`);
    linhas.push(`@cor-legendas: ${tema.legendas}`);
    linhas.push(`@cor-links: ${tema.links}`);
  }
  for (const categoria of documento.categorias) {
    linhas.push("", `[${categoria.nome.replace(/[\]\r\n]/g, "").trim() || "Imagens"}]`);
    for (const imagem of categoria.imagens) {
      if (!imagem.caminho.trim()) continue;
      linhas.push(`@imagem: ${imagem.caminho.trim()}`);
      if (imagem.legenda.trim()) {
        linhas.push(`@legenda: ${imagem.legenda.replace(/\r?\n/g, " ")}`);
      }
      linhas.push("");
    }
  }
  linhas.push("```");
  return linhas.join("\n");
}
