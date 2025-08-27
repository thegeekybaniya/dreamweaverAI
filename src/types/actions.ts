export interface ActionAlert {
  type: 'error' | 'warning' | 'info';
  title: string;
  description: string;
  content?: string;
  source?: 'preview' | 'terminal' | 'editor';
}

export interface DeployAlert {
  type: 'deploy';
  title: string;
  description: string;
  url?: string;
}

export type AlertType = ActionAlert | DeployAlert;
