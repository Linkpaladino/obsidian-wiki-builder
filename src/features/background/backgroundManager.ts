import {
  MarkdownView,
  Platform,
  TFile,
  type Plugin,
  type TAbstractFile
} from "obsidian";

import {
  DEFAULT_BACKGROUND,
  validBackground,
  type BackgroundOptions,
  type GlobalBackground,
  type NoteBackground
} from "./backgroundTypes";

type NoteOverride = { mode: "custom"; options: BackgroundOptions } | { mode: "off" };

type BackgroundData = {
  "global": GlobalBackground;
  notes: Record<string, NoteOverride>;
};

type BackgroundLayer = {
  host: HTMLElement;
  element: HTMLDivElement;
  image: HTMLDivElement;
  overlay: HTMLDivElement;
  observer: MutationObserver;
};

export class BackgroundManager {
  private data: BackgroundData = {
    global: { enabled: false, options: { ...DEFAULT_BACKGROUND } },
    notes: {}
  };
  private readonly layers = new Map<MarkdownView, BackgroundLayer>();
  private saveQueue: Promise<void> = Promise.resolve();
  private disposed = false;

  constructor(private readonly plugin: Plugin) { }

  private get storagePath(): string {
    const folder = this.plugin.manifest.dir
      ?? `${this.plugin.app.vault.configDir}/plugins/${this.plugin.manifest.id}`;
    return `${folder}/background.json`;
  }

