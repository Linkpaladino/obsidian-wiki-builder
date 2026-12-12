import {
  App,
  TFile
} from "obsidian";

// Miniaturas temporárias do editor; os arquivos originais não são alterados.
export class GalleryThumbnailCache {
  private readonly urls = new Map<string, string>();
  private readonly pending = new Map<string, Promise<string>>();
  private readonly queue: Array<{
    file: TFile;
    key: string;
    resolve: (url: string) => void;
  }> = [];
  private processing = false;
  private disposed = false;

  constructor(private readonly app: App) {}

  get(file: TFile): Promise<string> {
    const original = this.app.vault.getResourcePath(file);
    // GIFs permanecem animados, e SVGs continuam vetoriais.
    if (!/^(png|jpe?g|webp|bmp|avif)$/i.test(file.extension)
      || typeof createImageBitmap !== "function") {
      return Promise.resolve(original);
    }

    const key = `${file.path}\u0000${file.stat.mtime}\u0000${file.stat.size}`;
    const cached = this.urls.get(key);
    if (cached) return Promise.resolve(cached);
    if (this.disposed) return Promise.resolve(original);
    const existing = this.pending.get(key);
    if (existing) return existing;

    const promise = new Promise<string>(resolve => {
      this.queue.push({ file, key, resolve });
    });
    this.pending.set(key, promise);
    void this.processQueue();
    return promise;
  }

  /** Limita a uma conversão por vez para não sobrecarregar a rolagem. */
  private async processQueue(): Promise<void> {
    if (this.processing || this.disposed) return;
    this.processing = true;
    try {
      while (this.queue.length && !this.disposed) {
        const item = this.queue.shift();
        if (!item) break;
        let url = this.app.vault.getResourcePath(item.file);
        try {
          const optimized = await this.makeThumbnail(item.file);
          if (optimized && !this.disposed) {
            url = URL.createObjectURL(optimized);
            this.urls.set(item.key, url);
          }
        } catch (error) {
          // Formato não suportado ou imagem inválida: mantém a prévia antiga.
          console.debug("Wiki Builder: miniatura otimizada indisponível", item.file.path, error);
        } finally {
          this.pending.delete(item.key);
          item.resolve(url);
        }
        // Permite que o navegador processe a entrada e a rolagem entre imagens.
        await new Promise<void>(resolve => window.setTimeout(resolve, 0));
      }
    } finally {
      this.processing = false;
    }
  }

  private async makeThumbnail(file: TFile): Promise<Blob | null> {
    const source = new Blob([await this.app.vault.readBinary(file)]);
    if (this.disposed) return null;

    // Decodifica a imagem em tamanho reduzido, mantendo a proporção.
    const bitmap = await createImageBitmap(source, {
      resizeWidth: 240,
      resizeQuality: "medium"
    });
    try {
      if (this.disposed) return null;
      const scale = Math.min(1, 240 / bitmap.width, 300 / bitmap.height);
      const canvas = createEl("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) return null;
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob | null>(resolve => {
        canvas.toBlob(resolve, "image/webp", 0.82);
      });
    } finally {
      bitmap.close();
    }
  }

  dispose(): void {
    this.disposed = true;
    this.queue.splice(0).forEach(item => {
      this.pending.delete(item.key);
      item.resolve("");
    });
    this.urls.forEach(url => URL.revokeObjectURL(url));
    this.urls.clear();
  }
}
