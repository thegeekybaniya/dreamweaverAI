import React, { useRef, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import { useChat } from '../../lib/hooks/useChat';

export const ChatBox = observer(() => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    input,
    setInput,
    sendMessage,
    isStreaming,
    stopGeneration,
    chatStarted,
  } = useChat();

  const TEXTAREA_MIN_HEIGHT = 76;
  const TEXTAREA_MAX_HEIGHT = chatStarted ? 400 : 200;

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${Math.min(Math.max(scrollHeight, TEXTAREA_MIN_HEIGHT), TEXTAREA_MAX_HEIGHT)}px`;
      textarea.style.overflowY = scrollHeight > TEXTAREA_MAX_HEIGHT ? 'auto' : 'hidden';
    }
  }, [input, TEXTAREA_MAX_HEIGHT]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage(input.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleStop = () => {
    stopGeneration();
  };

  return (
    <div className="relative flex flex-col gap-4 p-4 bg-dreamweaver-elements-background-depth-1">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-end gap-2 p-2 bg-dreamweaver-elements-background-depth-2 border border-dreamweaver-elements-borderColor rounded-lg">
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={chatStarted ? "Tell me what you'd like to change..." : "Describe the website you want to build..."}
            className="flex-1 resize-none bg-transparent text-dreamweaver-elements-textPrimary placeholder:text-dreamweaver-elements-textTertiary focus:outline-none"
            style={{ minHeight: TEXTAREA_MIN_HEIGHT }}
            disabled={isStreaming}
          />

          {/* Action Buttons */}
          <div className="flex items-end gap-1">
            {/* Attach File Button */}
            <IconButton
              variant="ghost"
              size="sm"
              type="button"
              title="Attach file"
              disabled={isStreaming}
            >
              <span style={{fontSize: '14px'}}>📎</span>
            </IconButton>

            {/* Send/Stop Button */}
            {isStreaming ? (
              <IconButton
                variant="ghost"
                size="sm"
                type="button"
                onClick={handleStop}
                title="Stop generation"
                className="text-red-500 hover:text-red-600"
              >
                <span style={{fontSize: '14px'}}>⏹️</span>
              </IconButton>
            ) : (
              <IconButton
                variant="primary"
                size="sm"
                type="submit"
                disabled={!input.trim()}
                title="Send message"
              >
                <span style={{fontSize: '14px'}}>➤</span>
              </IconButton>
            )}
          </div>
        </div>

        {/* Input Enhancement */}
        {!chatStarted && (
          <div className="flex justify-center mt-3">
            <Button
              variant="outline"
              size="sm"
              type="button"
              disabled={!input.trim() || isStreaming}
              className="text-xs"
            >
              <span style={{fontSize: '12px', marginRight: '4px'}}>✨</span>
              Enhance prompt
            </Button>
          </div>
        )}
      </form>

      {/* Help Text */}
      {!chatStarted && (
        <div className="text-center text-xs text-dreamweaver-elements-textTertiary">
          <p>Press <kbd className="px-1.5 py-0.5 text-[10px] bg-dreamweaver-elements-background-depth-3 rounded">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 text-[10px] bg-dreamweaver-elements-background-depth-3 rounded">Shift + Enter</kbd> for new line</p>
        </div>
      )}
    </div>
  );
});
