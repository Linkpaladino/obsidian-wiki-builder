import {
  App,
  Setting,
  TFile
} from "obsidian";

import { ImagePickerModal } from "../infobox/ImagePickerModal";
import { t } from "../../i18n";

import {
  type BackgroundOptions,
  type BackgroundPosition,
  type BackgroundFit
} from "./backgroundTypes";

const MIN_BACKGROUND_LONG_SIDE = 1280;
const MIN_BACKGROUND_SHORT_SIDE = 720;

function recommendedResolution(width: number, height: number): boolean {
  return Math.max(width, height) >= MIN_BACKGROUND_LONG_SIDE &&
    Math.min(width, height) >= MIN_BACKGROUND_SHORT_SIDE;
}

function formatFileSize(size: number): string {
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(1)} MB`
    : `${(size / 1024).toFixed(1)} KB`;
}

export function renderBackgroundControls(
  root: HTMLElement,
  app: App,
  initial: BackgroundOptions,
  onChange: (options: BackgroundOptions) => void
): void {
  const options = { ...initial };
  const body = root.createDiv({ cls: "wb-background-controls" });

  function change(patch: Partial<BackgroundOptions>): void {
    Object.assign(options, patch);
    onChange({ ...options });
  }

  function slider(
    label: string,
    description: string,
    field: "opacity" | "blur" | "overlayOpacity",
    max: number,
    unit: string
  ): void {
    const setting = new Setting(body)
      .setName(label)
      .setDesc(`${description} (${options[field]}${unit})`);
    setting.addSlider(control => control
      .setLimits(0, max, 1)
      .setValue(options[field])
      .onChange(value => {
        setting.setDesc(`${description} (${value}${unit})`);
        change({ [field]: value });
      }));
  }

  function render(): void {
    body.empty();
    function imagePicker(field: "image" | "mobileImage", label: string): void {
      const file = app.vault.getAbstractFileByPath(options[field]);
      const selected = file instanceof TFile ? file : null;
      const setting = new Setting(body)
        .setName(label)
        .setDesc(options[field] || t("background.image.none"));
      setting.addButton(button => button
        .setButtonText(t("background.image.choose"))
        .onClick(() => new ImagePickerModal(app, picked => {
          change({ [field]: picked.path });
          render();
        }).open()));
      setting.addButton(button => button
        .setButtonText(t("background.image.remove"))
        .setDisabled(!options[field])
        .onClick(() => {
          change({ [field]: "" });
          render();
        }));

      if (field === "mobileImage") {
        body.createDiv({
          cls: "wb-background-image-details",
          text: t("background.image.mobile.description")
        });
      }

      const preview = body.createDiv({ cls: "wb-background-preview" });
      const details = body.createDiv({ cls: "wb-background-image-details" });
      details.createDiv({ text: t("background.image.resolution.minimum") });

      if (selected) {
        const img = preview.createEl("img", { attr: { alt: selected.basename } });
        img.addEventListener("load", () => {
          if (selected.extension.toLowerCase() === "svg") {
            details.createDiv({ text: t("background.image.resolution.vector") });
            return;
          }

          const width = img.naturalWidth;
          const height = img.naturalHeight;
          details.createDiv({ text: `${width} × ${height} px · ${formatFileSize(selected.stat.size)}` });
          if (!recommendedResolution(width, height)) {
            details.createDiv({
              cls: "wb-background-image-warning",
              text: t("background.image.resolution.warning")
            });
          }
        }, { once: true });
        img.addEventListener("error", () => {
          details.createDiv({
            cls: "wb-background-image-warning",
            text: t("background.image.resolution.unavailable")
          });
        }, { once: true });
        img.src = app.vault.getResourcePath(selected);
      } else {
        preview.createSpan({ text: t("background.image.none") });
      }
    }

    imagePicker("image", t("background.image"));
    imagePicker("mobileImage", t("background.image.mobile"));

    slider(t("background.opacity"), t("background.opacity.description"), "opacity", 100, "%");
    slider(t("background.blur"), t("background.blur.description"), "blur", 20, "px");
    slider(t("background.overlayOpacity"), t("background.overlayOpacity.description"), "overlayOpacity", 100, "%");

    new Setting(body)
      .setName(t("background.position"))
      .addDropdown(dropdown => dropdown
        .addOption("center", t("background.position.center"))
        .addOption("top", t("background.position.top"))
        .addOption("bottom", t("background.position.bottom"))
        .addOption("left", t("background.position.left"))
        .addOption("right", t("background.position.right"))
        .setValue(options.position)
        .onChange(value => change({ position: value as BackgroundPosition })));

    new Setting(body)
      .setName(t("background.fit"))
      .addDropdown(dropdown => dropdown
        .addOption("cover", t("background.fit.cover"))
        .addOption("contain", t("background.fit.contain"))
        .addOption("auto", t("background.fit.auto"))
        .setValue(options.fit)
        .onChange(value => change({ fit: value as BackgroundFit })));

    new Setting(body)
      .setName(t("background.repeat"))
      .setDesc(t("background.repeat.description"))
      .addToggle(toggle => toggle
        .setValue(options.repeat)
        .onChange(value => change({ repeat: value })));
  }

  render();
}
