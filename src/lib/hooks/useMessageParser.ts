import { useCallback } from 'react';
import { filesStore, workbenchStore } from '../stores';

export interface ParsedAction {
  type: 'file' | 'folder' | 'update' | 'delete';
  path: string;
  content?: string;
}

export const useMessageParser = () => {
  const parseMessage = useCallback((content: string) => {
    console.log('🔍 Parsing message content...');
    const actions: ParsedAction[] = [];
    
    // Parse code blocks for file creation
    const codeBlockActions = parseCodeBlocks(content);
    console.log('📋 Code block actions found:', codeBlockActions);
    actions.push(...codeBlockActions);
    
    // Parse action tags (if any)
    const actionTagActions = parseActionTags(content);
    console.log('🏷️ Action tag actions found:', actionTagActions);
    actions.push(...actionTagActions);
    
    console.log('📊 Total actions to execute:', actions.length);
    
    // Execute parsed actions
    executeActions(actions);
    
    return actions;
  }, []);

  const parseCodeBlocks = (content: string): ParsedAction[] => {
    const actions: ParsedAction[] = [];
    
    // HTML files
    const htmlRegex = /```html(?:\s+title="([^"]+)")?\n([\s\S]*?)\n```/g;
    let match;
    
    while ((match = htmlRegex.exec(content)) !== null) {
      const [, filename, code] = match;
      const path = filename || 'index.html';
      actions.push({
        type: 'file',
        path,
        content: code.trim(),
      });
    }
    
    // CSS files
    const cssRegex = /```css(?:\s+title="([^"]+)")?\n([\s\S]*?)\n```/g;
    while ((match = cssRegex.exec(content)) !== null) {
      const [, filename, code] = match;
      const path = filename || 'style.css';
      actions.push({
        type: 'file',
        path,
        content: code.trim(),
      });
    }
    
    // JavaScript files
    const jsRegex = /```(?:javascript|js)(?:\s+title="([^"]+)")?\n([\s\S]*?)\n```/g;
    while ((match = jsRegex.exec(content)) !== null) {
      const [, filename, code] = match;
      const path = filename || 'script.js';
      actions.push({
        type: 'file',
        path,
        content: code.trim(),
      });
    }
    
    return actions;
  };

  const parseActionTags = (content: string): ParsedAction[] => {
    const actions: ParsedAction[] = [];
    
    // Parse artifact format for conversation context
    const artifactActions = parseArtifacts(content);
    actions.push(...artifactActions);
    
    // Parse legacy dreamweaver action tags (kept for backward compatibility)
    const actionRegex = /<dreamweaverAction[^>]*type="([^"]+)"[^>]*>\s*([\s\S]*?)\s*<\/dreamweaverAction>/g;
    let match;
    
    while ((match = actionRegex.exec(content)) !== null) {
      const [, actionType, actionContent] = match;
      
      if (actionType === 'file') {
        const pathMatch = actionContent.match(/filePath="([^"]+)"/);
        const contentMatch = actionContent.match(/<dreamweaverActionTypeFile[^>]*>([\s\S]*?)<\/dreamweaverActionTypeFile>/);
        
        if (pathMatch && contentMatch) {
          actions.push({
            type: 'file',
            path: pathMatch[1],
            content: contentMatch[1].trim(),
          });
        }
      } else if (actionType === 'folder') {
        const pathMatch = actionContent.match(/folderPath="([^"]+)"/);
        if (pathMatch) {
          actions.push({
            type: 'folder',
            path: pathMatch[1],
          });
        }
      }
    }
    
    return actions;
  };

  const parseArtifacts = (content: string): ParsedAction[] => {
    const actions: ParsedAction[] = [];
    
    // Parse artifact tags for conversation context
    const artifactRegex = /<artifact[^>]*id="([^"]+)"[^>]*title="([^"]*)"[^>]*>([\s\S]*?)<\/artifact>/g;
    let artifactMatch;
    
    while ((artifactMatch = artifactRegex.exec(content)) !== null) {
      const [, artifactId, artifactTitle, artifactContent] = artifactMatch;
      
      console.log('🎯 Found artifact:', { artifactId, artifactTitle });
      
      // Parse action tags within the artifact
      const actionRegex = /<action[^>]*type="([^"]+)"[^>]*filePath="([^"]+)"[^>]*>([\s\S]*?)<\/action>/g;
      let actionMatch;
      
      while ((actionMatch = actionRegex.exec(artifactContent)) !== null) {
        const [, actionType, filePath, fileContent] = actionMatch;
        
        console.log('🔧 Found action:', { actionType, filePath, contentLength: fileContent.length });
        
        if (actionType === 'file') {
          actions.push({
            type: 'file',
            path: filePath,
            content: fileContent.trim(),
          });
        } else if (actionType === 'folder') {
          actions.push({
            type: 'folder',
            path: filePath,
          });
        }
      }
    }
    
    return actions;
  };

  const executeActions = (actions: ParsedAction[]) => {
    console.log('🔧 Executing Actions:', actions);
    actions.forEach(action => {
      switch (action.type) {
        case 'file':
          if (action.content !== undefined) {
            console.log(`📝 Creating file: ${action.path} (${action.content.length} chars)`);
            filesStore.createFile(action.path, action.content);
          }
          break;
        case 'folder':
          filesStore.createFile(action.path, '', 'folder');
          break;
        case 'update':
          if (action.content !== undefined) {
            filesStore.updateFile(action.path, action.content);
          }
          break;
        case 'delete':
          filesStore.deleteFile(action.path);
          break;
      }
    });

    // Show workbench if files were created
    if (actions.some(action => action.type === 'file' || action.type === 'folder')) {
      console.log('📺 Showing workbench after creating files');
      workbenchStore.setShowWorkbench(true);
      workbenchStore.setCurrentView('code');
      
      // Auto-switch to preview if we have HTML content
      const hasHtml = actions.some(action => 
        action.type === 'file' && 
        (action.path.endsWith('.html') || action.path.endsWith('.htm'))
      );
      
      if (hasHtml) {
        console.log('🌐 Auto-switching to preview view for HTML content');
        setTimeout(() => {
          workbenchStore.setCurrentView('preview');
        }, 500); // Small delay to ensure files are loaded
      }
    }
  };

  const extractWebsiteName = useCallback((content: string): string => {
    // Try to extract a title from HTML content
    const titleMatch = content.match(/<title[^>]*>(.*?)<\/title>/i);
    if (titleMatch) {
      return titleMatch[1].trim();
    }
    
    // Try to extract from h1
    const h1Match = content.match(/<h1[^>]*>(.*?)<\/h1>/i);
    if (h1Match) {
      return h1Match[1].replace(/<[^>]*>/g, '').trim();
    }
    
    // Default name
    return 'My Website';
  }, []);

  const createWebsiteFromParsedContent = useCallback((content: string) => {
    const actions = parseMessage(content);
    const websiteName = extractWebsiteName(content);
    
    if (actions.length > 0) {
      // Create a website from the parsed files
      setTimeout(() => {
        filesStore.createWebsiteFromFiles(
          websiteName,
          'Website created with Dreamweaver AI'
        );
      }, 100); // Small delay to ensure files are created
    }
  }, [parseMessage, extractWebsiteName]);

  return {
    parseMessage,
    createWebsiteFromParsedContent,
    extractWebsiteName,
  };
};

// Helper function to determine file type from extension
export const getFileType = (path: string): string => {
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
    case 'txt':
      return 'plaintext';
    default:
      return 'plaintext';
  }
};
