import { useCallback } from 'react';
import { runInAction } from 'mobx';
import { chatStore, workbenchStore } from '../stores';
import { llmClient } from '../services/llm/client';
import { useMessageParser } from './useMessageParser';

export const useChat = () => {
  const { parseMessage, createWebsiteFromParsedContent } = useMessageParser();

  const sendMessage = useCallback(async (content: string) => {
    // Check if this is the first message before modifying state
    const isFirstMessage = chatStore.isFirstMessage();
    
    // Prepare message with file context for subsequent requests
    const messageWithContext = chatStore.prepareMessageWithContext(content);
    
    // Add user message (with context if needed)
    chatStore.addMessage({ role: 'user', content: messageWithContext });
    chatStore.setInput('');
    chatStore.setChatStarted(true);
    chatStore.setStreaming(true);
    chatStore.setAborted(false);

    // Add initial empty assistant message
    const assistantMessage = chatStore.addMessage({ 
      role: 'assistant', 
      content: '',
      type: 'text'
    });

    try {
      let accumulatedContent = '';
      
      // Get conversation history (includes the message we just added)
      const conversationHistory = chatStore.getConversationHistory();
      
      console.log('🤖 Sending request:', {
        isFirstMessage,
        messageCount: conversationHistory.length,
        hasFileContext: messageWithContext.includes('<artifact'),
        messagePreview: messageWithContext.substring(0, 200) + '...'
      });
      
      if (isFirstMessage) {
        // First message: Use website generation
        await llmClient.streamWebsite(content, {
        onChunk: (chunk: string) => {
          // Check abort status safely
          if (chatStore.isAborted()) return;
          
          accumulatedContent += chunk;
          runInAction(() => {
            assistantMessage.content = accumulatedContent;
          });
        },
        onComplete: (fullContent: string) => {
          console.log('🤖 LLM Response Received:', fullContent);
          console.log('🤖 Response Length:', fullContent.length);
          
          runInAction(() => {
            assistantMessage.content = fullContent;
            assistantMessage.type = 'code';
          });
          
          // Parse the response and create files
          console.log('📁 Starting to parse content for files...');
          createWebsiteFromParsedContent(fullContent);
        },
        onError: (error: Error) => {
          runInAction(() => {
            assistantMessage.content = `Error: ${error.message}`;
            assistantMessage.type = 'error';
          });
        }
      });
      } else {
        // Subsequent messages: Use conversation continuation
        // Convert conversation history to Message format for streamConversation
        const messagesForLLM = conversationHistory.map((msg, index) => ({
          id: `msg-${index}`,
          role: msg.role,
          content: msg.content,
          timestamp: new Date()
        }));
        
        await llmClient.streamConversation(messagesForLLM, {
          onChunk: (chunk: string) => {
            // Check abort status safely
            if (chatStore.isAborted()) return;
            
            accumulatedContent += chunk;
            runInAction(() => {
              assistantMessage.content = accumulatedContent;
            });
          },
          onComplete: (fullContent: string) => {
            console.log('🤖 Conversation Response Received:', fullContent);
            console.log('🤖 Response Length:', fullContent.length);
            
            runInAction(() => {
              assistantMessage.content = fullContent;
              assistantMessage.type = 'code';
            });
            
            // Parse the response and create/update files
            console.log('📁 Starting to parse conversation response for files...');
            createWebsiteFromParsedContent(fullContent);
          },
          onError: (error: Error) => {
            runInAction(() => {
              assistantMessage.content = `Error: ${error.message}`;
              assistantMessage.type = 'error';
            });
          }
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      runInAction(() => {
        assistantMessage.content = `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`;
        assistantMessage.type = 'error';
      });
    } finally {
      runInAction(() => {
        chatStore.setStreaming(false);
      });
    }
  }, [createWebsiteFromParsedContent]);

  const continueConversation = useCallback(async (content: string) => {
    // Add user message
    chatStore.addMessage({ role: 'user', content });
    chatStore.setInput('');
    chatStore.setStreaming(true);
    chatStore.setAborted(false);

    // Add initial empty assistant message
    const assistantMessage = chatStore.addMessage({ 
      role: 'assistant', 
      content: '',
      type: 'text'
    });

    try {
      let accumulatedContent = '';
      
      // Get all messages for context
      const messages = chatStore.messages.slice(0, -1); // Exclude the empty assistant message
      
      // Stream response from LLM with conversation context (client-side)
      await llmClient.streamConversation(messages, {
        onChunk: (chunk: string) => {
          // Check abort status safely
          if (chatStore.isAborted()) return;
          
          accumulatedContent += chunk;
          runInAction(() => {
            assistantMessage.content = accumulatedContent;
          });
        },
        onComplete: (fullContent: string) => {
          runInAction(() => {
            assistantMessage.content = fullContent;
            assistantMessage.type = 'code';
          });
          
          // Parse any new content
          parseMessage(fullContent);
        },
        onError: (error: Error) => {
          runInAction(() => {
            assistantMessage.content = `Error: ${error.message}`;
            assistantMessage.type = 'error';
          });
        }
      });
    } catch (error) {
      console.error('Conversation error:', error);
      runInAction(() => {
        assistantMessage.content = `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`;
        assistantMessage.type = 'error';
      });
    } finally {
      runInAction(() => {
        chatStore.setStreaming(false);
      });
    }
  }, [parseMessage]);

  const stopGeneration = useCallback(() => {
    chatStore.stopGeneration();
  }, []);

  const clearMessages = useCallback(() => {
    chatStore.clearMessages();
    workbenchStore.setShowWorkbench(false);
  }, []);

  const regenerateLastResponse = useCallback(async () => {
    const messages = chatStore.messages;
    const lastUserMessage = messages.filter(m => m.role === 'user').pop();
    
    if (!lastUserMessage) return;

    // Remove the last assistant message if it exists
    if (messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
      chatStore.messages.pop();
    }

    // Regenerate response
    await continueConversation(lastUserMessage.content);
  }, [continueConversation]);

  return {
    sendMessage,
    continueConversation,
    stopGeneration,
    clearMessages,
    regenerateLastResponse,
    // Expose store state
    messages: chatStore.messages,
    isStreaming: chatStore.isStreaming,
    chatStarted: chatStore.chatStarted,
    input: chatStore.input,
    setInput: chatStore.setInput.bind(chatStore),
  };
};
