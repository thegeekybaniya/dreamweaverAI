export interface FileMap {
  [path: string]: FileDirent;
}

export interface FileDirent {
  type: 'file' | 'folder';
  content?: string;
  isBinary?: boolean;
}

export interface WebsiteFile {
  path: string;
  content: string;
  type: 'html' | 'css' | 'js' | 'asset';
  language?: string;
}

export interface GeneratedWebsite {
  id: string;
  name: string;
  description: string;
  files: WebsiteFile[];
  template: string;
  createdAt: Date;
  updatedAt: Date;
  previewUrl?: string;
}

export interface FileHistory {
  originalContent: string;
  versions: Array<{
    content: string;
    timestamp: Date;
    id: string;
  }>;
}

export type WorkbenchViewType = 'code' | 'preview';
