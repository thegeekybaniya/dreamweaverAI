import { makeAutoObservable, runInAction } from 'mobx';
import type { Message, ChatState } from '../../types/chat';
import { filesStore } from './files';
import { filesToArtifacts, generateArtifactId, hasModifiedFiles, type ModifiedFiles } from '../utils/fileUtils';

class ChatStore implements ChatState {
  messages: Message[] = [];
  isStreaming = false;
  chatStarted = false;
  showChat = true;
  input = '';
  aborted = false;
  private lastSentFileHashes: Record<string, string> = {};

  constructor() {
    makeAutoObservable(this);
  }

  setKey<K extends keyof ChatState>(key: K, value: ChatState[K]) {
    (this as any)[key] = value;
  }

  addMessage(message: Omit<Message, 'id' | 'timestamp'>) {
    const newMessage: Message = {
      ...message,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    this.messages.push(newMessage);
    return newMessage;
  }

  updateLastMessage(content: string) {
    const lastMessage = this.messages[this.messages.length - 1];
    if (lastMessage && lastMessage.role === 'assistant') {
      lastMessage.content = content;
    }
  }

  setInput(value: string) {
    this.input = value;
  }

  setChatStarted(started: boolean) {
    this.chatStarted = started;
    this.showChat = true;
  }

  setStreaming(streaming: boolean) {
    this.isStreaming = streaming;
  }

  setAborted(aborted: boolean) {
    this.aborted = aborted;
  }

  async sendMessage(content: string) {
    // Add user message
    this.addMessage({ role: 'user', content });
    this.setInput('');
    this.setChatStarted(true);
    this.setStreaming(true);
    this.setAborted(false);

    try {
      // Add initial assistant message
      this.addMessage({ 
        role: 'assistant', 
        content: '',
        type: 'text'
      });

      // Stream response from LLM
      await this.streamResponse();
    } catch (error) {
      console.error('Chat error:', error);
      this.addMessage({
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        type: 'error'
      });
    } finally {
      runInAction(() => {
        this.setStreaming(false);
      });
    }
  }

  // This method is no longer used since we handle streaming in the useChat hook
  private async streamResponse() {
    // Placeholder - actual streaming is now handled in useChat hook with direct LLM client
    console.log('streamResponse called but not implemented in chat store');
  }

  clearMessages() {
    this.messages = [];
    this.setChatStarted(false);
    this.setInput('');
    this.lastSentFileHashes = {}; // Reset file change tracking
  }

  stopGeneration() {
    this.setAborted(true);
    this.setStreaming(false);
  }

  // Safe method to check abort status from outside reactive context
  isAborted(): boolean {
    return this.aborted;
  }

  /**
   * Get conversation history formatted for LLM API calls
   * Excludes the timestamp and id fields, keeping only the essential data
   * Limits history to prevent token overload
   */
  getConversationHistory(): Array<{ role: 'user' | 'assistant'; content: string }> {
    // Limit to last 10 messages to prevent context overload
    // This keeps ~5 exchanges (user + assistant pairs)
    const recentMessages = this.messages.slice(-10);
    
    return recentMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }

  /**
   * Get modified files from the workbench for inclusion in conversation context
   */
  private getModifiedFiles(): ModifiedFiles {
    const files = filesStore.files;
    const modifiedFiles: ModifiedFiles = {};
    
    // Convert all current files to the format expected by filesToArtifacts
    Object.entries(files).forEach(([path, dirent]) => {
      if (dirent.type === 'file' && dirent.content) {
        modifiedFiles[path] = {
          content: dirent.content,
          type: 'file'
        };
      }
    });
    
    return modifiedFiles;
  }

  /**
   * Prepares the user message with file context for subsequent requests
   * Only includes files that have changed since last message to avoid context explosion
   */
  prepareMessageWithContext(userInput: string): string {
    const currentFiles = this.getModifiedFiles();
    
    // For the second message (first follow-up), include all files to establish context
    const isSecondMessage = this.messages.length === 2; // user + assistant from first generation
    const filesToInclude = isSecondMessage ? currentFiles : this.getChangedFiles(currentFiles);
    
    if (hasModifiedFiles(filesToInclude)) {
      const artifactId = generateArtifactId();
      const fileArtifacts = filesToArtifacts(filesToInclude, artifactId);
      
      console.log('📁 Including files in message:', {
        isSecondMessage,
        totalFiles: Object.keys(currentFiles).length,
        includedFiles: Object.keys(filesToInclude).length,
        includedFilePaths: Object.keys(filesToInclude),
        artifactId
      });
      
      // Update the hash tracking
      this.updateFileHashes(currentFiles);
      
      return `${fileArtifacts}\n\n${userInput}`;
    }
    
    console.log('📁 No files to include in message context');
    return userInput;
  }

  /**
   * Get files that have changed since the last message
   */
  private getChangedFiles(currentFiles: ModifiedFiles): ModifiedFiles {
    const changedFiles: ModifiedFiles = {};
    
    for (const [path, fileInfo] of Object.entries(currentFiles)) {
      const currentHash = this.hashFileContent(fileInfo.content);
      const lastHash = this.lastSentFileHashes[path];
      
      // Include file if it's new or changed
      if (!lastHash || lastHash !== currentHash) {
        changedFiles[path] = fileInfo;
      }
    }
    
    return changedFiles;
  }

  /**
   * Update the hash tracking for files
   */
  private updateFileHashes(files: ModifiedFiles): void {
    for (const [path, fileInfo] of Object.entries(files)) {
      this.lastSentFileHashes[path] = this.hashFileContent(fileInfo.content);
    }
  }

  /**
   * Simple hash function for file content
   */
  private hashFileContent(content: string): string {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  /**
   * Check if this is the first message in the conversation
   */
  isFirstMessage(): boolean {
    return this.messages.length === 0;
  }
}

export const chatStore = new ChatStore();
