
import { observer } from 'mobx-react-lite';
import { IconButton } from '../ui/IconButton';
import { themeStore, workbenchStore, filesStore } from '../../lib/stores';

export const Header = observer(() => {
  const { files } = filesStore;
  const { showWorkbench } = workbenchStore;
  const hasFiles = Object.keys(files).length > 0;

  return (
    <header className="h-[var(--header-height)] border-b border-dreamweaver-elements-borderColor bg-dreamweaver-elements-background-depth-1 flex items-center justify-between px-4 z-header">
      {/* Logo and Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-accent-500 to-accent-700 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">D</span>
          </div>
          <h1 className="text-xl font-bold text-dreamweaver-elements-textPrimary">
            Dreamweaver
          </h1>
        </div>
        <div className="text-xs text-dreamweaver-elements-textTertiary bg-dreamweaver-elements-background-depth-2 px-2 py-1 rounded">
          AI Website Builder
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Workbench Toggle - Only show when there are files */}
        {hasFiles && (
          <IconButton
            variant={showWorkbench ? "primary" : "ghost"}
            size="md"
            onClick={() => workbenchStore.setShowWorkbench(!showWorkbench)}
            title={showWorkbench ? "Hide workbench" : "Show workbench"}
          >
            <span style={{fontSize: '16px'}}>🛠️</span>
          </IconButton>
        )}

        {/* Theme Toggle */}
        <IconButton
          variant="ghost"
          size="md"
          onClick={() => themeStore.toggleTheme()}
          title={`Switch to ${themeStore.theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {themeStore.theme === 'light' ? (
            <span style={{fontSize: '16px'}}>🌙</span>
          ) : (
            <span style={{fontSize: '16px'}}>☀️</span>
          )}
        </IconButton>

        {/* GitHub Link */}
        <IconButton
          variant="ghost"
          size="md"
          onClick={() => window.open('https://github.com/yourusername/dreamweaver', '_blank')}
          title="View on GitHub"
        >
          <span style={{fontSize: '16px'}}>⚡</span>
        </IconButton>

        {/* Help */}
        <IconButton
          variant="ghost"
          size="md"
          title="Help"
        >
          <span style={{fontSize: '16px'}}>❓</span>
        </IconButton>
      </div>
    </header>
  );
});
