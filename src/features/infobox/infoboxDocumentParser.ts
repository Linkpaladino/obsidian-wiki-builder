import { validTheme } from "./theme";

import {
  criarInfoboxVazia,
  type InfoboxDocument,
  type InfoboxField,
  type InfoboxSection
} from "./types";

/** Lê o formato Markdown atual e blocos legados sem seções. */
export function lerDocumentoInfobox(source: string): InfoboxDocument {
  const documento = criarInfoboxVazia();

  let secaoAtual: InfoboxSection | null = null;
  let secaoLegada: InfoboxSection | null = null;
  let campoAtual: InfoboxField | null = null;

  for (const linha of source.split(/\r?\n/)) {
    const texto = linha.trim();

    if (!texto)
      continue;
    // Preserva a ordem entre títulos e textos livres.
    if (/^\s+@titulo:/.test(linha) && campoAtual?.tipo === "livre") {
      const itens = campoAtual.livreItens ?? (campoAtual.livreItens = []);
      itens.push({ tipo: "titulo", texto: texto.slice(8).trim() });
      continue;
    }
    // Valores de lista usam linhas iniciadas por "-".
    if (/^\s+-\s+/.test(linha) && campoAtual) {
      const valor = texto.replace(/^-\s+/, "");
      if (!campoAtual.values) {
        campoAtual.values = campoAtual.value
          ? [campoAtual.value]
          : [];
      }
      campoAtual.values.push(valor);
      if (campoAtual.tipo === "livre")
        (campoAtual.livreItens ?? (campoAtual.livreItens = [])).push({ tipo: "texto", texto: valor });
      continue;
    }
    // Blocos livres podem conter títulos e valores na sequência.
    if (secaoAtual && texto.startsWith("@livre:")) {
      campoAtual = { tipo: "livre", label: texto.slice(7).trim(), value: "", values: [] };
      secaoAtual.fields.push(campoAtual);
      continue;
    }
    // A galeria usa " | " para permitir dois-pontos no título.
    if (!secaoAtual && texto.startsWith("@imagem:")) {
      const conteudo = texto.slice(8).trim();
      const separadorImagem = conteudo.indexOf(" | ");
      if (separadorImagem !== -1) {
        const titulo = conteudo.slice(0, separadorImagem).trim();
        const caminho = conteudo.slice(separadorImagem + 3).trim();
        if (caminho)
          documento.imagens?.push({ titulo, caminho });
      }
      campoAtual = null;
      continue;
    }
    const secao = texto.match(/^\[(.+)\]$/);
    if (secao) {
      secaoAtual = {
        title: secao[1]?.trim() ?? "",
        fields: []
      };
      documento.secoes.push(secaoAtual);
      campoAtual = null;
      continue;
    }
    const separador = texto.indexOf(":");
    if (separador === -1) {
      campoAtual = null;
      continue;
    }
    const chave = texto.slice(0, separador).trim();
    const valor = texto.slice(separador + 1).trim();
    if (!chave) {
      campoAtual = null;
      continue;
    }
    if (!secaoAtual && chave === "nome") {
      documento.nome = valor;
      campoAtual = null;
      continue;
    }
    if (!secaoAtual && chave === "posicao") {
      if (valor === "direita" || valor === "esquerda") {
        documento.posicao = valor;
      } else {
        // Posições antigas ou inválidas usam o padrão.
        documento.posicao = "direita";
      }
      campoAtual = null;
      continue;
    }
    if (!secaoAtual && chave === "tema-principal") {
      documento.temaIndividual = { ...validTheme(documento.temaIndividual), principal: valor };
      campoAtual = null;
      continue;
    }
    if (!secaoAtual && chave === "tema-destaque") {
      documento.temaIndividual = { ...validTheme(documento.temaIndividual), destaque: valor };
      campoAtual = null;
      continue;
    }
    const temaChaves = {
      "tema-nome": "nome",
      "tema-titulos": "titulos",
      "tema-campos": "campos",
      "tema-valores": "valores",
      "tema-livre-titulos": "livreTitulos",
      "tema-links": "links"
    } as const;
    if (!secaoAtual && chave in temaChaves) {
      const prop = temaChaves[chave as keyof typeof temaChaves];
      documento.temaIndividual = validTheme({ ...documento.temaIndividual, [prop]: valor });
      campoAtual = null;
      continue;
    }
    if (!secaoAtual && chave === "imagem") {
      documento.imagem = valor;
      campoAtual = null;
      continue;
    }
    // Campos sem seção são agrupados em "Identidade".
    if (!secaoAtual) {
      if (!secaoLegada) {
        secaoLegada = {
          title: "Identidade",
          fields: []
        };
        documento.secoes.push(secaoLegada);
      }
      campoAtual = {
        label: chave,
        value: valor
      };
      secaoLegada.fields.push(campoAtual);
      continue;
    }
    campoAtual = {
      label: chave,
      value: valor
    };
    secaoAtual.fields.push(campoAtual);
  }

  return documento;
}
/** Gera Markdown compatível com campos simples e listas de valores. */
export function gerarDocumentoInfobox(documento: InfoboxDocument): string {
  const linhas: string[] = [
    `nome: ${documento.nome}`,
    `imagem: ${documento.imagem}`,
    `posicao: ${documento.posicao ?? "direita"}`
  ];
  if (documento.temaIndividual) {
    const tema = validTheme(documento.temaIndividual);
    linhas.push(`tema-principal: ${tema.principal}`);
    linhas.push(`tema-destaque: ${tema.destaque}`);
    linhas.push(`tema-nome: ${tema.nome}`);
    linhas.push(`tema-titulos: ${tema.titulos}`);
    linhas.push(`tema-campos: ${tema.campos}`);
    linhas.push(`tema-valores: ${tema.valores}`);
    linhas.push(`tema-livre-titulos: ${tema.livreTitulos}`);
    linhas.push(`tema-links: ${tema.links}`);
  }
  for (const imagem of documento.imagens ?? []) {
    if (imagem.caminho.trim())
      linhas.push(`@imagem: ${imagem.titulo.replace(/\s*\|\s*/g, " - ")} | ${imagem.caminho}`);
  }
  for (const secao of documento.secoes) {
    linhas.push("");
    linhas.push(`[${secao.title}]`);
    for (const campo of secao.fields) {
      if (campo.tipo === "livre") {
        linhas.push(`@livre: ${campo.label}`);
        const valoresLivres = campo.values?.length ? campo.values : (campo.value ? [campo.value] : []);
        if (campo.livreItens) {
          for (const item of campo.livreItens) {
            linhas.push(item.tipo === "titulo" ? `  @titulo: ${item.texto}` : `  - ${item.texto}`);
          }
        } else {
          for (const valor of valoresLivres)
            linhas.push(`  - ${valor}`);
        }
        continue;
      }
      const valores = campo.values;
      if (valores && valores.length > 1) {
        linhas.push(`${campo.label}:`);
        for (const valor of valores) {
          linhas.push(`  - ${valor}`);
        }
      } else {
        const valor = valores?.[0] ?? campo.value;
        linhas.push(`${campo.label}: ${valor}`);
      }
    }
  }

  return linhas.join("\n");
}

export function gerarBlocoDocumentoInfobox(documento: InfoboxDocument): string {
  return [
    "```infobox",
    gerarDocumentoInfobox(documento),
    "```"
  ].join("\n");
}
