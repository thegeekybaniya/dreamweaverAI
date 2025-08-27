import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { randomUUID } from 'crypto';
import { LLM_CONFIG, getCurrentModel, logModelInfo } from './config/llm.js';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Job storage for development (in-memory)
const chatJobs = new Map();
const chatResults = new Map();

// OpenRouter API Configuration
const OPENROUTER_API_URL = LLM_CONFIG.OPENROUTER_API_URL;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || 'your-openrouter-api-key-here'; // Will be provided later
const OPENROUTER_MODEL = getCurrentModel();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend proxy is running' });
});

// OpenRouter Chat endpoint - Non-streaming
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    console.log(`🤖 OpenRouter API call: ${model}`);

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000', // Optional: for OpenRouter analytics
        'X-Title': 'Dreamweaver AI Website Builder', // Optional: for OpenRouter analytics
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
      return res.status(response.status).json({ 
        error: `OpenRouter API error: ${response.status} ${response.statusText}`,
        details: errorText
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('OpenRouter endpoint error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// OpenRouter Chat endpoint - Streaming
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    console.log(`🌊 OpenRouter streaming API call: ${model}`);

    // Set headers for SSE
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': req.headers.origin || '*',
      'Access-Control-Allow-Credentials': 'true',
    });

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000', // Optional: for OpenRouter analytics
        'X-Title': 'Dreamweaver AI Website Builder', // Optional: for OpenRouter analytics
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages,
        temperature: LLM_CONFIG.DEFAULT_TEMPERATURE,
        top_p: LLM_CONFIG.DEFAULT_TOP_P,
        max_tokens: LLM_CONFIG.DEFAULT_MAX_TOKENS,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API error:', response.status, errorText);
      res.write(`data: ${JSON.stringify({ error: `OpenRouter API error: ${response.status}` })}\\n\\n`);
      res.end();
      return;
    }

    // Stream the response using node-fetch compatible streaming
    try {
      for await (const chunk of response.body) {
        // Forward the chunk to the client
        res.write(chunk);
      }
    } catch (streamError) {
      console.error('Streaming error:', streamError);
      res.write(`data: ${JSON.stringify({ error: 'Streaming error occurred' })}\\n\\n`);
    } finally {
      res.end();
    }
  } catch (error) {
    console.error('OpenRouter stream endpoint error:', error);
    res.write(`data: ${JSON.stringify({ error: 'Internal server error', message: error.message })}\\n\\n`);
    res.end();
  }
});

// Chat Job Creation endpoint
app.post('/api/chat-job-create', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Generate unique job ID
    const jobId = randomUUID();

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

    chatJobs.set(jobId, job);

    console.log(`📋 Created chat job ${jobId} (development)`);

    // Start processing the job asynchronously
    processStreamingJobAsync(jobId).catch(error => {
      console.error(`❌ Chat job ${jobId} failed:`, error);
      const job = chatJobs.get(jobId);
      if (job) {
        job.status = 'error';
        job.error = error.message;
        job.completedAt = new Date().toISOString();
        chatJobs.set(jobId, job);
      }
    });

    res.json({
      jobId,
      status: 'pending',
      message: 'Chat job created successfully. Poll for results.'
    });
  } catch (error) {
    console.error('Chat job creation error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Chat Job Status endpoint
app.get('/api/chat-job-status/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }

    const job = chatJobs.get(jobId);

    if (!job) {
      return res.status(404).json({ error: 'Chat job not found' });
    }

    // Return job status information
    const statusInfo = {
      jobId: job.id,
      status: job.status,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
    };

    // Include error if job failed
    if (job.status === 'error' && job.error) {
      statusInfo.error = job.error;
    }

    // Include progress information
    if (job.status === 'processing') {
      statusInfo.message = 'Chat job is being processed (development)...';
    } else if (job.status === 'completed') {
      statusInfo.message = 'Chat job completed successfully. Retrieve results.';
    } else if (job.status === 'pending') {
      statusInfo.message = 'Chat job is queued for processing.';
    }

    res.json(statusInfo);
  } catch (error) {
    console.error('Chat job status check error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Chat Job Result endpoint
app.get('/api/chat-job-result/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }

    const job = chatJobs.get(jobId);

    if (!job) {
      return res.status(404).json({ error: 'Chat job not found' });
    }

    // Check if job is completed
    if (job.status !== 'completed') {
      return res.status(202).json({
        jobId,
        status: job.status,
        message: job.status === 'error' ? `Job failed: ${job.error}` : 'Chat job not yet completed',
      });
    }

    // Get the result data
    const result = chatResults.get(jobId);

    if (!result) {
      return res.status(404).json({ error: 'Chat job result not found' });
    }

    // Return the streaming result
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(result.streamData);
  } catch (error) {
    console.error('Chat job result retrieval error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Async function to process the streaming job (development)
async function processStreamingJobAsync(jobId) {
  const job = chatJobs.get(jobId);
  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }

  try {
    // Update job status to processing
    job.status = 'processing';
    job.startedAt = new Date().toISOString();
    chatJobs.set(jobId, job);

    console.log(`🔄 Processing chat job ${jobId} (development)`);

    // Make the actual streaming LLM API call
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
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
    
    try {
      for await (const chunk of response.body) {
        const chunkStr = chunk.toString();
        fullStreamData += chunkStr;
      }
    } catch (streamError) {
      console.error('Streaming error:', streamError);
      throw new Error('Failed to process streaming response');
    }

    // Store the result
    const result = {
      streamData: fullStreamData,
      completedAt: new Date().toISOString()
    };
    
    chatResults.set(jobId, result);

    // Update job status
    job.status = 'completed';
    job.completedAt = new Date().toISOString();
    chatJobs.set(jobId, job);

    console.log(`✅ Chat job ${jobId} completed successfully (development)`);

  } catch (error) {
    console.error(`❌ Chat job ${jobId} failed (development):`, error);
    
    // Update job with error
    job.status = 'error';
    job.error = error.message;
    job.completedAt = new Date().toISOString();
    chatJobs.set(jobId, job);
    
    throw error;
  }
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend proxy server running on http://localhost:${PORT}`);
  console.log(`✅ CORS enabled for http://localhost:3000`);
  console.log(`🤖 OpenRouter API: ${OPENROUTER_API_URL}`);
  logModelInfo();
  console.log(`🔑 API Key: ${OPENROUTER_API_KEY.substring(0, 10)}...`);
});
