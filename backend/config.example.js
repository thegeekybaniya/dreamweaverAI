// OpenRouter Configuration Example
// Copy this file to config.js and add your actual API key

export const OPENROUTER_CONFIG = {
  // Get your API key from: https://openrouter.ai/keys
  API_KEY: 'your-openrouter-api-key-here',
  
  // Model configuration
  MODEL: 'qwen/qwen3-coder:free',
  
  // API endpoint
  API_URL: 'https://openrouter.ai/api/v1/chat/completions',
  
  // Default parameters
  TEMPERATURE: 0.7,
  TOP_P: 0.9,
  MAX_TOKENS: 8000
};
