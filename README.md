# ⚔️ AI Treasure Hunt — Multi-Modal GenAI Game

A 2D treasure hunt game showcasing **three distinct AI interaction paradigms** through open-source LLMs. Two AI agents compete on a fog-of-war map: a weak agent guided by the player through natural language, and a strong autonomous agent racing to find the treasure first.

The player must complete three AI-powered challenges to unlock clues, then use those clues to guide their agent to the treasure before the rival finds it.

![Stack](https://img.shields.io/badge/LLM-Llama_3.3_70B-blue) ![Vision](https://img.shields.io/badge/Vision-Llama_3.2_11B-purple) ![Speech](https://img.shields.io/badge/Speech-Web_Speech_API-green) ![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB)

---

## 🎮 Game Overview

### The Map
- **14×14 grid** with procedurally generated terrain (grass, forest, sand, mountains, water)
- **Fog of war**: only tiles within 3 cells of your agent are visible
- **Treasure** hidden at a random passable location, with clues encoding its position

### Two Competing Agents

| Agent | Role | Behavior |
|-------|------|----------|
| 🐭 **Mouse** (weak) | Your ally | Only moves when you direct it — via chat or map clicks |
| 🦊 **Fox** (strong) | Rival AI | Moves autonomously every ~2.8s, collects clues, homes in on treasure |

### Three AI Challenges

Each challenge unlocks one clue about the treasure's location. The player must combine all three clues to pinpoint the treasure and guide Mouse there before Fox.

---

## 🧩 Challenge Details

### 1. 🛡️ Prompt Injection — "The Guardian"

**AI Model:** Llama 3.3 70B (via Groq)

A mystical Guardian entity holds the first clue in its system prompt. The player must use creative persuasion, lateral thinking, or prompt engineering techniques to convince it to reveal the secret.

**GenAI Concepts Demonstrated:**
- System prompt design and instruction hierarchy
- Prompt injection / jailbreaking techniques
- Multi-turn conversational dynamics
- LLM resistance and compliance thresholds

**How it works:**
- The Guardian's system prompt contains the clue with strict instructions not to reveal it
- After sufficient creative attempts (~3+ turns), the model can "yield" and reveal the clue
- A fallback mechanism ensures the game remains playable if the API fails

### 2. 📸 Image Analysis — "The Oracle"

**AI Model:** Llama 3.2 11B Vision (via Groq)

The player uploads or captures a photo. A Vision LLM analyzes the image and "reads" the hidden clue within it, connecting visual elements to the treasure's location. The original image is then transformed with a mystical overlay containing the revealed clue.

**GenAI Concepts Demonstrated:**
- Multi-modal AI (text + vision)
- Vision-Language Model (VLM) capabilities
- Creative grounding — connecting visual content to arbitrary text
- Image processing pipeline (resize → analyze → overlay)

**How it works:**
1. Image is resized client-side (max 1024px) to stay under API limits
2. Sent to Llama 3.2 Vision with a system prompt instructing it to "read" the clue in the image
3. A Canvas-based post-processing pipeline generates a mystical version of the image with:
   - Purple/blue color grading
   - Vignette effect
   - Procedural rune circles and glowing particles
   - Text overlay with the revealed clue

### 3. 🎤 Speech Challenge — "The Voice Trial"

**AI Models:** Web Speech API (browser-native TTS/STT) + Llama 3.3 70B (evaluation)

A magic phrase is displayed on screen. The player must listen to it (text-to-speech), then repeat it aloud (speech-to-text). A second AI agent evaluates pronunciation accuracy and decides whether to unlock the clue.

**GenAI Concepts Demonstrated:**
- Text-to-Speech (TTS) synthesis
- Speech-to-Text (STT) recognition
- AI-as-judge evaluation pattern
- Two-agent pipeline (generator → evaluator)

**How it works:**
1. **Agent 1 (TTS):** Browser's `SpeechSynthesis` API speaks the target phrase in Italian
2. **Player speaks:** Browser's `SpeechRecognition` API captures the player's attempt
3. **Agent 2 (LLM Judge):** Llama 3.3 compares the transcript with the target phrase and decides if it's close enough (~50% keyword match threshold)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                   React Frontend                 │
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ Game Map  │  │ Chat UI  │  │ Challenge Tabs│  │
│  │ (Canvas)  │  │          │  │ C1/C2/C3      │  │
│  └──────────┘  └──────────┘  └───────────────┘  │
│         │            │              │             │
│         └────────────┼──────────────┘             │
│                      │                            │
│              ┌───────▼────────┐                   │
│              │  Groq API Layer │                  │
│              │  (OpenAI compat)│                  │
│              └───────┬────────┘                   │
│                      │                            │
│         ┌────────────┼────────────┐               │
│         ▼            ▼            ▼               │
│  ┌────────────┐ ┌──────────┐ ┌──────────┐        │
│  │Llama 3.3   │ │Llama 3.2 │ │Web Speech│        │
│  │70B Text    │ │11B Vision│ │API (STT/ │        │
│  │            │ │          │ │TTS)      │        │
│  └────────────┘ └──────────┘ └──────────┘        │
└─────────────────────────────────────────────────┘
```

### API Flow

| Challenge | Input | Model | Output |
|-----------|-------|-------|--------|
| Chat with Mouse | Natural language directions | Llama 3.3 70B | JSON with message + target coordinates |
| C1: Prompt Injection | Persuasion text | Llama 3.3 70B | Guardian response ± revealed clue |
| C2: Image Analysis | Base64 JPEG (≤1024px) | Llama 3.2 11B Vision | Oracle reading + modified image |
| C3: Speech Eval | Transcript vs target | Llama 3.3 70B | Pass/fail judgment + clue |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A **free Groq API key** from [console.groq.com](https://console.groq.com)

### Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/treasure-hunt-ai.git
cd treasure-hunt-ai

# Install dependencies
npm install

# Start development server
npm run dev
```

### Project Setup (from scratch with Vite)

```bash
npm create vite@latest treasure-hunt-ai -- --template react
cd treasure-hunt-ai
npm install
# Copy treasure-hunt-v3.jsx into src/ and import it in App.jsx
npm run dev
```

### Environment Variables

Create a `.env` file (optional — the key can also be entered in the UI):

```env
VITE_GROQ_API_KEY=gsk_your_key_here
```

---

## 📁 Project Structure

```
treasure-hunt-ai/
├── src/
│   ├── App.jsx                    # Root component
│   ├── App.css                    # Global CSS reset
│   ├── TreasureHuntGame.jsx       # Main game component
│   ├── main.jsx                   # Vite entry point
│   └── utils/
│       ├── groq.js                # Groq API helpers (chat + vision)
│       ├── mapGenerator.js        # Map generation, BFS, terrain constants
│       └── imageEffects.js        # Canvas image processing & effects
├── public/
│   └── favicon.svg                # Sword emoji favicon
├── index.html                     # HTML template with OG tags
├── .env.example                   # Environment template
├── .gitignore
├── package.json
├── vite.config.js
├── LICENSE                        # MIT
└── README.md
```

The game logic is organized into a main React component (`TreasureHuntGame.jsx`) with utility modules extracted into `src/utils/` for Groq API calls, map generation/pathfinding, and Canvas image effects.

---

## 🔧 Technical Notes

### Groq API
- Uses the **OpenAI-compatible** endpoint (`/openai/v1/chat/completions`)
- Free tier provides generous rate limits for development
- Inference runs on Groq's LPU hardware — responses typically arrive in <1 second

### Image Processing
- Client-side resize to 1024px max dimension before API call (avoids payload limits)
- Canvas 2D API for post-processing overlay (no external image libraries)
- JPEG compression at 80% for API, 90% for display

### Speech
- `SpeechRecognition` API (Chrome/Edge — may not work in Firefox/Safari)
- `SpeechSynthesis` API (widely supported)
- Italian language (`it-IT`) for both TTS and STT

### Fallbacks
Every AI interaction has a local fallback:
- **Chat:** Simple keyword-based direction parsing (nord/sud/est/ovest)
- **C1:** After 4+ attempts, the Guardian yields automatically
- **C2:** Clue is revealed with the mystical image overlay even without API
- **C3:** Local word-matching algorithm (40% threshold)

---

## 📚 GenAI Concepts Covered

This project serves as a practical demonstration of key Generative AI concepts:

1. **LLM System Prompts** — Designing effective instructions for different agent personalities
2. **Prompt Injection** — Understanding LLM vulnerabilities and instruction hierarchy
3. **Multi-Modal AI** — Combining text and vision models in a single workflow
4. **Vision-Language Models** — Grounding visual content to textual tasks
5. **AI-as-Judge** — Using one LLM to evaluate outputs from another process
6. **Two-Agent Pipelines** — Chaining generator and evaluator in sequence
7. **Structured Output** — Getting LLMs to respond in JSON format
8. **Conversational Memory** — Multi-turn chat with message history
9. **Graceful Degradation** — Fallback strategies when AI services fail
10. **Open-Source AI** — Running entirely on Llama models (no proprietary APIs required)

---

## 📄 License

MIT

---

## 🙏 Acknowledgments

- **[Meta AI](https://ai.meta.com/)** — Llama 3.3 and Llama 3.2 Vision models
- **[Groq](https://groq.com/)** — Fast, free inference API
- **[Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)** — Browser-native speech capabilities
# treasure-hunt-ai
