# Wiki Builder

**Transforme suas notas do Obsidian em uma wiki personalizada para seus mundos e histórias.**

[English](./README.md) | **Português (Brasil)**

![Demonstração do Wiki Builder](./docs/images/wiki-builder-preview.gif)

O **Wiki Builder** é um plugin para o Obsidian que combina a flexibilidade das notas Markdown com os recursos visuais de uma wiki. Foi desenvolvido especialmente para criadores de mundos, mestres de RPG e escritores, mas também pode ser utilizado em enciclopédias, biografias e outras bases de conhecimento.

Crie painéis informativos, galerias de arte e de personagens, integre imagens ao texto e personalize o fundo de suas notas. Os editores interativos permitem configurar esses recursos sem escrever manualmente os blocos de código, com opções de personalização global e individual.

As cinco funcionalidades são renderizadas tanto no **Live Preview** quanto no **Reading Mode**. Os comandos de criação de componentes estão disponíveis no modo de edição, enquanto o fundo da nota também pode ser configurado no Reading Mode. O suporte a dispositivos móveis é experimental, com adaptações para telas menores.

## Features

| Funcionalidade | Descrição |
| --- | --- |
| [Infobox](#infobox) | Painéis informativos com imagens, seções, campos, links e conteúdos livres. |
| [Art Gallery](#art-gallery) | Coleções de imagens organizadas em categorias, com legendas e visualização ampliada. |
| [Character Gallery](#character-gallery) | Cartões de personagens organizados em grupos, com enquadramento individual e links. |
| [Floating Image](#floating-image) | Imagens integradas ao texto, com controle de posição, dimensões e aparência. |
| [Custom Background](#custom-background) | Fundos globais ou individuais, com ajustes de aparência e imagens específicas para desktop e mobile. |

**Outras seções:** [Customization](#customization) · [How to Use](#how-to-use) · [Installation](#installation) · [Credits and License](#credits-and-license)

## Infobox

Organize informações sobre personagens, criaturas, localidades, organizações ou objetos em um painel compacto, inspirado nas infoboxes das wikis tradicionais.

### Interactive Editor

Defina o nome da Infobox, selecione imagens do cofre, organize seções e campos e configure sua aparência e posição. O editor também permite modificar Infoboxes existentes sem recriá-las.

<p align="center">
  <img src="./docs/images/infobox-editor.png" width="700" alt="Editor interativo da Infobox">
</p>

### Image Gallery

Uma Infobox pode conter uma única imagem ou uma galeria interna com várias imagens, cada uma com seu próprio título. As abas permitem alternar entre retratos, versões ou formas de um personagem, com setas de navegação quando necessário. As imagens também podem ser ampliadas.

<p align="center">
  <img src="./docs/images/infobox-image-gallery.gif" width="540" alt="Navegação entre as imagens da Infobox">
</p>

### Sections and Fields

As seções são personalizáveis e podem conter campos com um ou múltiplos valores. Organize os campos e as seções com os controles de reordenação ou por arrastar e soltar. Os valores aceitam links internos e externos, e as seções podem ser recolhidas no Live Preview.

<p align="center">
  <img src="./docs/images/infobox-sections-fields.gif" width="700" alt="Organização das seções e dos campos da Infobox">
</p>

### Free-form Content

Além dos campos tradicionais, adicione blocos de títulos e textos que ocupam toda a largura da Infobox. Esses blocos podem representar descrições, habilidades, equipamentos ou citações e ser combinados com os demais campos dentro de uma mesma seção.

<table>
  <tr>
    <td align="center"><img src="./docs/images/infobox-free-content-editor.png" width="480" alt="Configuração dos blocos de conteúdo livre"></td>
    <td align="center"><img src="./docs/images/infobox-free-content-result.png" width="250" alt="Resultado do conteúdo livre na Infobox"></td>
  </tr>
  <tr>
    <td align="center"><b>Editor</b></td>
    <td align="center"><b>Resultado</b></td>
  </tr>
</table>

### Positioning and Customization

Em telas amplas, a Infobox pode ser posicionada à esquerda ou à direita, permitindo que o texto contorne sua estrutura no Live Preview e retorne à largura normal após seu término. Em telas pequenas, o layout se adapta ao espaço disponível.

**Escrevendo ao lado da Infobox:** no Live Preview, após inserir uma nova Infobox, o cursor fica inicialmente na linha abaixo dela. Comece a digitar nessa linha e o texto será reposicionado automaticamente ao lado do painel, quando houver espaço disponível. Dependendo do conteúdo e da disposição dos elementos, pode ser necessário pressionar `Enter` para inserir quebras de linha ou separar parágrafos e obter a organização desejada.

Cada Infobox pode seguir as cores globais do plugin ou utilizar uma combinação individual. É possível personalizar o cabeçalho, o destaque da galeria, o nome, os títulos das seções, os campos, os valores, os títulos dos conteúdos livres e os links.

<table>
  <tr>
    <td align="center"><img src="./docs/images/infobox-theme-default.png" width="250" alt="Infobox com cores padrão"></td>
    <td align="center"><img src="./docs/images/infobox-theme-gold.png" width="250" alt="Infobox com combinação dourada"></td>
    <td align="center"><img src="./docs/images/infobox-theme-crimson.png" width="250" alt="Infobox com combinação vermelho-carmesim"></td>
  </tr>
  <tr>
    <td align="center"><b>Default</b></td>
    <td align="center"><b>Royal Gold</b></td>
    <td align="center"><b>Crimson Red</b></td>
  </tr>
</table>

## Art Gallery

Reúna ilustrações, fotografias, mapas, tokens e outros conteúdos visuais em coleções organizadas por categorias, sem precisar criar uma galeria separada para cada conjunto de imagens.

### Interactive Editor and Categories

Selecione imagens do cofre, adicione categorias e legendas e organize as coleções com controles de reordenação ou por arrastar e soltar. As miniaturas ajudam a identificar os arquivos, e as categorias podem ser recolhidas durante a edição.

<p align="center">
  <img src="./docs/images/art-gallery-editor.png" width="700" alt="Editor da Galeria de Arte">
</p>

Cada categoria possui uma aba própria, permitindo navegar entre as coleções sem sair da nota.

<p align="center">
  <img src="./docs/images/feature-art-gallery.gif" width="700" alt="Navegação pelas categorias da Galeria de Arte">
</p>

### Image Preview

Clique em uma imagem para abri-la no visualizador integrado e observar seus detalhes sem alterar a organização da galeria.

<p align="center">
  <img src="./docs/images/art-gallery-image-preview.gif" width="700" alt="Visualização ampliada de uma obra da Galeria de Arte">
</p>

### Captions and Customization

As legendas podem apresentar títulos, datas, descrições, créditos de autoria e links internos ou externos. Também é possível personalizar individualmente as cores das categorias, do indicador da categoria ativa, das legendas e dos links.

<p align="center">
  <img src="./docs/images/art-gallery-caption-result.png" width="600" alt="Galeria com legenda vinculada a uma nota">
</p>

## Character Gallery

Apresente famílias, aliados, inimigos e membros de organizações em cartões organizados por grupos. Além da apresentação visual, a galeria permite vincular personagens e grupos a outras páginas da wiki.

<p align="center">
  <img src="./docs/images/feature-character-gallery.png" width="700" alt="Personagens organizados em grupos">
</p>

### Interactive Editor and Organization

Crie grupos, selecione os retratos e configure os nomes e links de cada personagem. Grupos e cartões podem ser reorganizados com controles direcionais ou por arrastar e soltar; os grupos também podem ser recolhidos durante a edição.

<p align="center">
  <img src="./docs/images/character-gallery-editor.png" width="700" alt="Editor da Galeria de Personagens">
</p>

### Image Framing

Ajuste o enquadramento de cada retrato com controles de zoom (50% a 250%) e posicionamento horizontal e vertical. A prévia é atualizada durante os ajustes, que não modificam a imagem original. É possível restaurar o enquadramento padrão a qualquer momento.

<p align="center">
  <img src="./docs/images/character-gallery-image-framing.gif" width="700" alt="Ajuste de zoom e posicionamento do retrato">
</p>

### Image Preview and Navigation

O clique no retrato abre a imagem ampliada, enquanto o clique em um nome vinculado abre a nota ou o endereço associado. Os títulos dos grupos também podem receber links, independentemente dos nomes exibidos.

<p align="center">
  <img src="./docs/images/character-gallery-navigation.gif" width="700" alt="Ampliação do retrato e navegação para uma nota vinculada">
</p>

### Individual Customization

Personalize as cores do fundo e das bordas dos cartões, da faixa dos nomes, dos nomes dos personagens e dos títulos dos grupos. Cada galeria pode ter sua própria identidade visual ou acompanhar as configurações globais.

## Floating Image

Integre imagens diretamente aos parágrafos da nota. Em telas amplas, as imagens podem ser posicionadas à esquerda ou à direita, e o texto contorna sua estrutura no Live Preview, retomando a largura normal após o término da imagem.

<p align="center">
  <img src="./docs/images/feature-floating-image.png" width="760" alt="Imagens flutuantes à esquerda e à direita integradas ao texto">
</p>

### Size and Appearance

O editor permite selecionar imagens do cofre e ajustar sua posição, aparência e dimensões:

- Largura: 120 a 400 pixels.
- Espaçamento em relação ao texto: 0 a 40 pixels.
- Arredondamento dos cantos: 0 a 24 pixels.
- Fundo e borda ativados ou desativados independentemente.

As cores do fundo, da borda e da legenda podem ser personalizadas individualmente, sem modificar o arquivo original. Isso permite, por exemplo, preservar a transparência de uma ilustração ou aplicar um fundo e uma moldura.

<table>
  <tr>
    <td align="center"><img src="./docs/images/floating-image-style-original.png" width="250" alt="Ilustração sem fundo ou borda"></td>
    <td align="center"><img src="./docs/images/floating-image-style-border.png" width="250" alt="Ilustração apenas com borda"></td>
    <td align="center"><img src="./docs/images/floating-image-style-background.png" width="250" alt="Ilustração com fundo e borda"></td>
  </tr>
  <tr>
    <td align="center"><b>Sem fundo e borda</b></td>
    <td align="center"><b>Apenas com borda</b></td>
    <td align="center"><b>Com fundo e borda</b></td>
  </tr>
</table>

### Captions, Links and Image Preview

Adicione legendas com títulos, descrições, créditos ou links internos e externos. Por padrão, clicar na imagem abre o visualizador integrado. Quando a imagem possui um link próprio, o clique abre o destino configurado em vez da ampliação.

Os links da imagem e da legenda são independentes, permitindo utilizar ambos para diferentes formas de interação.

<p align="center">
  <img src="./docs/images/floating-image-navigation.gif" width="700" alt="Ampliação de uma imagem flutuante e acesso a um link na legenda">
</p>

## Custom Background

Personalize o fundo da área de conteúdo das notas sem modificar o tema geral do Obsidian ou a estrutura do Markdown. Os fundos personalizados funcionam no Live Preview e no Reading Mode.

### Global Background

Nas configurações do Wiki Builder, ative o fundo global, escolha uma imagem do cofre e ajuste sua aparência. As notas que seguem as configurações globais compartilham automaticamente esse fundo, que pode ser alterado, desativado ou restaurado às configurações padrão.

<p align="center">
  <img src="./docs/images/background-global-settings.png" width="700" alt="Configuração do fundo global">
</p>

### Individual Background

O comando `Configure note background` permite escolher entre três modos para a nota atual:

- **Use global background:** acompanha o fundo global.
- **Use individual background:** utiliza uma imagem e configurações próprias.
- **No background in this note:** desativa o fundo da nota, mesmo quando o fundo global está ativo.

<p align="center">
  <img src="./docs/images/background-individual-demo.gif" width="800" alt="Alternância entre fundo global, individual e desativado">
</p>

### Appearance and Image Placement

Os fundos globais e individuais possuem os mesmos controles de aparência:

| Configuração | Opções |
| --- | --- |
| Opacidade da imagem | 0 a 100% |
| Desfoque | 0 a 20 px |
| Escurecimento | 0 a 100% |
| Posicionamento | Centro, superior, inferior, esquerda ou direita |
| Dimensionamento | Cover, Contain ou Auto |
| Repetição | Ativada ou desativada |

Esses ajustes ajudam a equilibrar a presença da imagem com a legibilidade do conteúdo.

<p align="center">
  <img src="./docs/images/background-appearance-editor.png" width="700" alt="Controles de aparência e posicionamento do fundo">
</p>

### Image Selection and Resolution

O seletor apresenta uma prévia da imagem e informações sobre sua resolução e tamanho. Recomenda-se uma resolução mínima de 1280 × 720 pixels para imagens horizontais ou 720 × 1280 pixels para imagens verticais.

Imagens menores geram um aviso informativo, mas podem ser utilizadas normalmente. Arquivos SVG não estão sujeitos à recomendação de resolução mínima em pixels.

### Desktop and Mobile Backgrounds

É possível escolher imagens de fundo diferentes para desktop e mobile, permitindo utilizar composições horizontais e verticais de acordo com o dispositivo. A imagem mobile é opcional; quando não configurada, o plugin utiliza a imagem de desktop.

<p align="center">
  <img src="./docs/images/background-desktop-mobile-editor.png" width="700" alt="Configuração de imagens distintas para desktop e mobile">
</p>

## Customization

Acesse as configurações do Wiki Builder no Obsidian para personalizar as cores globais de Infoboxes, Galerias de Arte, Galerias de Personagens e Imagens Flutuantes. Os seletores visuais e os campos hexadecimais permitem definir cores precisas; cada conjunto pode ser restaurado de maneira independente.

Por padrão, os componentes acompanham automaticamente as cores globais. Ao ativar **Use individual colors** no editor de um componente, ele passa a manter sua própria combinação. Desativar essa opção faz com que volte a acompanhar as configurações gerais.

### Language Support

A interface do plugin está disponível em inglês (EN) e português do Brasil (PT-BR). A alteração do idioma modifica os editores, comandos e configurações traduzidos, mas não o conteúdo das notas.

## How to Use

### Creating and Editing Components

1. Abra uma nota Markdown no Live Preview.
2. Posicione o cursor no local em que deseja inserir o componente.
3. Abra a paleta de comandos do Obsidian (`Ctrl + P` no Windows/Linux ou `Cmd + P` no macOS; no mobile, utilize a paleta pela interface do aplicativo).
4. Procure por Wiki Builder e selecione o comando desejado.
5. Configure o componente no editor interativo e salve.

| Comando (EN) | Função |
| --- | --- |
| `Create Infobox` | Cria uma Infobox. |
| `Create Gallery` | Cria uma Galeria de Arte. |
| `Create Character Gallery` | Cria uma Galeria de Personagens. |
| `Create Floating Image` | Insere uma Imagem Flutuante. |
| `Configure note background` | Configura o fundo da nota atual. |

Os comandos acompanham o idioma selecionado no plugin. Para modificar um componente existente, utilize o botão de edição disponível no próprio componente no Live Preview. Para configurar o fundo global, acesse as configurações do Wiki Builder; para o fundo individual, utilize o comando correspondente na nota desejada.

### Automatic Cursor Positioning

Ao criar uma Infobox, Galeria de Arte, Galeria de Personagens ou Imagem Flutuante, o Wiki Builder insere quebras de linha após o bloco de código do componente. Ao abrir uma nota no Live Preview, se o cursor estiver dentro de um desses blocos, o plugin o reposiciona automaticamente no início da linha seguinte. Caso o bloco esteja no final da nota e não exista uma linha posterior, o plugin cria uma. Isso permite que o componente seja renderizado sem que seja necessário mover o cursor manualmente para fora do bloco.

### Viewing Modes

| Modo | Comportamento |
| --- | --- |
| Live Preview | Renderiza as cinco funcionalidades e disponibiliza os cinco comandos na paleta de comandos. |
| Reading Mode | Renderiza as cinco funcionalidades. Apenas o comando de configuração do fundo da nota fica disponível na paleta de comandos do Wiki Builder. |
| Source Mode | Permite acessar diretamente o Markdown e os blocos de código, sem a renderização visual dos componentes. |

Os quatro comandos de criação de componentes são restritos ao modo de edição por decisão de projeto, evitando alterações acidentais no conteúdo da nota durante a leitura. O comando de configuração do fundo permanece disponível no Reading Mode por estar relacionado à aparência da nota.

Utilize o **Live Preview** para criar e editar componentes e qualquer um dos dois modos para navegar pela wiki.

### Managing Component Data

As Infoboxes, Galerias de Arte, Galerias de Personagens e Imagens Flutuantes armazenam sua configuração em blocos de código nas próprias notas Markdown. Embora esses blocos possam ser modificados manualmente no Source Mode, recomenda-se utilizar os editores interativos para evitar erros de sintaxe.

Ao desativar o Wiki Builder, esses quatro tipos de componentes permanecem nas notas Markdown como blocos de código, mas deixam de apresentar sua renderização visual personalizada até que o plugin seja reativado.

## Installation

### Requirements and Platform Support

- Obsidian 1.13.7 ou superior.
- Plugins da comunidade habilitados.
- Desktop: Windows, macOS e Linux.
- Mobile: suporte experimental.

O Wiki Builder possui adaptações de layout e dos editores para telas menores. As Infoboxes e imagens flutuantes podem ser centralizadas no fluxo da nota, as galerias se reorganizam conforme o espaço disponível e a galeria interna da Infobox possui suporte a gestos de navegação. Também é possível definir fundos específicos para dispositivos móveis.

> **Nota sobre mobile:** o suporte foi implementado e testado no modo de emulação mobile do Obsidian no desktop. Os testes em dispositivos físicos Android e iOS ainda estão pendentes. Por isso, a compatibilidade mobile é experimental e podem ocorrer limitações ou comportamentos diferentes dos observados no desktop.

Temas personalizados, snippets CSS e outros plugins que modificam a interface do Obsidian podem influenciar a aparência ou o comportamento dos componentes do Wiki Builder. Caso encontre algum problema de compatibilidade, reporte-o na seção [Issues](../../issues).

### Community Plugins

Após a aprovação do Wiki Builder no catálogo de plugins da comunidade do Obsidian:

1. Abra **Settings → Community plugins** e desative o Restricted Mode, caso esteja ativado.
2. Acesse **Browse** e procure por **Wiki Builder**.
3. Selecione **Install** e, em seguida, **Enable**.

### Manual Installation

1. Baixe `main.js`, `manifest.json` e `styles.css` de uma versão publicada na seção [Releases](../../releases) deste repositório.
2. Crie a pasta `wiki-builder` dentro da pasta de plugins do cofre (por padrão, `.obsidian/plugins/`).
3. Copie os três arquivos para a pasta criada.
4. Reinicie o Obsidian e habilite o Wiki Builder nas configurações de plugins da comunidade.

```text
Your Vault/
└── .obsidian/
    └── plugins/
        └── wiki-builder/
            ├── main.js
            ├── manifest.json
            └── styles.css
```

### Updating

As instalações pelo catálogo poderão ser atualizadas nas configurações do Obsidian. Para atualizações manuais, substitua os arquivos do plugin pelos da nova release, preservando os arquivos de configuração existentes, e reinicie o aplicativo.

Consulte a seção [Releases](../../releases) para acompanhar o histórico de versões, as notas de atualização e os downloads.

### Feedback and Bug Reports

Esta é a primeira versão pública do Wiki Builder (0.1.0). Embora o plugin tenha sido testado durante o desenvolvimento, alguns bugs ou comportamentos inesperados podem surgir em diferentes ambientes de uso.

Caso encontre algum problema, abra um relato na seção [Issues](../../issues) deste repositório. Sempre que possível, informe as versões do Obsidian e do Wiki Builder, a plataforma utilizada, o modo de visualização e os passos necessários para reproduzir o problema. Capturas de tela ou GIFs também podem ajudar na identificação da causa.

Os relatos e sugestões da comunidade são bem-vindos e ajudarão a orientar as correções e melhorias nas próximas atualizações.

## Credits and License

### Author and Acknowledgments

O Wiki Builder foi idealizado e desenvolvido por **Linkpaladino**.

Agradecimentos a **TRose (Trosses)**, autor do plugin [Reading View Full Range](https://github.com/Trosses/reading-view-full-range), cuja técnica de layout serviu de referência durante o desenvolvimento do Wiki Builder. Os avisos de copyright e a licença MIT do projeto original estão preservados em [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

### Art Credits

| Material | Autoria e fonte |
| --- | --- |
| Ilustrações de personagens e tokens | [oicaroh](https://oicaroh.itch.io/) — [Fantasy Character Portrait (FREE Asset Pack)](https://oicaroh.itch.io/medieval-fantasy-character-portraits). Uso pessoal e comercial permitido mediante atribuição. |
| Ilustrações de John Bauer | John Bauer (1882–1918). Obras originais em domínio público. [Wikimedia Commons](https://commons.wikimedia.org/wiki/John_Bauer). |
| Fotografias de fundo | Fotógrafos e colaboradores do [Pexels](https://www.pexels.com/), sob a [Pexels License](https://www.pexels.com/license/). |

Os materiais visuais das demonstrações não integram os arquivos de instalação do plugin e permanecem sujeitos às suas respectivas condições de uso.

### License

O código-fonte do Wiki Builder é disponibilizado sob a [MIT License](./LICENSE).

Copyright © 2026 Linkpaladino.

A licença MIT do projeto não se estende automaticamente aos materiais de terceiros utilizados na documentação.

### Disclaimer

O Wiki Builder é um projeto independente, sem vínculo oficial, afiliação ou endosso por parte do Obsidian.
