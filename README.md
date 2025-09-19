# 🌟 Dreamweaver

> *A learning journey into AI-powered web development*

An experimental AI website builder I built to explore modern development concepts and LLM integration. What started as curiosity about "how do tools like v0.dev work?" turned into a deep dive into streaming APIs, real-time systems, and AI prompt engineering.

## 🎬 Demo

https://github.com/user-attachments/assets/dca04aab-fb0b-41f1-a7b0-65fa785870a6



## 🎓 What I Learned

This project became my playground for exploring concepts I'd been wanting to understand:

### **LLM Integration & Streaming**
- **Real-time streaming responses** - Learning to handle partial data and build UI that updates as AI "thinks"
- **Prompt engineering** - Discovered how much prompt structure affects output quality
- **AI conversation context** - Managing context windows and maintaining conversation flow
- **Error handling** - Graceful degradation when APIs fail or rate limit

### **State Management with MobX**
- **First time using MobX** - Coming from Redux, the simplicity was refreshing!
- **Reactive programming** - UI automatically updates when observables change
- **Store architecture** - Organizing chat, files, and workbench state cleanly
- **Performance** - Learning when to use `observer()` vs regular components

### **Real-time File Management**
- **In-memory file systems** - Building dynamic file structures in the browser
- **Live preview generation** - Injecting CSS/JS into HTML on the fly
- **Content parsing** - Extracting code blocks from streaming AI responses
- **File persistence** - Using LocalForage for client-side storage

## 🛠️ The Result

What emerged was a chat interface where you describe a website and watch it generate in real-time:

- **Conversational UI** - Natural language website creation
- **Live code generation** - HTML, CSS, and JavaScript appear as you watch
- **Instant preview** - See your website render immediately
- **Prompt enhancement** - AI automatically improves basic prompts
- **Full code access** - Browse and understand all generated files

## 🚀 Try It Out

```bash
git clone https://github.com/yourusername/dreamweaver.git
cd dreamweaver
npm install
cd backend && npm install && cd ..

# Add your LLM API keys to backend/config.js
npm run dev:full
```

Open [http://localhost:5173](http://localhost:5173) and start experimenting!

## 🧠 Tech Stack Choices

**Frontend:**
- **React 18 + TypeScript** - Type safety and modern React features
- **MobX** - Simpler than Redux for reactive state management
- **UnoCSS** - Performance-focused utility CSS
- **Monaco Editor** - VSCode-like code viewing experience

**Backend:**
- **Node.js + Express** - Simple server for API endpoints
- **OpenAI/Anthropic APIs** - LLM integration for AI features
- **Streaming responses** - Real-time user experience

## 🔍 Interesting Problems Solved

1. **Streaming parser** - Handling partial responses and extracting code blocks
2. **Dynamic content injection** - Adding CSS/JS to HTML for live preview  
3. **Context management** - Maintaining conversation state across requests
4. **Performance optimization** - Preventing unnecessary re-renders during streaming
5. **Error recovery** - Graceful handling of API failures and malformed responses

## 🤔 What I'd Do Differently

Looking back, some things I learned the hard way:

- **Start with simpler state** - MobX was great, but I over-complicated the initial stores
- **Error boundaries earlier** - Should have added them from the start
- **Better prompt design** - Spent too much time tweaking the system prompt
- **Mobile-first approach** - Desktop-first made mobile responsive harder
- **Testing strategy** - Should have written tests for the streaming logic

## 🔮 What's Next

Still exploring and learning! Want to dive deeper into:
- Multiple LLM provider support
- Exporting generated codebases to zip files

## 📄 License

MIT License - built for learning, shared for others to learn from!

---

*Learning in public, one commit at a time* ✨
