import React from 'react';
import { IconButton } from '../ui/IconButton';
import type { Message } from '../../types/chat';

interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message, isStreaming }) => {
  const isUser = message.role === 'user';
  const isError = message.type === 'error';
  const isCode = message.type === 'code';

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  return (
    <div
      className={`flex gap-3 group ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-white font-bold text-xs">D</span>
        </div>
      )}

      {/* Message Content */}
      <div
        className={`max-w-[80%] ${
          isUser
            ? 'bg-dreamweaver-elements-button-primary-background text-dreamweaver-elements-button-primary-text'
            : isError
            ? 'bg-red-50 border border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
            : 'bg-dreamweaver-elements-background-depth-2 text-dreamweaver-elements-textPrimary'
        } rounded-lg px-4 py-3 relative`}
      >
        {/* Message Header */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">
              {isUser ? 'You' : 'Dreamweaver'}
            </span>
            {isCode && (
              <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 px-2 py-0.5 rounded">
                Code Generated
              </span>
            )}
            {isError && (
              <span className="text-xs bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 px-2 py-0.5 rounded">
                Error
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-xs text-dreamweaver-elements-textTertiary">
              {formatTime(message.timestamp)}
            </span>
            {!isUser && (
              <IconButton
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                title="Copy message"
                className="opacity-50 hover:opacity-100"
              >
                <div className="i-lucide:copy w-3 h-3" />
              </IconButton>
            )}
          </div>
        </div>

        {/* Message Text */}
        <div className="text-sm leading-relaxed">
          {isCode ? (
            <CodeContent content={message.content} />
          ) : (
            <div className="whitespace-pre-wrap break-words">
              {message.content}
            </div>
          )}
        </div>

        {/* Streaming Cursor */}
        {isStreaming && (
          <span className="inline-block w-2 h-4 bg-current animate-pulse ml-1" />
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-dreamweaver-elements-background-depth-3 flex items-center justify-center flex-shrink-0 mt-1">
          <div className="i-lucide:user w-4 h-4 text-dreamweaver-elements-textSecondary" />
        </div>
      )}
    </div>
  );
};

// Component to render code content with syntax highlighting (simplified)
const CodeContent: React.FC<{ content: string }> = ({ content }) => {
  const codeBlocks = extractCodeBlocks(content);
  
  if (codeBlocks.length === 0) {
    return <div className="whitespace-pre-wrap break-words">{content}</div>;
  }

  return (
    <div className="space-y-4">
      {codeBlocks.map((block, index) => (
        <div key={index}>
          {block.type === 'text' ? (
            <div className="whitespace-pre-wrap break-words mb-3">{block.content}</div>
          ) : (
            <div className="bg-dreamweaver-elements-background-depth-3 rounded-md overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-dreamweaver-elements-background-depth-4 border-b border-dreamweaver-elements-borderColor">
                <span className="text-xs font-medium text-dreamweaver-elements-textSecondary">
                  {block.type === 'code' && 'language' in block ? block.language || 'text' : 'text'}
                </span>
                <IconButton
                  variant="ghost"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(block.content)}
                  title="Copy code"
                >
                  <div className="i-lucide:copy w-3 h-3" />
                </IconButton>
              </div>
              <pre className="p-3 text-sm overflow-x-auto modern-scrollbar">
                <code>{block.content}</code>
              </pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Helper function to extract code blocks from content
function extractCodeBlocks(content: string) {
  const blocks: Array<{ type: 'text' | 'code'; content: string; language?: string }> = [];
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)\n```/g;
  
  let lastIndex = 0;
  let match;
  
  while ((match = codeBlockRegex.exec(content)) !== null) {
    // Add text before code block
    if (match.index > lastIndex) {
      const textContent = content.slice(lastIndex, match.index).trim();
      if (textContent) {
        blocks.push({ type: 'text', content: textContent });
      }
    }
    
    // Add code block
    blocks.push({
      type: 'code',
      content: match[2],
      language: match[1] || 'text',
    });
    
    lastIndex = match.index + match[0].length;
  }
  
  // Add remaining text
  if (lastIndex < content.length) {
    const textContent = content.slice(lastIndex).trim();
    if (textContent) {
      blocks.push({ type: 'text', content: textContent });
    }
  }
  
  return blocks.length > 0 ? blocks : [{ type: 'text', content }];
}
