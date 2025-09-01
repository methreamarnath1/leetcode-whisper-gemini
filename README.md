# 🚀 LeetCode Whisper - Gemini 2.0 Flash Edition

An enhanced Chrome extension that provides AI-driven hints for LeetCode problems using Google's powerful Gemini 2.0 Flash model. Get intelligent, step-by-step guidance without spoiling the solution!

## ✨ Features

- **🤖 AI-Powered Hints**: Get contextual hints powered by Gemini 2.0 Flash
- **🎯 Multiple Hint Types**: 
  - General hints to get you started
  - High-level approach guidance
  - Coding hints with data structures
  - Time/Space complexity analysis
- **🎨 Beautiful UI**: Modern, responsive interface with dark mode support
- **⚡ Fast & Efficient**: Lightweight extension with smooth performance
- **🔒 Privacy First**: Your API key is stored locally and never shared
- **📱 Mobile Friendly**: Responsive design that works on all screen sizes

## 🛠️ Installation

### Method 1: Install from Source (Recommended)

1. **Get Your Gemini API Key**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key (it's free!)
   - Copy the API key for later use

2. **Download the Extension**
   - Clone or download this repository
   - Extract the files if downloaded as ZIP

3. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the extension folder containing `manifest.json`

4. **Configure the Extension**
   - Click the extension icon in Chrome toolbar
   - Paste your Gemini API key
   - Enable the extension and save settings

### Method 2: Build from Source

```bash
# Clone the repository
git clone https://github.com/yourusername/leetcode-whisper-gemini.git
cd leetcode-whisper-gemini

# Install dependencies (optional)
npm install

# Build the extension
npm run build

# The built extension will be in the 'dist' folder
# Load this folder in Chrome Extensions
```

## 📖 How to Use

1. **Navigate to any LeetCode problem** (e.g., https://leetcode.com/problems/two-sum/)

2. **Click the "Get AI Hint" button** that appears below the problem description

3. **Choose your hint type**:
   - **Get Approach**: High-level strategy and key insights
   - **Code Hint**: Data structures and algorithm patterns
   - **Time/Space Complexity**: Analysis of optimal solutions
   - **General Hint**: Quick nudge in the right direction

4. **Get progressive hints** without spoiling the solution

## 🔧 Configuration

### API Key Setup
- The extension uses Google's Gemini 2.0 Flash model
- Get a free API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
- No credit card required for the free tier
- Rate limits: 15 requests per minute, 1500 requests per day

### Settings Options
- **Enable/Disable**: Toggle the extension on/off
- **API Key Management**: Securely store your Gemini API key
- **Connection Testing**: Verify your API key works correctly

## 🎨 Screenshots

### Extension Popup
The sleek popup interface for configuring your API key and settings.

### Hints Panel
Get contextual AI hints without leaving the LeetCode page.

### Multiple Hint Types
Choose from different types of hints based on what you need.

## 🚀 What's New in Version 2.0

- **🔄 Upgraded to Gemini 2.0 Flash**: Latest and most powerful model
- **🎨 Redesigned UI**: Modern, beautiful interface
- **📱 Mobile Support**: Responsive design for all devices
- **🌙 Dark Mode**: Automatic dark mode support
- **⚡ Better Performance**: Faster loading and smoother animations
- **🔒 Enhanced Security**: Improved API key handling and storage

## 🆚 Comparison with Original

| Feature | Original Extension | Gemini 2.0 Edition |
|---------|-------------------|-------------------|
| AI Model | Various providers | Gemini 2.0 Flash |
| UI Design | Basic | Modern & Beautiful |
| Mobile Support | Limited | Full responsive |
| Dark Mode | No | Yes |
| Hint Types | Basic | 4 specialized types |
| Performance | Good | Excellent |
| API Cost | Varies | Free tier available |

## 🔒 Privacy & Security

- **Local Storage**: Your API key is stored locally in Chrome
- **No Data Collection**: We don't collect any personal information
- **Secure Communication**: All API calls use HTTPS
- **Open Source**: Full code transparency

## 🛠️ Development

### Project Structure
```
leetcode-whisper-gemini/
├── manifest.json          # Chrome extension manifest
├── content.js             # Content script for LeetCode pages
├── background.js          # Service worker background script
├── popup.html             # Extension popup interface
├── popup.js               # Popup logic and settings
├── styles.css             # Extension UI styles
├── package.json           # Project configuration
└── README.md              # This file
```

### Building and Packaging

```bash
# Development build
npm run dev

# Create production package
npm run package

# Clean build artifacts
npm run clean
```

### Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Original LeetCode Whisper project by [Piyush Garg](https://github.com/piyushgarg-dev)
- Google's Gemini AI team for the powerful language model
- LeetCode for providing an excellent platform for coding practice

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/leetcode-whisper-gemini/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/leetcode-whisper-gemini/discussions)
- **Email**: your.email@example.com

## 🚀 Roadmap

- [ ] Support for more coding platforms (HackerRank, CodeForces)
- [ ] Offline hint caching
- [ ] Custom hint templates
- [ ] Progress tracking and analytics
- [ ] Team collaboration features
- [ ] Integration with popular code editors

---

**Happy Coding! 🎉**

Made with ❤️ for the coding community