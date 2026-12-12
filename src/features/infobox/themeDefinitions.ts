export type WikiTheme = {
  principal: string;
  destaque: string;
  nome: string;
  titulos: string;
  campos: string;
  valores: string;
  livreTitulos: string;
  links: string;
};

export const DEFAULT_THEME: WikiTheme = {
  principal: "#245768",
  destaque: "#ffffff",
  nome: "#ffffff",
  titulos: "#ffffff",
  campos: "#ffffff",
  valores: "#80cbd3",
  livreTitulos: "#ffffff",
  links: "#70afff"
};

export const colorOk = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);

export function validTheme(input: Partial<WikiTheme> | undefined): WikiTheme {
  return {
    principal: colorOk(input?.principal) ? input.principal : DEFAULT_THEME.principal,
    destaque: colorOk(input?.destaque) ? input.destaque : DEFAULT_THEME.destaque,
    nome: colorOk(input?.nome) ? input.nome : DEFAULT_THEME.nome,
    titulos: colorOk(input?.titulos) ? input.titulos : DEFAULT_THEME.titulos,
    campos: colorOk(input?.campos) ? input.campos : DEFAULT_THEME.campos,
    valores: colorOk(input?.valores) ? input.valores : DEFAULT_THEME.valores,
    livreTitulos: colorOk(input?.livreTitulos) ? input.livreTitulos : DEFAULT_THEME.livreTitulos,
    links: colorOk(input?.links) ? input.links : DEFAULT_THEME.links
  };
}

export const THEME_TEXT_COLORS = [
  ["nome", "Nome da Infobox"],
  ["titulos", "Títulos das seções"],
  ["campos", "Nomes dos campos"],
  ["valores", "Valores e textos livres"],
  ["livreTitulos", "Títulos do conteúdo livre"],
  ["links", "Links internos e externos"]
] as const;
