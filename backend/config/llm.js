// LLM Configuration for Backend - Centralized model settings

const MODEL_CHOICES = [
  "deepseek/deepseek-chat-v3-0324:free",
  "deepseek/deepseek-r1:free",
  "meta-llama/llama-4-maverick:free",
  "qwen/qwen3-coder:free",
  "meta-llama/llama-4-scout:free",
  "moonshotai/kimi-vl-a3b-thinking:free",
  "nvidia/llama-3.1-nemotron-nano-8b-v1:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "openrouter/quasar-alpha:free",
  "deepseek/deepseek-v3-base:free",
  "qwen/qwen2.5-vl-3b-instruct:free",
  "nousresearch/deephermes-3-llama-3-8b-preview:free"
];

function getRandomModel() {
  return MODEL_CHOICES[Math.floor(Math.random() * MODEL_CHOICES.length)];
}

export const LLM_CONFIG = {
  // Default model - can be overridden by environment variable
  DEFAULT_MODEL: process.env.LLM_MODEL || getRandomModel(),
  // Model parameters
  DEFAULT_TEMPERATURE: 0.7,
  DEFAULT_TOP_P: 0.9,
  DEFAULT_MAX_TOKENS: 8000,
  
  // OpenRouter API configuration
  OPENROUTER_API_URL: 'https://openrouter.ai/api/v1/chat/completions',
};

// Helper function to get the current model
export function getCurrentModel() {
  return LLM_CONFIG.DEFAULT_MODEL;
}

// Helper function to log model info
export function logModelInfo() {
  console.log(`🤖 Backend LLM Model: ${getCurrentModel()}`);
}
