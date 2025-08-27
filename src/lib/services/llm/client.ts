import { generateWebsitePrompt } from './prompts';
import type { Message } from '../../../types/chat';
import { LLM_CONFIG } from '../../../config/llm';

export interface LLMResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface StreamingOptions {
  onChunk?: (chunk: string) => void;
  onComplete?: (content: string) => void;
  onError?: (error: Error) => void;
}

export class LLMClient {
  // Dynamic API Configuration based on environment
  private healthUrl: string;
  private chatJobCreateUrl: string;
  private chatJobStatusUrl: string;
  private chatJobResultUrl: string;

  // Polling configuration (from centralized config)
  private readonly POLL_INTERVAL = LLM_CONFIG.POLL_INTERVAL;
  private readonly MAX_POLL_ATTEMPTS = LLM_CONFIG.MAX_POLL_ATTEMPTS;

  constructor() {
    // Detect environment and set appropriate URLs
    const isDevelopment = import.meta.env.DEV || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isDevelopment) {
      // Development - use local backend with polling
      this.healthUrl = 'http://localhost:3001/health';
      this.chatJobCreateUrl = 'http://localhost:3001/api/chat-job-create';
      this.chatJobStatusUrl = 'http://localhost:3001/api/chat-job-status';
      this.chatJobResultUrl = 'http://localhost:3001/api/chat-job-result';
      console.log('🔧 LLM Client: Using development backend with polling (localhost:3001)');
    } else {
      // Production - use Netlify Functions with polling
      this.healthUrl = '/api/health';
      this.chatJobCreateUrl = '/api/chat-job-create';
      this.chatJobStatusUrl = '/api/chat-job-status';
      this.chatJobResultUrl = '/api/chat-job-result';
      console.log('🚀 LLM Client: Using production backend with polling (Netlify Functions)');
    }
  }

  async generateWebsite(prompt: string): Promise<LLMResponse> {
    const messages = [
      {
        role: 'user' as const,
        content: generateWebsitePrompt(prompt)
      }
    ];

    return this.callLLM(messages);
  }

  async continueConversation(messages: Message[]): Promise<LLMResponse> {
    const formattedMessages = messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    return this.callLLM(formattedMessages);
  }

  async streamWebsite(prompt: string, options: StreamingOptions = {}): Promise<string> {
    const messages = [
      {
        role: 'user' as const,
        content: generateWebsitePrompt(prompt)
      }
    ];

    return this.streamLLM(messages, options);
  }

  async streamConversation(messages: Message[], options: StreamingOptions = {}): Promise<string> {
    const formattedMessages = messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    return this.streamLLM(formattedMessages, options);
  }

  private async callLLM(messages: Array<{ role: string; content: string }>): Promise<LLMResponse> {
    // Use polling for non-streaming calls as well to handle rate limits consistently
    try {
      console.log('🚀 Using polling for non-streaming LLM call...');
      
      // Step 1: Create the job
      const jobId = await this.createChatJob(messages);
      console.log(`📋 Created non-streaming job ${jobId}, polling for completion...`);
      
      // Step 2: Poll for completion 
      await this.pollChatJobStatus(jobId);
      console.log(`✅ Non-streaming job ${jobId} completed, retrieving result...`);
      
      // Step 3: Get the result
      const response = await fetch(`${this.chatJobResultUrl}/${jobId}`);
      
      if (!response.ok) {
        throw new Error(`Job result retrieval failed: ${response.status}`);
      }

      const streamData = await response.text();
      
      // Parse streaming data to extract final content
      let fullContent = '';
      const lines = streamData.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();
          
          if (data === '[DONE]') {
            continue;
          }
          
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content || '';
            fullContent += content;
          } catch (e) {
            // Skip invalid JSON lines
          }
        }
      }

      return {
        content: fullContent,
        usage: undefined, // Usage not available in streaming format
      };
    } catch (error) {
      console.error('LLM API call with polling failed:', error);
      throw error;
    }
  }

  private async streamLLM(
    messages: Array<{ role: string; content: string }>,
    options: StreamingOptions = {}
  ): Promise<string> {
    // Always use polling to handle rate limits and timeouts consistently
    console.log('🚀 Using polling for streaming...');
    return this.streamLLMWithPolling(messages, options);
  }

  private async streamLLMWithPolling(
    messages: Array<{ role: string; content: string }>,
    options: StreamingOptions = {}
  ): Promise<string> {
    try {
      console.log('📋 Creating streaming chat job...');
      
      // Step 1: Create the job
      const jobId = await this.createChatJob(messages);
      console.log(`📋 Created chat job ${jobId}, polling for completion...`);
      
      // Step 2: Poll for completion 
      await this.pollChatJobStatus(jobId);
      console.log(`✅ Chat job ${jobId} completed, retrieving result...`);
      
      // Step 3: Get the result and simulate streaming
      const fullContent = await this.getChatJobResultAndStream(jobId, options);
      
      options.onComplete?.(fullContent);
      return fullContent;
      
    } catch (error) {
      console.error('LLM streaming with polling failed:', error);
      options.onError?.(error instanceof Error ? error : new Error('Unknown error'));
      throw error;
    }
  }

  private async createChatJob(messages: Array<{ role: string; content: string }>): Promise<string> {
    const response = await fetch(this.chatJobCreateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`Chat job creation failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.jobId) {
      throw new Error('Invalid job creation response');
    }

    return data.jobId;
  }

  private async pollChatJobStatus(jobId: string): Promise<void> {
    let attempts = 0;
    
    while (attempts < this.MAX_POLL_ATTEMPTS) {
      try {
        const response = await fetch(`${this.chatJobStatusUrl}/${jobId}`);
        
        if (!response.ok) {
          throw new Error(`Chat job status check failed: ${response.status}`);
        }

        const status = await response.json();
        
        console.log(`🔄 Chat job ${jobId} status: ${status.status} (attempt ${attempts + 1})`);
        
        if (status.status === 'completed') {
          return;
        }
        
        if (status.status === 'error') {
          throw new Error(`Chat job failed: ${status.error || 'Unknown error'}`);
        }
        
        // Wait before next poll
        await this.sleep(this.POLL_INTERVAL);
        attempts++;
        
      } catch (error) {
        console.error(`Polling error for chat job ${jobId}:`, error);
        
        // If it's a network error, continue polling
        if (attempts < this.MAX_POLL_ATTEMPTS - 1) {
          await this.sleep(this.POLL_INTERVAL);
          attempts++;
          continue;
        }
        
        throw error;
      }
    }
    
    throw new Error(`Chat job ${jobId} polling timeout after ${this.MAX_POLL_ATTEMPTS} attempts`);
  }

  private async getChatJobResultAndStream(jobId: string, options: StreamingOptions): Promise<string> {
    const response = await fetch(`${this.chatJobResultUrl}/${jobId}`);
    
    if (!response.ok) {
      throw new Error(`Chat job result retrieval failed: ${response.status}`);
    }

    // The result is the raw streaming data
    const streamData = await response.text();
    
    // Parse the streaming data and simulate real-time streaming
    return this.simulateStreamingFromData(streamData, options);
  }

  private async simulateStreamingFromData(streamData: string, options: StreamingOptions): Promise<string> {
    let fullContent = '';
    const lines = streamData.split('\n');
    
    // First pass: extract all content
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim();
        
        if (data === '[DONE]') {
          continue;
        }
        
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content || '';
          fullContent += content;
        } catch (e) {
          // Skip invalid JSON lines
          console.warn('Failed to parse streaming data:', data);
        }
      }
    }
    
    // Second pass: simulate streaming by sending chunks
    if (fullContent && options.onChunk) {
      const words = fullContent.split(' ');
      const chunkSize = Math.max(1, Math.floor(words.length / 30)); // ~30 chunks
      
      for (let i = 0; i < words.length; i += chunkSize) {
        const chunk = words.slice(i, i + chunkSize).join(' ') + (i + chunkSize < words.length ? ' ' : '');
        options.onChunk(chunk);
        
        // Small delay to simulate streaming
        await this.sleep(100);
      }
    }
    
    return fullContent;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }



  // Utility method to check if API is available
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(this.healthUrl, {
        method: 'GET',
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}

export const llmClient = new LLMClient();
