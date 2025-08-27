import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import 'virtual:uno.css';

// Enable MobX strict mode in development
import { configure } from 'mobx';

if (import.meta.env.DEV) {
  configure({
    enforceActions: 'always',
    computedRequiresReaction: true,
    reactionRequiresObservable: true,
    observableRequiresReaction: true,
    disableErrorBoundaries: true,
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
