
import { observer } from 'mobx-react-lite';
import { workbenchStore, filesStore } from '../../lib/stores';
import { Button } from '../ui/Button';

export const Workbench = observer(() => {
  const { currentView, showWorkbench } = workbenchStore;
  const { files, selectedFile } = filesStore;

  const fileEntries = Object.entries(files).filter(([, dirent]) => dirent.type === 'file');
  
  console.log('🛠️ Workbench render:', { 
    showWorkbench, 
    currentView, 
    fileCount: fileEntries.length, 
    selectedFile,
    files: Object.keys(files)
  });

  return (
    <div className="h-full flex flex-col bg-dreamweaver-elements-background-depth-2">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-dreamweaver-elements-borderColor">
        <div className="flex items-center gap-2">
          <Button
            variant={currentView === 'code' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => workbenchStore.setCurrentView('code')}
          >
            Code
          </Button>
          <Button
            variant={currentView === 'preview' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => workbenchStore.setCurrentView('preview')}
          >
            Preview
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'code' ? (
          <div className="h-full flex">
            {/* File Tree */}
            <div className="w-1/3 border-r border-dreamweaver-elements-borderColor p-3">
              <h3 className="text-sm font-medium text-dreamweaver-elements-textPrimary mb-3">
                Files
              </h3>
              <div className="space-y-1">
                {fileEntries.map(([path]) => (
                  <button
                    key={path}
                    onClick={() => filesStore.selectFile(path)}
                    className={`
                      w-full text-left px-2 py-1 text-sm rounded transition-colors
                      ${selectedFile === path 
                        ? 'bg-dreamweaver-elements-button-primary-background text-dreamweaver-elements-button-primary-text' 
                        : 'text-dreamweaver-elements-textSecondary hover:text-dreamweaver-elements-textPrimary hover:bg-dreamweaver-elements-background-depth-2'
                      }
                    `}
                  >
                    <div className="flex items-center gap-2">
                      <div className="i-lucide:file-text w-3 h-3" />
                      {path}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Editor */}
            <div className="flex-1 p-3">
              {selectedFile ? (
                <div className="h-full">
                  <div className="mb-2 text-sm font-medium text-dreamweaver-elements-textPrimary">
                    {selectedFile}
                  </div>
                  <div className="h-full bg-dreamweaver-elements-background-depth-2 border border-dreamweaver-elements-borderColor rounded p-3">
                    <pre className="text-sm text-dreamweaver-elements-textPrimary overflow-auto h-full modern-scrollbar">
                      {files[selectedFile]?.content || ''}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-dreamweaver-elements-textTertiary">
                  Select a file to view its contents
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Preview */
          <div className="h-full p-3">
            <div className="h-full bg-dreamweaver-elements-background-depth-1 border border-dreamweaver-elements-borderColor rounded overflow-hidden">
              {fileEntries.length > 0 ? (
                <iframe
                  id="preview-iframe"
                  srcDoc={generatePreviewContent()}
                  className="w-full h-full border-none bg-white"
                  title="Website Preview"
                  sandbox="allow-scripts allow-same-origin"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-dreamweaver-elements-textSecondary">
                  <div className="text-center">
                    <span style={{fontSize: '48px'}}>🌐</span>
                    <p className="mt-4 text-lg">No preview available</p>
                    <p className="text-sm opacity-70">Generate website content to see the preview</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  function generatePreviewContent(): string {
    // Find HTML file (could be index.html or any .html file)
    const htmlFile = fileEntries.find(([path]) => path.endsWith('.html') || path.endsWith('.htm'));
    const htmlContent = htmlFile ? files[htmlFile[0]]?.content || '' : '';
    
    // Find CSS and JS files
    const cssFiles = fileEntries.filter(([path]) => path.endsWith('.css'));
    const jsFiles = fileEntries.filter(([path]) => path.endsWith('.js'));
    
    const allCssContent = cssFiles.map(([path]) => files[path]?.content || '').join('\n');
    const allJsContent = jsFiles.map(([path]) => files[path]?.content || '').join('\n');

    console.log('🎨 Generating preview content:', {
      htmlFile: htmlFile?.[0] || 'none',
      cssFiles: cssFiles.map(([path]) => path),
      jsFiles: jsFiles.map(([path]) => path),
      hasHTML: !!htmlContent,
      hasCSS: !!allCssContent,
      hasJS: !!allJsContent,
      htmlLength: htmlContent.length,
      cssLength: allCssContent.length,
      jsLength: allJsContent.length
    });

    // If no HTML content, try to create a basic structure
    if (!htmlContent) {
      if (allCssContent || allJsContent) {
        // Create basic HTML structure with available CSS/JS
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Website</title>
    ${allCssContent ? `<style>${allCssContent}</style>` : ''}
</head>
<body>
    <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h1>Generated Content</h1>
        <p>CSS and JavaScript have been applied to this basic HTML structure.</p>
    </div>
    ${allJsContent ? `<script>${allJsContent}</script>` : ''}
</body>
</html>`;
      }
      
      return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>No Content</title>
</head>
<body style="padding: 20px; text-align: center; font-family: Arial, sans-serif;">
    <h2>🌐 Preview Ready</h2>
    <p>Generate HTML content to see your website here</p>
    <p style="color: #666; font-size: 14px;">Files available: ${fileEntries.map(([path]) => path).join(', ') || 'none'}</p>
</body>
</html>`;
    }

    // Inject CSS and JS into existing HTML
    let modifiedHtml = htmlContent;

    // Add CSS if not already included
    if (allCssContent) {
      const styleTag = `<style>\n${allCssContent}\n</style>`;
      console.log('🎨 Injecting CSS:', { cssLength: allCssContent.length });
      
      if (modifiedHtml.includes('</head>')) {
        modifiedHtml = modifiedHtml.replace('</head>', `  ${styleTag}\n</head>`);
        console.log('✅ CSS injected before </head>');
      } else if (modifiedHtml.includes('<head>')) {
        modifiedHtml = modifiedHtml.replace('<head>', `<head>\n  ${styleTag}`);
        console.log('✅ CSS injected after <head>');
      } else {
        // No head tag, add it
        if (modifiedHtml.includes('<html')) {
          modifiedHtml = modifiedHtml.replace(/<html[^>]*>/i, `$&\n<head>\n  ${styleTag}\n</head>`);
        } else {
          // Add full structure
          modifiedHtml = `<head>\n  ${styleTag}\n</head>\n${modifiedHtml}`;
        }
        console.log('✅ CSS injected with new head tag');
      }
    } else {
      console.log('❌ No CSS content to inject');
    }

    // Add JS if not already included
    if (allJsContent) {
      const scriptTag = `<script>\n${allJsContent}\n</script>`;
      console.log('🚀 Injecting JavaScript:', { jsLength: allJsContent.length });
      
      if (modifiedHtml.includes('</body>')) {
        modifiedHtml = modifiedHtml.replace('</body>', `  ${scriptTag}\n</body>`);
        console.log('✅ JavaScript injected before </body>');
      } else if (modifiedHtml.includes('<body>')) {
        // Add at the end of body content
        modifiedHtml = modifiedHtml.replace(/<\/body>/i, `${scriptTag}\n</body>`);
        console.log('✅ JavaScript injected at end of body');
      } else {
        // No body tag, add script at the end
        modifiedHtml = `${modifiedHtml}\n${scriptTag}`;
        console.log('✅ JavaScript injected at end of HTML');
      }
    } else {
      console.log('❌ No JavaScript content to inject');
    }

    console.log('✅ Preview content generated:', {
      finalLength: modifiedHtml.length,
      hasStyleTag: modifiedHtml.includes('<style>'),
      hasScriptTag: modifiedHtml.includes('<script>'),
      htmlStructure: {
        hasDoctype: modifiedHtml.includes('<!DOCTYPE'),
        hasHtml: modifiedHtml.includes('<html'),
        hasHead: modifiedHtml.includes('<head'),
        hasBody: modifiedHtml.includes('<body'),
      }
    });
    
    console.log('🔍 Final HTML preview (first 500 chars):', modifiedHtml.substring(0, 500));

    return modifiedHtml;
  }
});
