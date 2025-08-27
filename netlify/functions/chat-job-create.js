// Netlify Function to create streaming chat jobs
const crypto = require('crypto');
const { LLM_CONFIG, getCurrentModel } = require('./llm-config.js');

// Simple in-memory storage (resets on cold starts)
global.chatJobs = global.chatJobs || new Map();
global.chatResults = global.chatResults || new Map();

const OPENROUTER_API_URL = LLM_CONFIG.OPENROUTER_API_URL;
const OPENROUTER_MODEL = getCurrentModel();

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const requestData = JSON.parse(event.body);
    const { messages } = requestData;

    if (!messages || !Array.isArray(messages)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Messages array is required' }),
      };
    }

    // Generate unique job ID
    const jobId = crypto.randomUUID();

    // Store job details with backend configuration
    const job = {
      id: jobId,
      status: 'pending',
      messages,
      model: OPENROUTER_MODEL,
      temperature: LLM_CONFIG.DEFAULT_TEMPERATURE,
      top_p: LLM_CONFIG.DEFAULT_TOP_P,
      max_tokens: LLM_CONFIG.DEFAULT_MAX_TOKENS,
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null
    };

    global.chatJobs.set(jobId, job);

    console.log(`📋 Created streaming chat job ${jobId}`);

    // Start processing the job asynchronously
    processStreamingJobAsync(jobId).catch(error => {
      console.error(`❌ Streaming job ${jobId} failed:`, error);
      const job = global.chatJobs.get(jobId);
      if (job) {
        job.status = 'error';
        job.error = error.message;
        job.completedAt = new Date().toISOString();
        global.chatJobs.set(jobId, job);
      }
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        jobId,
        status: 'pending',
        message: 'Chat job created successfully. Poll for results.'
      }),
    };
  } catch (error) {
    console.error('Chat job creation error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error', message: error.message }),
    };
  }
};

// Async function to process the streaming job
async function processStreamingJobAsync(jobId) {
  const job = global.chatJobs.get(jobId);
  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }

  try {
    // Update job status to processing
    job.status = 'processing';
    job.startedAt = new Date().toISOString();
    global.chatJobs.set(jobId, job);

    console.log(`🔄 Processing streaming chat job ${jobId}`);

    // Make the actual streaming LLM API call
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://dreamweaver-ai.netlify.app',
        'X-Title': 'Dreamweaver AI Website Builder',
      },
      body: JSON.stringify({
        model: job.model,
        messages: job.messages,
        temperature: job.temperature,
        top_p: job.top_p,
        max_tokens: job.max_tokens,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    // Accumulate the streaming response
    let fullStreamData = '';
    let fullContent = '';
    
    try {
      for await (const chunk of response.body) {
        const chunkStr = chunk.toString();
        fullStreamData += chunkStr;
        
        // Parse chunks to extract content for progress tracking
        const lines = chunkStr.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            if (data !== '[DONE]') {
              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content || '';
                fullContent += content;
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (streamError) {
      console.error('Streaming error:', streamError);
      throw new Error('Failed to process streaming response');
    }

    // Store the result
    const result = {
      streamData: fullStreamData,
      fullContent: fullContent,
      completedAt: new Date().toISOString()
    };
    
    global.chatResults.set(jobId, result);

    // Update job status
    job.status = 'completed';
    job.completedAt = new Date().toISOString();
    global.chatJobs.set(jobId, job);

    console.log(`✅ Streaming chat job ${jobId} completed successfully`);

  } catch (error) {
    console.error(`❌ Streaming chat job ${jobId} failed:`, error);
    
    // Update job with error
    job.status = 'error';
    job.error = error.message;
    job.completedAt = new Date().toISOString();
    global.chatJobs.set(jobId, job);
    
    throw error;
  }
}
