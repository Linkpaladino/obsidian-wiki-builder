# Wiki Builder

**Turn your Obsidian notes into a custom wiki for your worlds and stories.**

**English** | [Português (Brasil)](./README.pt-BR.md)

![Wiki Builder demonstration](./docs/images/wiki-builder-preview.gif)

**Wiki Builder** is an Obsidian plugin that combines the flexibility of Markdown notes with the visual features of a wiki. Designed with worldbuilders, game masters, and writers in mind, it can also be used for encyclopedias, biographies, and other knowledge bases.

Create information panels, art and character galleries, integrate images into your text, and customize note backgrounds. Interactive editors let you configure these features without writing code blocks by hand, with both global and individual customization options.

All five features render in both **Live Preview** and **Reading Mode**. Component creation commands are available in the editing view, while note backgrounds can also be configured in Reading Mode. Mobile support is experimental, with layouts adapted for smaller screens.

## Features

| Feature | Description |
| --- | --- |
| [Infobox](#infobox) | Information panels with images, sections, fields, links, and free-form content. |
| [Art Gallery](#art-gallery) | Image collections organized into categories, with captions and full-size previews. |
| [Character Gallery](#character-gallery) | Character cards organized into groups, with individual image framing and links. |
| [Floating Image](#floating-image) | Images integrated into the text, with adjustable position, dimensions, and appearance. |
| [Custom Background](#custom-background) | Global or note-specific backgrounds, with appearance settings and separate desktop and mobile images. |

**Other sections:** [Customization](#customization) · [How to Use](#how-to-use) · [Installation](#installation) · [Credits and License](#credits-and-license)

## Infobox

Organize information about characters, creatures, locations, organizations, or items in a compact panel inspired by traditional wiki infoboxes.

### Interactive Editor

Set the Infobox name, select images from your vault, organize sections and fields, and configure its appearance and position. The editor also lets you update existing Infoboxes without recreating them.

<p align="center">
  <img src="./docs/images/infobox-editor.png" width="700" alt="Infobox interactive editor">
</p>

### Image Gallery

An Infobox can contain a single image or a built-in gallery with multiple images, each with its own title. Tabs let you switch between portraits, versions, or character forms, with navigation arrows when needed. Images can also be opened in a larger preview.

<p align="center">
  <img src="./docs/images/infobox-image-gallery.gif" width="540" alt="Navigating between Infobox images">
</p>

### Sections and Fields

Sections are customizable and can contain fields with one or multiple values. Organize fields and sections using reorder controls or drag and drop. Values support internal and external links, and sections can be collapsed in Live Preview.

<p align="center">
  <img src="./docs/images/infobox-sections-fields.gif" width="700" alt="Organizing Infobox sections and fields">
</p>

### Free-form Content

In addition to traditional fields, add full-width blocks of headings and text. These blocks can be used for descriptions, abilities, equipment, or quotations and can be combined with other fields within the same section.

<table>
  <tr>
    <td align="center"><img src="./docs/images/infobox-free-content-editor.png" width="480" alt="Configuring free-form content blocks"></td>
    <td align="center"><img src="./docs/images/infobox-free-content-result.png" width="250" alt="Free-form content rendered in an Infobox"></td>
  </tr>
  <tr>
    <td align="center"><b>Editor</b></td>
    <td align="center"><b>Result</b></td>
  </tr>
</table>

### Positioning and Customization

On wider screens, an Infobox can be positioned to the left or right, allowing text to wrap around it in Live Preview and return to its normal width below the panel. On smaller screens, the layout adapts to the available space.

**Writing alongside an Infobox:** In Live Preview, after inserting a new Infobox, the cursor starts on the line below it. Begin typing there and the text will automatically flow alongside the panel when the available space allows. Depending on the content and layout, you may need to press `Enter` to add line breaks or separate paragraphs and achieve the desired arrangement.

Each Infobox can follow the plugin's global colors or use its own color scheme. Customize the header, gallery accent, name, section headings, field labels, values, free-form headings, and links.

<table>
  <tr>
    <td align="center"><img src="./docs/images/infobox-theme-default.png" width="250" alt="Infobox with default colors"></td>
    <td align="center"><img src="./docs/images/infobox-theme-gold.png" width="250" alt="Infobox with a gold color scheme"></td>
    <td align="center"><img src="./docs/images/infobox-theme-crimson.png" width="250" alt="Infobox with a crimson color scheme"></td>
  </tr>
  <tr>
    <td align="center"><b>Default</b></td>
    <td align="center"><b>Royal Gold</b></td>
    <td align="center"><b>Crimson Red</b></td>
  </tr>
</table>

## Art Gallery

Bring illustrations, photographs, maps, tokens, and other visual content together in collections organized by category, without creating a separate gallery for each set of images.

### Interactive Editor and Categories

Select images from your vault, add categories and captions, and organize collections using reorder controls or drag and drop. Thumbnails help you identify files, and categories can be collapsed while editing.

<p align="center">
  <img src="./docs/images/art-gallery-editor.png" width="700" alt="Art Gallery editor">
</p>

Each category has its own tab, allowing you to browse collections without leaving the note.

<p align="center">
  <img src="./docs/images/feature-art-gallery.gif" width="700" alt="Browsing Art Gallery categories">
</p>

### Image Preview

Click an image to open it in the built-in viewer and inspect its details without changing the gallery layout.

<p align="center">
  <img src="./docs/images/art-gallery-image-preview.gif" width="700" alt="Opening an artwork in the Art Gallery image viewer">
</p>

### Captions and Customization

Captions can contain titles, dates, descriptions, artist credits, and internal or external links. You can also customize the colors of category tabs, the active category indicator, captions, and links for each gallery.

<p align="center">
  <img src="./docs/images/art-gallery-caption-result.png" width="600" alt="Art Gallery with a caption linking to another note">
</p>

## Character Gallery

Display families, allies, enemies, and members of organizations as character cards arranged into groups. In addition to their visual presentation, characters and groups can link to other pages in your wiki.

<p align="center">
  <img src="./docs/images/feature-character-gallery.png" width="700" alt="Character cards organized into groups">
</p>

### Interactive Editor and Organization

Create groups, select portraits, and configure character names and links. Groups and cards can be rearranged using directional controls or drag and drop. Groups can also be collapsed while editing.

<p align="center">
  <img src="./docs/images/character-gallery-editor.png" width="700" alt="Character Gallery editor">
</p>

### Image Framing

Adjust each portrait using zoom controls (50% to 250%) and horizontal and vertical positioning. The preview updates as you make adjustments, without modifying the original image. You can reset the framing at any time.

<p align="center">
  <img src="./docs/images/character-gallery-image-framing.gif" width="700" alt="Adjusting portrait zoom and positioning">
</p>

### Image Preview and Navigation

Click a portrait to open a larger image preview, or click a linked character name to open its associated note or URL. Group headings can also have their own links, independently of the names displayed.

<p align="center">
  <img src="./docs/images/character-gallery-navigation.gif" width="700" alt="Opening a portrait preview and navigating to a linked note">
</p>

### Individual Customization

Customize card backgrounds and borders, name strip backgrounds, character names, and group headings. Each gallery can have its own visual identity or follow the global settings.

## Floating Image

Integrate images directly into note paragraphs. On wider screens, images can be positioned to the left or right, allowing text to wrap around them in Live Preview and return to its normal width below the image.

<p align="center">
  <img src="./docs/images/feature-floating-image.png" width="760" alt="Left- and right-aligned floating images integrated into text">
</p>

### Size and Appearance

The editor lets you select images from your vault and adjust their position, appearance, and dimensions:

- Width: 120 to 400 pixels.
- Spacing between the image and text: 0 to 40 pixels.
- Corner radius: 0 to 24 pixels.
- Background and border can be enabled or disabled independently.

Background, border, and caption colors can be customized individually without modifying the original file. For example, you can preserve an illustration's transparency or add a background and frame.

<table>
  <tr>
    <td align="center"><img src="./docs/images/floating-image-style-original.png" width="250" alt="Illustration without a background or border"></td>
    <td align="center"><img src="./docs/images/floating-image-style-border.png" width="250" alt="Illustration with a border only"></td>
    <td align="center"><img src="./docs/images/floating-image-style-background.png" width="250" alt="Illustration with a background and border"></td>
  </tr>
  <tr>
    <td align="center"><b>Without background and border</b></td>
    <td align="center"><b>With border only</b></td>
    <td align="center"><b>With background and border</b></td>
  </tr>
</table>

### Captions, Links and Image Preview

Add captions with titles, descriptions, credits, or internal and external links. By default, clicking an image opens the built-in viewer. If the image has its own link, clicking it opens the configured destination instead.

Image and caption links are independent, allowing you to use both for different interactions.

<p align="center">
  <img src="./docs/images/floating-image-navigation.gif" width="700" alt="Opening a floating image preview and following a caption link">
</p>

## Custom Background

Customize the background of your notes' content area without changing the overall Obsidian theme or the Markdown structure. Custom backgrounds work in both Live Preview and Reading Mode.

### Global Background

In the Wiki Builder settings, enable the global background, select an image from your vault, and adjust its appearance. Notes that follow the global settings automatically share this background, which can be changed, disabled, or reset to its default settings.

<p align="center">
  <img src="./docs/images/background-global-settings.png" width="700" alt="Global background settings">
</p>

### Individual Background

The `Configure note background` command lets you choose between three modes for the current note:

- **Use global background:** follow the global background settings.
- **Use individual background:** use a separate image and appearance settings.
- **No background in this note:** disable the background for this note, even when the global background is enabled.

<p align="center">
  <img src="./docs/images/background-individual-demo.gif" width="800" alt="Switching between global, individual, and disabled backgrounds">
</p>

### Appearance and Image Placement

Global and individual backgrounds share the same appearance controls:

| Setting | Options |
| --- | --- |
| Image opacity | 0 to 100% |
| Blur | 0 to 20 px |
| Darkening | 0 to 100% |
| Position | Center, top, bottom, left, or right |
| Size | Cover, Contain, or Auto |
| Repeat | Enabled or disabled |

These settings help balance the visibility of the background image with the readability of the content.

<p align="center">
  <img src="./docs/images/background-appearance-editor.png" width="700" alt="Background appearance and positioning controls">
</p>

### Image Selection and Resolution

The image picker displays a preview along with resolution and file size information. A minimum resolution of 1280 × 720 pixels for landscape images or 720 × 1280 pixels for portrait images is recommended.

Smaller images trigger an informational warning but can still be used. SVG files are not subject to the minimum pixel resolution recommendation.

### Desktop and Mobile Backgrounds

Choose different background images for desktop and mobile to suit landscape and portrait layouts. The mobile image is optional; if none is selected, the plugin uses the desktop image.

<p align="center">
  <img src="./docs/images/background-desktop-mobile-editor.png" width="700" alt="Configuring separate desktop and mobile background images">
</p>

## Customization

Open the Wiki Builder settings in Obsidian to customize the global colors of Infoboxes, Art Galleries, Character Galleries, and Floating Images. Visual color pickers and hexadecimal input fields allow for precise adjustments, and each set of colors can be reset independently.

By default, components automatically follow the global colors. Enable **Use individual colors** in a component's editor to give it its own color scheme. Disabling this option makes the component follow the global settings again.

### Language Support

The plugin interface is available in English (EN) and Brazilian Portuguese (PT-BR). Changing the language updates translated editors, commands, and settings without modifying the contents of your notes.

## How to Use

### Creating and Editing Components

1. Open a Markdown note in Live Preview.
2. Place the cursor where you want to insert a component.
3. Open the Obsidian command palette (`Ctrl + P` on Windows/Linux or `Cmd + P` on macOS; on mobile, access it through the app interface).
4. Search for Wiki Builder and select the desired command.
5. Configure the component in the interactive editor and save.

| Command (EN) | Function |
| --- | --- |
| `Create Infobox` | Creates an Infobox. |
| `Create Gallery` | Creates an Art Gallery. |
| `Create Character Gallery` | Creates a Character Gallery. |
| `Create Floating Image` | Inserts a Floating Image. |
| `Configure note background` | Configures the current note's background. |

Command names follow the selected plugin language. To modify an existing component, use its edit button in Live Preview. Configure the global background in the Wiki Builder settings, or use the note background command for an individual note.

### Automatic Cursor Positioning

When creating an Infobox, Art Gallery, Character Gallery, or Floating Image, Wiki Builder inserts line breaks after the component's code block. When opening a note in Live Preview, if the cursor is inside one of these blocks, the plugin automatically moves it to the beginning of the following line. If the block is at the end of the note and there is no following line, the plugin creates one. This allows the component to render without requiring the user to manually move the cursor outside its code block.

### Viewing Modes

| Mode | Behavior |
| --- | --- |
| Live Preview | Renders all five features and provides access to all five commands in the command palette. |
| Reading Mode | Renders all five features. Only `Configure note background` is available among the Wiki Builder commands in the command palette. |
| Source Mode | Provides direct access to Markdown and component code blocks rather than their visual rendering. |

The four component creation commands are limited to the editing view by design, helping prevent accidental changes to note content while reading. The note background command remains available in Reading Mode because it controls the note's visual appearance.

Use **Live Preview** to create and edit components, and either Live Preview or Reading Mode to browse the finished wiki.

### Managing Component Data

Infoboxes, Art Galleries, Character Galleries, and Floating Images store their configuration in code blocks within Markdown notes. Although these blocks can be edited manually in Source Mode, using the interactive editors is recommended to avoid syntax errors.

If Wiki Builder is disabled, these four types of components remain in your Markdown notes as code blocks, but their custom visual rendering is no longer available until the plugin is enabled again.

## Installation

### Requirements and Platform Support

- Obsidian 1.13.7 or later.
- Community plugins enabled.
- Desktop: Windows, macOS, and Linux.
- Mobile: experimental support.

Wiki Builder adapts its layouts and editors to smaller screens. Infoboxes and floating images can be centered within the note flow, galleries reorganize to fit the available space, and the built-in Infobox gallery supports swipe navigation. Separate mobile background images can also be configured.

> **Mobile support:** mobile adaptations have been implemented and tested using Obsidian's desktop mobile emulation. Testing on physical Android and iOS devices is still pending. Mobile compatibility is therefore experimental, and some limitations or differences from the desktop experience may occur.

Custom themes, CSS snippets, and other plugins that modify the Obsidian interface may affect the appearance or behavior of Wiki Builder components. If you encounter a compatibility issue, please report it in the [Issues](../../issues) section.

### Community Plugins

Once Wiki Builder is approved for the Obsidian community plugin directory:

1. Open **Settings → Community plugins** and turn off Restricted Mode if it is enabled.
2. Open **Browse** and search for **Wiki Builder**.
3. Select **Install**, then **Enable**.

### Manual Installation

1. Download `main.js`, `manifest.json`, and `styles.css` from a published version in this repository's [Releases](../../releases) section.
2. Create a `wiki-builder` folder inside your vault's plugin folder (by default, `.obsidian/plugins/`).
3. Copy the three files into the new folder.
4. Restart Obsidian and enable Wiki Builder in the community plugin settings.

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

Once the plugin is listed in the community directory, installations from the directory can be updated through Obsidian's settings. For manual installations, replace the plugin files with those from the new release, preserving your existing configuration files, and restart the app.

See the [Releases](../../releases) section for version history, release notes, and downloads.

### Feedback and Bug Reports

This is the first public release of Wiki Builder (0.1.0). Although the plugin has been tested throughout development, bugs or unexpected behavior may still occur in different environments.

If you encounter an issue, please report it in this repository's [Issues](../../issues) section. Whenever possible, include your Obsidian and Wiki Builder versions, platform, viewing mode, and steps to reproduce the issue. Screenshots or GIFs can also help identify the cause.

Community feedback and suggestions are welcome and will help guide fixes and improvements in future updates.

## Credits and License

### Author and Acknowledgments

Wiki Builder was conceived and developed by **Linkpaladino**.

Special thanks to **TRose (Trosses)**, author of [Reading View Full Range](https://github.com/Trosses/reading-view-full-range), whose layout technique served as a reference during the development of Wiki Builder. The original project's copyright and MIT license notice are preserved in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

### Art Credits

| Material | Artist and source |
| --- | --- |
| Character illustrations and tokens | [oicaroh](https://oicaroh.itch.io/) — [Fantasy Character Portrait (FREE Asset Pack)](https://oicaroh.itch.io/medieval-fantasy-character-portraits). Personal and commercial use permitted with attribution. |
| John Bauer illustrations | John Bauer (1882–1918). Original works in the public domain. [Wikimedia Commons](https://commons.wikimedia.org/wiki/John_Bauer). |
| Background photographs | Photographers and contributors on [Pexels](https://www.pexels.com/), under the [Pexels License](https://www.pexels.com/license/). |

Visual materials used in the demonstrations are not included in the plugin installation files and remain subject to their respective terms of use.

### License

Wiki Builder's source code is released under the [MIT License](./LICENSE).

Copyright © 2026 Linkpaladino.

The project's MIT license does not automatically extend to third-party materials used in the documentation.

### Disclaimer

Wiki Builder is an independent project and is not officially associated with, affiliated with, or endorsed by Obsidian.
