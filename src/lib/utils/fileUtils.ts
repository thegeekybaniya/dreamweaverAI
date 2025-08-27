// File utilities for conversation context and artifacts
// Generic implementation for LLM conversation continuity

export interface FileInfo {
  content: string;
  type: 'file';
}

export interface ModifiedFiles {
  [path: string]: FileInfo;
}

/**
 * Converts modified files to artifact format for LLM context
 * This ensures the LLM has current file state for subsequent requests
 */
export function filesToArtifacts(files: ModifiedFiles, id: string): string {
  return `
<artifact id="${id}" title="Current Project Files">
${Object.keys(files)
  .map(
    (filePath) => `
<action type="file" filePath="${filePath}">
${files[filePath].content}
</action>`,
  )
  .join('\n')}
</artifact>
  `;
}

/**
 * Generates a unique ID for artifacts
 */
export function generateArtifactId(): string {
  return `artifact_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Checks if files have been modified since last message
 */
export function hasModifiedFiles(files: ModifiedFiles): boolean {
  return Object.keys(files).length > 0;
}

