import { makeAutoObservable, runInAction } from 'mobx';
import type { FileMap, FileDirent, WebsiteFile, GeneratedWebsite } from '../../types/files';

class FilesStore {
  files: FileMap = {};
  selectedFile: string | null = null;
  currentWebsite: GeneratedWebsite | null = null;
  websites: GeneratedWebsite[] = [];

  constructor() {
    makeAutoObservable(this);
    this.loadWebsitesFromStorage();
  }

  // File Management
  createFile(path: string, content: string = '', type: 'file' | 'folder' = 'file') {
    console.log(`📂 Creating ${type}: ${path}`, { contentLength: content.length });
    
    this.files[path] = {
      type,
      content: type === 'file' ? content : undefined,
      isBinary: false,
    };
    
    if (type === 'file') {
      this.selectedFile = path;
      console.log(`📁 Selected file: ${path}`);
    }
    
    console.log('📊 Current files:', Object.keys(this.files));
  }

  updateFile(path: string, content: string) {
    const file = this.files[path];
    if (file && file.type === 'file') {
      file.content = content;
      this.updateCurrentWebsite();
    }
  }

  deleteFile(path: string) {
    delete this.files[path];
    if (this.selectedFile === path) {
      this.selectedFile = this.getNextAvailableFile();
    }
  }

  selectFile(path: string) {
    if (this.files[path]?.type === 'file') {
      this.selectedFile = path;
    }
  }

  getFile(path: string): FileDirent | undefined {
    return this.files[path];
  }

  getFileContent(path: string): string {
    return this.files[path]?.content || '';
  }

  private getNextAvailableFile(): string | null {
    const fileEntries = Object.entries(this.files).filter(([, dirent]) => dirent.type === 'file');
    return fileEntries.length > 0 ? fileEntries[0][0] : null;
  }

  // Website Management
  createWebsiteFromFiles(name: string, description: string): GeneratedWebsite {
    const websiteFiles: WebsiteFile[] = Object.entries(this.files)
      .filter(([, dirent]) => dirent.type === 'file' && dirent.content)
      .map(([path, dirent]) => ({
        path,
        content: dirent.content!,
        type: this.getFileType(path),
        language: this.getLanguageFromPath(path),
      }));

    const website: GeneratedWebsite = {
      id: crypto.randomUUID(),
      name,
      description,
      files: websiteFiles,
      template: 'custom',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    runInAction(() => {
      this.currentWebsite = website;
      this.websites.push(website);
    });

    this.saveWebsitesToStorage();
    return website;
  }

  loadWebsite(website: GeneratedWebsite) {
    runInAction(() => {
      this.currentWebsite = website;
      this.files = {};
      
      // Load website files into the file system
      website.files.forEach(file => {
        this.files[file.path] = {
          type: 'file',
          content: file.content,
          isBinary: false,
        };
      });

      // Select the first HTML file or any file
      const htmlFile = website.files.find(f => f.type === 'html');
      const firstFile = website.files[0];
      this.selectedFile = htmlFile?.path || firstFile?.path || null;
    });
  }

  private updateCurrentWebsite() {
    if (!this.currentWebsite) return;

    runInAction(() => {
      this.currentWebsite!.updatedAt = new Date();
      
      // Update website files from current file system
      this.currentWebsite!.files = Object.entries(this.files)
        .filter(([, dirent]) => dirent.type === 'file' && dirent.content)
        .map(([path, dirent]) => ({
          path,
          content: dirent.content!,
          type: this.getFileType(path),
          language: this.getLanguageFromPath(path),
        }));
    });

    this.saveWebsitesToStorage();
  }

  private getFileType(path: string): WebsiteFile['type'] {
    const ext = path.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'html':
      case 'htm':
        return 'html';
      case 'css':
        return 'css';
      case 'js':
      case 'mjs':
        return 'js';
      default:
        return 'asset';
    }
  }

  private getLanguageFromPath(path: string): string {
    const ext = path.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'html':
      case 'htm':
        return 'html';
      case 'css':
        return 'css';
      case 'js':
      case 'mjs':
        return 'javascript';
      case 'json':
        return 'json';
      case 'md':
        return 'markdown';
      default:
        return 'plaintext';
    }
  }

  // Storage Management
  private saveWebsitesToStorage() {
    try {
      const serializable = this.websites.map(website => ({
        ...website,
        createdAt: website.createdAt.toISOString(),
        updatedAt: website.updatedAt.toISOString(),
      }));
      localStorage.setItem('dreamweaver-websites', JSON.stringify(serializable));
    } catch (error) {
      console.error('Failed to save websites to storage:', error);
    }
  }

  private loadWebsitesFromStorage() {
    try {
      const stored = localStorage.getItem('dreamweaver-websites');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.websites = parsed.map((website: any) => ({
          ...website,
          createdAt: new Date(website.createdAt),
          updatedAt: new Date(website.updatedAt),
        }));
      }
    } catch (error) {
      console.error('Failed to load websites from storage:', error);
      this.websites = [];
    }
  }

  // Utility Methods
  get filesCount(): number {
    return Object.values(this.files).filter(dirent => dirent.type === 'file').length;
  }

  get selectedFileContent(): string {
    return this.selectedFile ? this.getFileContent(this.selectedFile) : '';
  }

  get hasFiles(): boolean {
    return this.filesCount > 0;
  }
}

export const filesStore = new FilesStore();
