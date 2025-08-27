import { makeAutoObservable, runInAction } from 'mobx';
import type { WorkbenchViewType } from '../../types/files';
import type { ActionAlert } from '../../types/actions';
import { filesStore } from './files';

class WorkbenchStore {
  showWorkbench = false;
  currentView: WorkbenchViewType = 'code';
  actionAlert: ActionAlert | null = null;
  isGenerating = false;

  constructor() {
    makeAutoObservable(this);
  }

  setShowWorkbench(show: boolean) {
    console.log(`🛠️ Workbench visibility: ${show}`);
    this.showWorkbench = show;
  }

  setCurrentView(view: WorkbenchViewType) {
    console.log(`👁️ Workbench view changed to: ${view}`);
    this.currentView = view;
  }

  setActionAlert(alert: ActionAlert | null) {
    this.actionAlert = alert;
  }

  clearAlert() {
    this.actionAlert = null;
  }

  setIsGenerating(generating: boolean) {
    this.isGenerating = generating;
  }

  // File Operations
  async createFile(path: string, content: string = '') {
    try {
      filesStore.createFile(path, content);
      return true;
    } catch (error) {
      console.error('Failed to create file:', error);
      this.setActionAlert({
        type: 'error',
        title: 'File Creation Failed',
        description: `Could not create file: ${path}`,
        source: 'editor',
      });
      return false;
    }
  }

  async updateFile(path: string, content: string) {
    try {
      filesStore.updateFile(path, content);
      return true;
    } catch (error) {
      console.error('Failed to update file:', error);
      this.setActionAlert({
        type: 'error',
        title: 'File Update Failed',
        description: `Could not update file: ${path}`,
        source: 'editor',
      });
      return false;
    }
  }

  async deleteFile(path: string) {
    try {
      filesStore.deleteFile(path);
      return true;
    } catch (error) {
      console.error('Failed to delete file:', error);
      this.setActionAlert({
        type: 'error',
        title: 'File Deletion Failed',
        description: `Could not delete file: ${path}`,
        source: 'editor',
      });
      return false;
    }
  }

  // Preview Management
  updatePreview() {
    if (this.currentView === 'preview') {
      // Trigger preview refresh
      this.refreshPreview();
    }
  }

  private refreshPreview() {
    // Implementation for refreshing the preview iframe
    const previewFrame = document.querySelector('#preview-iframe') as HTMLIFrameElement;
    if (previewFrame) {
      // Force reload the preview
      previewFrame.src = previewFrame.src;
    }
  }

  // Generation Management
  async generateWebsiteFromPrompt(prompt: string): Promise<boolean> {
    runInAction(() => {
      this.setIsGenerating(true);
      this.setShowWorkbench(true);
    });

    try {
      // This will be implemented when we add the LLM integration
      const response = await this.callLLMService(prompt);
      
      if (response.success && response.content) {
        // Parse and create files from LLM response
        await this.parseAndCreateFiles(response.content);
        
        runInAction(() => {
          this.setCurrentView('preview');
        });
        
        return true;
      } else {
        throw new Error(response.error || 'Generation failed');
      }
    } catch (error) {
      console.error('Website generation failed:', error);
      this.setActionAlert({
        type: 'error',
        title: 'Generation Failed',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        source: 'editor',
      });
      return false;
    } finally {
      runInAction(() => {
        this.setIsGenerating(false);
      });
    }
  }

  private async callLLMService(prompt: string): Promise<{ success: boolean; content?: string; error?: string }> {
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, content: data.content };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async parseAndCreateFiles(content: string) {
    // Parse LLM response for code blocks
    const htmlMatch = content.match(/```html\n([\s\S]*?)\n```/);
    const cssMatch = content.match(/```css\n([\s\S]*?)\n```/);
    const jsMatch = content.match(/```(?:javascript|js)\n([\s\S]*?)\n```/);

    if (htmlMatch) {
      await this.createFile('index.html', htmlMatch[1].trim());
    }

    if (cssMatch) {
      await this.createFile('style.css', cssMatch[1].trim());
    }

    if (jsMatch) {
      await this.createFile('script.js', jsMatch[1].trim());
    }

    // Create a simple website if no code blocks found
    if (!htmlMatch && !cssMatch && !jsMatch) {
      await this.createDefaultWebsite();
    }
  }

  private async createDefaultWebsite() {
    const defaultHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Website</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <main>
        <h1>Welcome to My Website</h1>
        <p>This is a simple website created with Dreamweaver AI.</p>
    </main>
    <script src="script.js"></script>
</body>
</html>`;

    const defaultCSS = `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: Arial, sans-serif;
    line-height: 1.6;
    color: #333;
    background-color: #f4f4f4;
}

main {
    max-width: 800px;
    margin: 2rem auto;
    padding: 2rem;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

h1 {
    color: #2c3e50;
    margin-bottom: 1rem;
}`;

    const defaultJS = `console.log('Website loaded successfully!');

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded');
});`;

    await this.createFile('index.html', defaultHTML);
    await this.createFile('style.css', defaultCSS);
    await this.createFile('script.js', defaultJS);
  }

  // Getters
  get hasFiles(): boolean {
    return filesStore.hasFiles;
  }

  get selectedFile(): string | null {
    return filesStore.selectedFile;
  }

  get files() {
    return filesStore.files;
  }
}

export const workbenchStore = new WorkbenchStore();
