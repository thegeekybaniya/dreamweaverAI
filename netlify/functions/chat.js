// Netlify Function for chat API (non-streaming)
// Using built-in fetch (Node.js 18+)
const { LLM_CONFIG, getCurrentModel } = require('./llm-config.js');

// OpenRouter API Configuration
const OPENROUTER_API_URL = LLM_CONFIG.OPENROUTER_API_URL;
const OPENROUTER_MODEL = getCurrentModel();

exports.handler = async (event, context) => {
  // Enable CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const { messages } = JSON.parse(event.body);

    if (!messages || !Array.isArray(messages)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Messages array is required' }),
      };
    }

    console.log(`🤖 OpenRouter API call: ${model}`);

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://dreamweaver-ai.netlify.app', // Update with your actual domain
        'X-Title': 'Dreamweaver AI Website Builder',
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages,
        temperature: LLM_CONFIG.DEFAULT_TEMPERATURE,
        top_p: LLM_CONFIG.DEFAULT_TOP_P,
        max_tokens: LLM_CONFIG.DEFAULT_MAX_TOKENS,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API error:', response.status, errorText);
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: `OpenRouter API error: ${response.status} ${response.statusText}`,
          details: errorText
        }),
      };
    }

    const data = await response.json();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data),
    };
  } catch (error) {
    console.error('OpenRouter endpoint error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error', message: error.message }),
    };
  }
};
