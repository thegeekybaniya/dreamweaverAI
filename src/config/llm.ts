// Frontend LLM Configuration - Only frontend-specific settings

export const LLM_CONFIG = {
  // Polling configuration for backend communication
  POLL_INTERVAL: 2000, // 2 seconds
  MAX_POLL_ATTEMPTS: 150, // 5 minutes max (150 * 2s)
} as const;




