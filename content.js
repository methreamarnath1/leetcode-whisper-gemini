// Content script that runs on LeetCode problem pages
class LeetCodeWhisper {
  constructor() {
    this.apiKey = null;
    this.isEnabled = true;
    this.whisperButton = null;
    this.hintsPanel = null;
    this.currentProblem = null;
    this.init();
  }

  async init() {
    // Wait for page to load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  async setup() {
    // Get settings from storage
    const result = await chrome.storage.sync.get(['geminiApiKey', 'isEnabled']);
    this.apiKey = result.geminiApiKey;
    this.isEnabled = result.isEnabled !== false;

    if (!this.isEnabled) return;

    // Wait for LeetCode UI to load
    this.waitForElement('[data-cy="question-title"]', () => {
      this.createUI();
      this.extractProblemData();
    });
  }

  waitForElement(selector, callback, timeout = 10000) {
    const startTime = Date.now();
    
    const checkElement = () => {
      const element = document.querySelector(selector);
      if (element) {
        callback();
      } else if (Date.now() - startTime < timeout) {
        setTimeout(checkElement, 100);
      }
    };
    
    checkElement();
  }

  createUI() {
    // Create the whisper button
    this.createWhisperButton();
    // Create the hints panel
    this.createHintsPanel();
  }

  createWhisperButton() {
    const buttonContainer = document.querySelector('.flex.w-full.flex-1.flex-col.gap-4.overflow-y-auto') || 
                           document.querySelector('[data-track-load="description_content"]') ||
                           document.querySelector('.question-content');
    
    if (!buttonContainer || document.querySelector('#whisper-button')) return;

    const whisperBtn = document.createElement('button');
    whisperBtn.id = 'whisper-button';
    whisperBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      Get AI Hint
    `;
    whisperBtn.className = 'whisper-btn';
    whisperBtn.addEventListener('click', () => this.getHint());

    buttonContainer.appendChild(whisperBtn);
    this.whisperButton = whisperBtn;
  }

  createHintsPanel() {
    if (document.querySelector('#hints-panel')) return;

    const panel = document.createElement('div');
    panel.id = 'hints-panel';
    panel.className = 'hints-panel';
    panel.innerHTML = `
      <div class="hints-header">
        <h3>🤖 AI Hints - Powered by Gemini 2.0 Flash</h3>
        <button id="close-hints" class="close-btn">&times;</button>
      </div>
      <div class="hints-content">
        <div id="hints-loading" class="loading hidden">
          <div class="spinner"></div>
          <p>Getting hint from Gemini 2.0 Flash...</p>
        </div>
        <div id="hints-list"></div>
        <div class="hints-actions">
          <button id="get-approach" class="hint-action-btn">Get Approach</button>
          <button id="get-code-hint" class="hint-action-btn">Code Hint</button>
          <button id="get-complexity" class="hint-action-btn">Time/Space Complexity</button>
          <button id="clear-hints" class="hint-action-btn secondary">Clear</button>
        </div>
      </div>
    `;

    document.body.appendChild(panel);
    this.hintsPanel = panel;

    // Add event listeners
    document.getElementById('close-hints').addEventListener('click', () => {
      panel.classList.remove('show');
    });

    document.getElementById('get-approach').addEventListener('click', () => {
      this.getHint('approach');
    });

    document.getElementById('get-code-hint').addEventListener('click', () => {
      this.getHint('code');
    });

    document.getElementById('get-complexity').addEventListener('click', () => {
      this.getHint('complexity');
    });

    document.getElementById('clear-hints').addEventListener('click', () => {
      document.getElementById('hints-list').innerHTML = '';
    });
  }

  extractProblemData() {
    const title = document.querySelector('[data-cy="question-title"]')?.textContent?.trim();
    const description = document.querySelector('[data-track-load="description_content"]')?.textContent?.trim();
    const difficulty = document.querySelector('[diff]')?.textContent?.trim();
    const tags = Array.from(document.querySelectorAll('a[href*="/tag/"]')).map(tag => tag.textContent.trim());

    this.currentProblem = {
      title,
      description,
      difficulty,
      tags
    };
  }

  async getHint(type = 'general') {
    if (!this.apiKey) {
      this.showError('Please set your Gemini API key in the extension popup first.');
      return;
    }

    if (!this.currentProblem?.title) {
      this.extractProblemData();
    }

    this.showLoading(true);
    this.hintsPanel.classList.add('show');

    try {
      const prompt = this.buildPrompt(type);
      const hint = await this.callGeminiAPI(prompt);
      this.displayHint(hint, type);
    } catch (error) {
      this.showError(`Failed to get hint: ${error.message}`);
    } finally {
      this.showLoading(false);
    }
  }

  buildPrompt(type) {
    const problem = this.currentProblem;
    let prompt = `Problem: ${problem.title}\nDifficulty: ${problem.difficulty}\n\nDescription:\n${problem.description}\n\n`;

    switch (type) {
      case 'approach':
        prompt += "Please provide a high-level approach to solve this problem. Don't give the complete solution, just the key insights and strategy. Format your response with clear sections.";
        break;
      case 'code':
        prompt += "Please provide a coding hint for this problem. Give me the key data structures I should use and the main algorithm pattern, but don't write the complete code. Include a small code snippet showing the structure if helpful.";
        break;
      case 'complexity':
        prompt += "Please analyze the time and space complexity for the optimal solution to this problem. Explain why this complexity is achieved and if there are trade-offs between different approaches.";
        break;
      default:
        prompt += "Please provide a helpful hint to get me started on this problem. Don't solve it completely, just give me a nudge in the right direction with the key insight I need.";
    }

    return prompt;
  }

  async callGeminiAPI(prompt) {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=' + this.apiKey, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'API request failed');
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }

  displayHint(hint, type) {
    const hintsList = document.getElementById('hints-list');
    const hintElement = document.createElement('div');
    hintElement.className = 'hint-item';
    
    const typeLabels = {
      general: '💡 General Hint',
      approach: '🎯 Approach',
      code: '💻 Code Hint',
      complexity: '⚡ Complexity Analysis'
    };

    hintElement.innerHTML = `
      <div class="hint-header">
        <strong>${typeLabels[type] || '💡 Hint'}</strong>
        <span class="hint-timestamp">${new Date().toLocaleTimeString()}</span>
      </div>
      <div class="hint-text">${this.formatHintText(hint)}</div>
    `;

    hintsList.appendChild(hintElement);
    hintElement.scrollIntoView({ behavior: 'smooth' });
  }

  formatHintText(text) {
    // Convert markdown-like formatting to HTML
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  showLoading(show) {
    const loading = document.getElementById('hints-loading');
    if (show) {
      loading.classList.remove('hidden');
    } else {
      loading.classList.add('hidden');
    }
  }

  showError(message) {
    const hintsList = document.getElementById('hints-list');
    const errorElement = document.createElement('div');
    errorElement.className = 'hint-item error';
    errorElement.innerHTML = `
      <div class="hint-header">
        <strong>❌ Error</strong>
      </div>
      <div class="hint-text">${message}</div>
    `;
    hintsList.appendChild(errorElement);
    this.hintsPanel.classList.add('show');
  }
}

// Initialize the extension when the page loads
new LeetCodeWhisper();