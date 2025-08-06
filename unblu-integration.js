/**
 * Unblu Integration Script
 * Handles loading and initialization of Unblu floating API
 */


class UnbluIntegration {
  constructor() {
    this.apiScriptPromise = null;
    this.scriptPromise = null;
    this.apiKey = '-DDOliuKS2qfCDl9-QOQFA';
    this.domain = 'https://services8.unblu.com';
  }

  /**
   * Load the Unblu Floating API script
   */
  loadApiScript() {
    if (this.apiScriptPromise) {
      return this.apiScriptPromise;
    }

    // If floating API is already available, resolve immediately
    if (window.unblu?.floating?.api) {
      console.log('Unblu Floating API already loaded');
      return Promise.resolve();
    }

    // Otherwise, load the API script
    this.apiScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${this.domain}/unblu/js-api/v8/floating/floating-api.min.js`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        console.log('Unblu Floating API script loaded successfully');
        resolve();
      };

      script.onerror = (error) => {
        console.error('Failed to load Unblu Floating API script:', error);
        reject(new Error('Failed to load Unblu Floating API script'));
      };

      document.head.appendChild(script);
    });

    return this.apiScriptPromise;
  }

  /**
   * Load the main Unblu script
   */
  loadScript() {
    if (this.scriptPromise) {
      return this.scriptPromise;
    }

    this.scriptPromise = new Promise((resolve, reject) => {
      if (window.unblu) {
        console.log('Unblu script already loaded');
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `${this.domain}/unblu/visitor.js?x-unblu-apikey=${this.apiKey}`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        console.log('Unblu script loaded successfully');
        resolve();
      };

      script.onerror = (error) => {
        console.error('Failed to load Unblu script:', error);
        reject(new Error('Failed to load Unblu script'));
      };

      document.head.appendChild(script);
    });

    return this.scriptPromise;
  }

  /**
   * Initialize the Unblu API
   */
  async initialize() {
    try {
      console.log('Starting Unblu initialization...');

      // Load the main script first
      await this.loadScript();

      // Check if the floating API is already available
      if (!window.unblu?.floating) {
        console.log('Loading Unblu Floating API...');
        await this.loadApiScript();

        // If we needed to load the floating API, we need to initialize it
        if (window.unblu?.floating?.api) {
          console.log('Initializing Unblu Floating API...');
          await window.unblu.floating.api.initialize();
        }
      }

      // At this point, the API should be available
      if (!window.unblu?.floating?.api) {
        throw new Error('Failed to load Unblu Floating API');
      }

      const { api } = window.unblu.floating;

      // If the API is already initialized, return it
      if (api.state === 'INITIALIZED') {
        console.log('Unblu API is ready');
        return api;
      }

      // If the API is initializing, wait for it to complete
      if (api.state === 'INITIALIZING') {
        console.log('Unblu API is initializing, waiting...');
        await new Promise((resolve, reject) => {
          const checkState = () => {
            if (api.state === 'INITIALIZED') {
              resolve();
            } else if (api.state === 'ERROR') {
              reject(new Error('Unblu API failed to initialize'));
            } else {
              setTimeout(checkState, 100);
            }
          };
          checkState();
        });
      }

      console.log('Unblu API is ready to use');
      return api;

    } catch (error) {
      console.error('Error initializing Unblu:', error);
      throw error;
    }
  }

  /**
   * Convenience method to get the Unblu API
   */
  async getApi() {
    return this.initialize();
  }
}

// Create a global instance
window.unbluIntegration = new UnbluIntegration();

// Wait for DOM to be ready before initializing
// No auto-initialization on DOMContentLoaded; Unblu is dormant until user action

// Utility: Check if Unblu is already initialized
function isUnbluInitialized() {
  return !!(window.unblu && window.unblu.floating?.api?.state === 'INITIALIZED');
}

// Utility: Check if Unblu snippet is injected
function isUnbluInjected() {
  return !!window.unblu;
}

// Utility: Inject meta tag if not present
function addUnbluMetaTag() {
  if (!document.querySelector('meta[name="unblu:named-area"]')) {
    const meta = document.createElement('meta');
    meta.name = 'unblu:named-area';
    meta.content = 'support-named-area';
    document.head.appendChild(meta);
    console.log('Meta tag for support area added.');
  } else {
    console.log('Meta tag for support area already present.');
  }
}

// Support chat function for technical support
async function startSupportChat() {

  // 1. Add meta tag
  addUnbluMetaTag();
  // 2. Inject snippet and API if not already done
  if (!isUnbluInjected() || !window.unblu.floating) {
    await window.unbluIntegration.loadScript();
    await window.unbluIntegration.loadApiScript();
  }
  // 3. Initialize API if not already initialized
  if (!isUnbluInitialized()) {
    await window.unbluIntegration.initialize();
  }
  // 4. Start conversation and log conversationId
  if (window.unblu?.floating?.api?.initializedApi) {
    try {
      await window.unblu.floating.api.initializedApi.startConversation("CHAT_REQUEST");

      removeMetaTag();
      // Wait for active conversation with ID before proceeding
      window.unblu.floating.api.initializedApi.getActiveConversation().then(conversation => {
        if (conversation && conversation.conversationId) {
          console.log('Started conversation with ID:', conversation.conversationId);
          window.unblu.floating.api.initializedApi.openConversation(conversation.conversationId);

          window.unblu.floating.api.initializedApi.ui.openIndividualUi();
          // Listen for state changes on this specific conversation
          conversation.on('conversationStateChange', (state) => {
            console.log('[unblu] Conversation state changed for ' + conversation.conversationId + ':', state);
            if (state === 'ENDED') {
              window.unblu.floating.api.initializedApi.ui.collapseIndividualUi();
              //window.unblu.floating.api.initializedApi.deinitialize();
            }
          });
        } else {
          console.warn('No active conversation found after starting.');
        }
      });
    } catch (err) {
      console.error('Failed to start support chat conversation:', err);
    }
  } else {
    console.warn('Unblu API is not available after attempted initialization.');
  }
};

// Banker chat function for relationship manager
async function startChatRM() {

  // 1. Inject snippet and API if not already done
  if (!isUnbluInjected() || !window.unblu.floating) {
    await window.unbluIntegration.loadScript();
    await window.unbluIntegration.loadApiScript();
  }
  // 2. Initialize API if not already initialized
  if (!isUnbluInitialized()) {
    await window.unbluIntegration.initialize();
  }
  // 3. Start conversation and log conversationId
  if (window.unblu?.floating?.api?.initializedApi) {
    try {
      await window.unblu.floating.api.initializedApi.startConversation("CHAT_REQUEST");
      // Wait for active conversation with ID before proceeding
      window.unblu.floating.api.initializedApi.getActiveConversation().then(conversation => {
        if (conversation && conversation.conversationId) {
          console.log('Started conversation with ID:', conversation.conversationId);
          window.unblu.floating.api.initializedApi.openConversation(conversation.conversationId);
          window.unblu.floating.api.initializedApi.ui.openIndividualUi();
          // Listen for state changes on this specific conversation
          conversation.on('conversationStateChange', (state) => {
            console.log('[unblu] Conversation state changed for ' + conversation.conversationId + ':', state);
            if (state === 'ENDED') {
              removeMetaTag();
              window.unblu.floating.api.initializedApi.ui.collapseIndividualUi();
              //window.unblu.floating.api.initializedApi.deinitialize();
            }
          });
        } else {
          console.warn('No active conversation found after starting.');
        }
      });
    } catch (err) {
      console.error('Failed to start banker chat conversation:', err);
    }
  } else {
    console.warn('Unblu API is not available after attempted initialization.');
  }
};



function removeMetaTag() {
  // Remove the meta tag if present
  const meta = document.querySelector('meta[name="unblu:named-area"]');
  if (meta) {
    meta.parentNode.removeChild(meta);
    console.log('[unblu] Meta tag removed');
  }
}


function removeUnbluScript() {
  const script = document.querySelector('script[src*="unblu/visitor.js"]');
  if (script) {
    script.parentNode.removeChild(script);
    console.log('[unblu] Unblu script removed');
  }
}
  
function removeUnbluFloatingApiScript() {
  const script = document.querySelector('script[src*="unblu/floating-api.js"]');
  if (script) {
    script.parentNode.removeChild(script);
    console.log('[unblu] Unblu floating API script removed');
  }
}