/**
 * Messaging System Utility
 * 
 * Provides type-safe message passing between popup, content scripts, and background.
 * Handles Chrome extension messaging with proper error handling and cleanup.
 */

import type { HalloweenMessage, MessageType } from '../../types';

/**
 * Message Response Type
 */
export interface MessageResponse {
  success: boolean;
  data?: any;
  error?: string;
}

/**
 * Message Listener Callback
 */
export type MessageListener = (
  message: HalloweenMessage,
  sender: chrome.runtime.MessageSender
) => void | Promise<void>;

/**
 * Send message to all content scripts in all tabs
 * Broadcasts a message to every active content script
 * 
 * @param message - The message to broadcast
 * @returns Promise that resolves when all messages are sent
 */
export async function sendToContentScripts(
  message: HalloweenMessage
): Promise<void> {
  console.log('🎃 [DEBUG - Messaging] sendToContentScripts called with message:', message);
  try {
    // Query all tabs
    console.log('🎃 [DEBUG - Messaging] Querying all tabs...');
    const tabs = await chrome.tabs.query({});
    console.log('🎃 [DEBUG - Messaging] Found tabs:', tabs.length, tabs.map(t => ({ id: t.id, url: t.url })));
    
    // Send message to each tab's content script
    const sendPromises = tabs.map(async (tab) => {
      if (!tab.id) {
        console.log('🎃 [DEBUG - Messaging] Skipping tab without ID');
        return;
      }
      
      console.log(`🎃 [DEBUG - Messaging] Sending message to tab ${tab.id} (${tab.url})...`);
      try {
        await chrome.tabs.sendMessage(tab.id, message);
        console.log(`🎃 [DEBUG - Messaging] ✅ Message sent successfully to tab ${tab.id}`);
      } catch (error) {
        // Silently handle errors for tabs without content scripts
        // or tabs that don't accept messages (chrome://, about:, etc.)
        console.debug(
          `[Messaging] Could not send to tab ${tab.id}:`,
          error instanceof Error ? error.message : 'Unknown error'
        );
        console.log(`🎃 [DEBUG - Messaging] ❌ Failed to send to tab ${tab.id}:`, error);
      }
    });
    
    console.log('🎃 [DEBUG - Messaging] Waiting for all messages to be sent...');
    await Promise.allSettled(sendPromises);
    console.log('🎃 [DEBUG - Messaging] All messages sent (or failed)');
  } catch (error) {
    console.error('[Messaging] Error broadcasting to content scripts:', error);
    console.error('🎃 [DEBUG - Messaging] Broadcast error details:', error);
    throw new Error(
      `Failed to broadcast message: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Send message to background service worker
 * 
 * @param message - The message to send
 * @returns Promise that resolves with the response from background
 */
export async function sendToBackground(
  message: HalloweenMessage
): Promise<MessageResponse> {
  try {
    const response = await chrome.runtime.sendMessage(message);
    return response as MessageResponse;
  } catch (error) {
    // Handle disconnected port or background not available
    if (error instanceof Error && error.message.includes('Receiving end does not exist')) {
      console.warn('[Messaging] Background service worker not available');
      return {
        success: false,
        error: 'Background service worker not available'
      };
    }
    
    console.error('[Messaging] Error sending to background:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Type guard to check if a message is a valid HalloweenMessage
 * 
 * @param message - The message to validate
 * @returns True if message is a valid HalloweenMessage
 */
function isHalloweenMessage(message: any): message is HalloweenMessage {
  if (!message || typeof message !== 'object') {
    return false;
  }
  
  const validTypes: MessageType[] = [
    'THEME_TOGGLE',
    'THEME_STATUS',
    'SOUND_TOGGLE',
    'PREFERENCES_UPDATE'
  ];
  
  return (
    typeof message.type === 'string' &&
    validTypes.includes(message.type as MessageType) &&
    typeof message.timestamp === 'number' &&
    message.payload !== undefined
  );
}

/**
 * Register a message listener with type guards and cleanup
 * Automatically validates incoming messages and provides cleanup function
 * 
 * @param callback - Function to call when a valid message is received
 * @returns Cleanup function to remove the listener
 */
export function onMessage(callback: MessageListener): () => void {
  console.log('🎃 [DEBUG - Messaging] onMessage: Registering message listener');
  const listener = (
    message: any,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response?: any) => void
  ): boolean | void => {
    console.log('🎃 [DEBUG - Messaging] onMessage: Raw message received:', message);
    console.log('🎃 [DEBUG - Messaging] onMessage: Sender:', sender);
    
    // Validate message structure
    if (!isHalloweenMessage(message)) {
      console.debug('[Messaging] Received invalid message:', message);
      console.log('🎃 [DEBUG - Messaging] onMessage: Message validation failed');
      return;
    }
    
    console.log('🎃 [DEBUG - Messaging] onMessage: Message validated successfully');
    
    try {
      console.log('🎃 [DEBUG - Messaging] onMessage: Calling callback...');
      // Call the callback with validated message
      const result = callback(message, sender);
      
      // Handle async callbacks
      if (result instanceof Promise) {
        console.log('🎃 [DEBUG - Messaging] onMessage: Callback returned Promise');
        result
          .then(() => {
            console.log('🎃 [DEBUG - Messaging] onMessage: Callback Promise resolved');
            sendResponse({ success: true });
          })
          .catch((error) => {
            console.error('[Messaging] Error in message handler:', error);
            console.error('🎃 [DEBUG - Messaging] onMessage: Callback Promise rejected:', error);
            sendResponse({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error'
            });
          });
        
        // Return true to indicate async response
        return true;
      }
      
      console.log('🎃 [DEBUG - Messaging] onMessage: Callback completed synchronously');
      sendResponse({ success: true });
    } catch (error) {
      console.error('[Messaging] Error in message handler:', error);
      console.error('🎃 [DEBUG - Messaging] onMessage: Callback threw error:', error);
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };
  
  // Register the listener
  chrome.runtime.onMessage.addListener(listener);
  console.log('🎃 [DEBUG - Messaging] onMessage: Listener registered with chrome.runtime.onMessage');
  
  // Return cleanup function
  return () => {
    try {
      chrome.runtime.onMessage.removeListener(listener);
      console.log('🎃 [DEBUG - Messaging] onMessage: Listener removed');
    } catch (error) {
      console.debug('[Messaging] Error removing listener:', error);
    }
  };
}

/**
 * Create a typed message with timestamp
 * Helper function to ensure messages have correct structure
 * 
 * @param type - Message type
 * @param payload - Message payload
 * @returns Properly formatted message
 */
export function createMessage<T extends MessageType>(
  type: T,
  payload: Extract<HalloweenMessage, { type: T }>['payload']
): Extract<HalloweenMessage, { type: T }> {
  return {
    type,
    timestamp: Date.now(),
    payload
  } as Extract<HalloweenMessage, { type: T }>;
}
