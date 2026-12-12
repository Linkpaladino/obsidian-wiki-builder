
import { Plugin } from "obsidian";
import { WikiThemeManager, setThemeManager } from "./features/infobox/theme";
import { registerInfobox } from "./features/infobox/registerInfobox";
import { registerGallery } from "./features/gallery/registerGallery";
import { registerCharacterGallery } from "./features/characterGallery/registerCharacterGallery";
import { registerFloatingImage } from "./features/floatingImage/registerFloatingImage";
import { registerLivePreviewCursor } from "./shared/livePreviewCursor";
import { registerLivePreviewLayout } from "./shared/livePreviewLayout";
import { registerStableFloatPreview } from "./shared/stableFloatPreview";
import { registerReadingViewLayout } from "./shared/readingViewLayout";
import { WikiBuilderLanguageManager } from "./i18n";
import { WikiBuilderSettingTab } from "./settings/WikiBuilderSettingTab";
import { BackgroundManager } from "./features/background/backgroundManager";
import { registerBackground } from "./features/background/registerBackground";

export default class WikiBuilderPlugin extends Plugin {
  private themeManager?: WikiThemeManager;
  private backgroundManager?: BackgroundManager;
  private languageManager?: WikiBuilderLanguageManager;
  async onload() {
    this.themeManager = new WikiThemeManager(this);
    await this.themeManager.load();
    setThemeManager(this.themeManager);

    this.languageManager = new WikiBuilderLanguageManager(this);
    await this.languageManager.load();

    this.backgroundManager = new BackgroundManager(this);
    await this.backgroundManager.load();
    this.addSettingTab(new WikiBuilderSettingTab(this, this.themeManager, this.languageManager, this.backgroundManager));
    registerBackground(this, this.backgroundManager);
    registerLivePreviewCursor(this);
    registerLivePreviewLayout(this);
    registerStableFloatPreview(this);
    registerReadingViewLayout(this);
    registerInfobox(this);
    registerGallery(this);
    registerCharacterGallery(this);
    registerFloatingImage(this);
  }

  onunload() {
    this.themeManager?.dispose();
    setThemeManager(undefined);
    this.languageManager?.dispose();
  }
}