  async load(): Promise<void> {
    try {
      const adapter = this.plugin.app.vault.adapter;
      if (await adapter.exists(this.storagePath)) {
        const raw: unknown = JSON.parse(await adapter.read(this.storagePath));
        if (raw && typeof raw === "object") {
          const data = raw as Partial<BackgroundData>;
          const global = data.global;
          this.data.global = {
            enabled: global?.enabled === true,
            options: validBackground(global?.options)
          };
          if (data.notes && typeof data.notes === "object") {
            for (const [path, entry] of Object.entries(data.notes)) {
              if (!path.toLowerCase().endsWith(".md") || !entry || typeof entry !== "object") continue;
              if (entry.mode === "off") this.data.notes[path] = { mode: "off" };
              if (entry.mode === "custom") {
                this.data.notes[path] = { mode: "custom", options: validBackground(entry.options) };
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Wiki Builder: failed to load backgrounds", error);
    }
  }

  register(): void {
    const workspace = this.plugin.app.workspace;
    const refresh = (): void => this.refresh();
    this.plugin.registerEvent(workspace.on("file-open", refresh));
    this.plugin.registerEvent(workspace.on("active-leaf-change", refresh));
    this.plugin.registerEvent(workspace.on("layout-change", refresh));
    this.plugin.registerEvent(this.plugin.app.vault.on("rename", (file, oldPath) => {
      void this.moveNotes(file, oldPath).catch(error => {
        console.error("Wiki Builder: failed to move note backgrounds", error);
      });
    }));
    this.plugin.registerEvent(this.plugin.app.vault.on("delete", file => {
      void this.removeNotes(file).catch(error => {
        console.error("Wiki Builder: failed to remove note backgrounds", error);
      });
    }));
    workspace.onLayoutReady(refresh);
    this.plugin.register(() => this.dispose());
  }

  getGlobal(): GlobalBackground {
    return { enabled: this.data.global.enabled, options: { ...this.data.global.options } };
  }

  getNote(path: string): NoteBackground {
    const entry = this.data.notes[path];
    if (entry?.mode === "custom") {
      return { mode: "custom", options: { ...entry.options } };
    }
    return {
      mode: entry?.mode === "off" ? "off" : "global",
      options: { ...this.data.global.options }
    };
  }

  async setGlobal(config: GlobalBackground): Promise<void> {
    this.data.global = {
      enabled: config.enabled === true,
      options: validBackground(config.options)
    };
    this.refresh();
    await this.persist();
  }

  async setNote(path: string, config: NoteBackground): Promise<void> {
    if (config.mode === "global") {
      delete this.data.notes[path];
    } else if (config.mode === "off") {
      this.data.notes[path] = { mode: "off" };
    } else {
      this.data.notes[path] = { mode: "custom", options: validBackground(config.options) };
    }
    this.refresh();
    await this.persist();
  }

  private async persist(): Promise<void> {
    const snapshot = `${JSON.stringify({ version: 1, ...this.data }, null, 2)}\n`;
    const task = this.saveQueue.catch(() => {}).then(() =>
      this.plugin.app.vault.adapter.write(this.storagePath, snapshot)
    );
    this.saveQueue = task;
    await task;
  }

  private async moveNotes(file: TAbstractFile, oldPath: string): Promise<void> {
    const relocate = (path: string): string =>
      path === oldPath || path.startsWith(`${oldPath}/`)
        ? `${file.path}${path.slice(oldPath.length)}`
        : path;

    const updated: Record<string, NoteOverride> = {};
    let changed = false;
    for (const [path, config] of Object.entries(this.data.notes)) {
      const nextPath = relocate(path);
      if (nextPath !== path) changed = true;
      if (config.mode === "custom") {
        for (const key of ["image", "mobileImage"] as const) {
          const nextImage = relocate(config.options[key]);
          if (nextImage !== config.options[key]) {
            config.options[key] = nextImage;
            changed = true;
          }
        }
      }
      updated[nextPath] = config;
    }
    for (const key of ["image", "mobileImage"] as const) {
      const globalImage = relocate(this.data.global.options[key]);
      if (globalImage !== this.data.global.options[key]) {
        this.data.global.options[key] = globalImage;
        changed = true;
      }
    }
    if (!changed) return;
    this.data.notes = updated;
    this.refresh();
    await this.persist();
  }

  private async removeNotes(file: TAbstractFile): Promise<void> {
    let changed = false;
    const removed = (path: string): boolean =>
      path === file.path || path.startsWith(`${file.path}/`);
    for (const [path, config] of Object.entries(this.data.notes)) {
      if (removed(path)) {
        delete this.data.notes[path];
        changed = true;
      } else if (config.mode === "custom") {
        for (const key of ["image", "mobileImage"] as const) {
          if (removed(config.options[key])) {
            config.options[key] = "";
            changed = true;
          }
        }
      }
    }
    for (const key of ["image", "mobileImage"] as const) {
      if (removed(this.data.global.options[key])) {
        this.data.global.options[key] = "";
        changed = true;
      }
    }
    if (changed) await this.persist();
    this.refresh();
  }

  private backgroundFor(file: TFile): BackgroundOptions | null {
    const note = this.data.notes[file.path];
    if (note?.mode === "off") return null;
    if (note?.mode === "custom") return note.options;
    return this.data.global.enabled ? this.data.global.options : null;
  }

  private removeLayer(view: MarkdownView): void {
    const layer = this.layers.get(view);
    if (!layer) return;
    layer.observer.disconnect();
    layer.element.remove();
    layer.host.classList.remove("wb-background-host");
    this.layers.delete(view);
  }

  private ensureLayer(view: MarkdownView): BackgroundLayer {
    const existing = this.layers.get(view);
    if (existing && existing.host === view.contentEl && existing.element.isConnected) return existing;
    this.removeLayer(view);

    const host = view.contentEl;
    const element = host.ownerDocument.createElement("div");
    const image = host.ownerDocument.createElement("div");
    const overlay = host.ownerDocument.createElement("div");
    element.className = "wb-background-layer";
    image.className = "wb-background-image";
    overlay.className = "wb-background-overlay";
    element.setAttribute("aria-hidden", "true");
    element.append(image, overlay);
    host.insertBefore(element, host.firstChild);
    host.classList.add("wb-background-host");

    // O Obsidian pode substituir o DOM do conteúdo ao alternar o modo da nota.
    const Observer = host.ownerDocument.defaultView?.MutationObserver ?? MutationObserver;
    const observer = new Observer(() => {
      if (!element.isConnected && !this.disposed) this.refresh();
    });
    observer.observe(host, { childList: true });

    const layer = { host, element, image, overlay, observer };
    this.layers.set(view, layer);
    return layer;
  }

  refresh(): void {
    if (this.disposed) return;
    const active = new Set<MarkdownView>();
    for (const leaf of this.plugin.app.workspace.getLeavesOfType("markdown")) {
      if (!(leaf.view instanceof MarkdownView)) continue;
      const view = leaf.view;
      active.add(view);
      const options = view.file ? this.backgroundFor(view.file) : null;
      const mobileFile = options?.mobileImage && Platform.isMobile
        ? this.plugin.app.vault.getAbstractFileByPath(options.mobileImage)
        : null;
      const desktopFile = options?.image
        ? this.plugin.app.vault.getAbstractFileByPath(options.image)
        : null;
      const imageFile = mobileFile instanceof TFile ? mobileFile : desktopFile;
      if (!options || !(imageFile instanceof TFile)) {
        this.removeLayer(view);
        continue;
      }
      const layer = this.ensureLayer(view);
      const resource = this.plugin.app.vault.getResourcePath(imageFile);
      layer.image.style.backgroundImage = `url(${JSON.stringify(resource)})`;
      layer.image.style.backgroundPosition = options.position;
      layer.image.style.backgroundSize = options.fit;
      layer.image.style.backgroundRepeat = options.repeat ? "repeat" : "no-repeat";
      layer.image.style.opacity = String(options.opacity / 100);
      layer.image.style.filter = `blur(${options.blur}px)`;
      layer.image.style.inset = `${options.blur * -2}px`;
      layer.overlay.style.opacity = String(options.overlayOpacity / 100);
    }
    for (const view of this.layers.keys()) {
      if (!active.has(view)) this.removeLayer(view);
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const view of this.layers.keys()) this.removeLayer(view);
  }
}
