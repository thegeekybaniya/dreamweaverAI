// LLM Configuration for Netlify Functions - Centralized model settings

const LLM_CONFIG = {
  // Default model - can be overridden by environment variable
  DEFAULT_MODEL: process.env.LLM_MODEL || 'openai/gpt-oss-20b:free',
  
  // Model parameters
  DEFAULT_TEMPERATURE: 0.7,
  DEFAULT_TOP_P: 0.9,
  DEFAULT_MAX_TOKENS: 8000,
  
  // OpenRouter API configuration
  OPENROUTER_API_URL: 'https://openrouter.ai/api/v1/chat/completions',
};

// Helper function to get the current model
function getCurrentModel() {
  return LLM_CONFIG.DEFAULT_MODEL;
}

// Helper function to log model info
function logModelInfo() {
  console.log(`🤖 Netlify LLM Model: ${getCurrentModel()}`);
}

// Export using CommonJS syntax
module.exports = {
  LLM_CONFIG,
  getCurrentModel,
  logModelInfo
};
