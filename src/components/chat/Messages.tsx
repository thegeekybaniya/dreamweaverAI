
import { observer } from 'mobx-react-lite';
import { chatStore } from '../../lib/stores';
import { MessageItem } from './MessageItem';

export const Messages = observer(() => {
  const { messages, isStreaming } = chatStore;

  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4 px-4 pb-4 flex-1 overflow-y-auto modern-scrollbar">
      {messages.map((message, index) => (
        <MessageItem
          key={message.id}
          message={message}
          isStreaming={isStreaming && index === messages.length - 1 && message.role === 'assistant'}
        />
      ))}
      
      {/* Streaming indicator */}
      {isStreaming && (
        <div className="flex items-center gap-2 text-dreamweaver-elements-textTertiary text-sm px-4">
          <div className="flex gap-1">
            <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
          <span>Dreamweaver is thinking...</span>
        </div>
      )}
    </div>
  );
});
