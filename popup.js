document.addEventListener('DOMContentLoaded', async () => {
  const apiKeyInput = document.getElementById('apiKey');
  const enableToggle = document.getElementById('enableToggle');
  const saveBtn = document.getElementById('saveBtn');
  const testBtn = document.getElementById('testBtn');
  const statusDiv = document.getElementById('status');

  // Load saved settings
  const result = await chrome.storage.sync.get(['geminiApiKey', 'isEnabled']);
  apiKeyInput.value = result.geminiApiKey || '';
  
  if (result.isEnabled === false) {
    enableToggle.classList.remove('active');
  }

  // Toggle functionality
  enableToggle.addEventListener('click', () => {
    enableToggle.classList.toggle('active');
  });

  // Save settings
  saveBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    const isEnabled = enableToggle.classList.contains('active');

    if (!apiKey) {
      showStatus('Please enter your Gemini API key', 'error');
      return;
    }

    // Basic API key validation
    if (!apiKey.startsWith('AIza') || apiKey.length < 30) {
      showStatus('Invalid API key format. Please check your key.', 'error');
      return;
    }

    try {
      await chrome.storage.sync.set({
        geminiApiKey: apiKey,
        isEnabled: isEnabled
      });

      showStatus('Settings saved successfully!', 'success');
      
      // Notify content scripts about the change
      chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        if (tabs[0] && tabs[0].url.includes('leetcode.com')) {
          chrome.tabs.reload(tabs[0].id);
        }
      });

    } catch (error) {
      showStatus('Failed to save settings: ' + error.message, 'error');
    }
  });

  // Test API connection
  testBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      showStatus('Please enter your API key first', 'error');
      return;
    }

    testBtn.textContent = 'Testing...';
    testBtn.disabled = true;

    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=' + apiKey, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: 'Hello, this is a test. Please respond with "Connection successful!"'
            }]
          }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 50,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text;
        
        if (responseText.toLowerCase().includes('successful') || responseText.toLowerCase().includes('hello')) {
          showStatus('✅ Connection successful! Gemini 2.0 Flash is ready.', 'success');
        } else {
          showStatus('⚠️ Connection established but unexpected response.', 'success');
        }
      } else {
        const error = await response.json();
        throw new Error(error.error?.message || 'API request failed');
      }

    } catch (error) {
      showStatus('❌ Connection failed: ' + error.message, 'error');
    } finally {
      testBtn.textContent = 'Test Connection';
      testBtn.disabled = false;
    }
  });

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.classList.remove('hidden');
    
    setTimeout(() => {
      statusDiv.classList.add('hidden');
    }, 5000);
  }

  // Handle Enter key in API key input
  apiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      saveBtn.click();
    }
  });
});