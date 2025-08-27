
import { observer } from 'mobx-react-lite';
import { Messages } from './Messages';
import { ChatBox } from './ChatBox';
import { Workbench } from '../workbench/Workbench';
import { chatStore, workbenchStore } from '../../lib/stores';
import { ExamplePrompts } from './ExamplePrompts';

export const BaseChat = observer(() => {
  const { chatStarted, showChat } = chatStore;
  const { showWorkbench } = workbenchStore;
  
  console.log('🎭 BaseChat render:', { chatStarted, showChat, showWorkbench });

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-dreamweaver-elements-background-depth-1">
      {/* Chat Panel */}
      <div
        className={`flex flex-col transition-all duration-300 ${
          showWorkbench
            ? 'w-1/2'
            : 'w-full'
        }`}
      >
        {/* Welcome Section */}
        {!chatStarted && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 lg:px-0">
            <div className="max-w-2xl mx-auto text-center">
              {/* Logo */}
              <div className="mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-accent-500 to-accent-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-2xl">D</span>
                </div>
                <h1 className="text-4xl lg:text-6xl font-bold text-dreamweaver-elements-textPrimary mb-4 animate-fade-in">
                  Dreamweaver
                </h1>
                <p className="text-lg lg:text-xl mb-8 text-dreamweaver-elements-textSecondary animate-fade-in animation-delay-200">
                  Build beautiful websites with AI assistance
                </p>
              </div>

              {/* Example Prompts */}
              <ExamplePrompts />
            </div>
          </div>
        )}

        {/* Chat Messages */}
        {chatStarted && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <Messages />
          </div>
        )}

        {/* Chat Input */}
        <div className="flex-shrink-0">
          <ChatBox />
        </div>
      </div>

      {/* Workbench Panel */}
      {chatStarted && showWorkbench && (
        <div className="w-1/2 border-l border-dreamweaver-elements-borderColor">
          <Workbench />
        </div>
      )}
    </div>
  );
});
