# CÉLESTE AI: Intelligent Orchestration Suite

![Platform](https://img.shields.io/badge/Platform-Web%20Application-blue?style=for-the-badge&logo=google-chrome)
![Stack](https://img.shields.io/badge/Tech-Node.js%20%7C%20Three.js%20%7C%20Gemini%202.5-indigo?style=for-the-badge&logo=nodedotjs)
![Status](https://img.shields.io/badge/Status-Production%20Ready-emerald?style=for-the-badge)

---

## 🎓 Submission Context / Konteks Submisi

**Course:** AI Productivity and AI API Integration for Developers  
**Platform:** Kode.id (Partnerships H8)  
**Session:** 5 - Final Project / API Integration  
**Student:** Muhammad Rahmat Hidayat, S.Kom

> **English:** > This repository is submitted as the final deliverable for Session 5. It demonstrates the integration of Google Gemini API into a full-stack application, enhanced with advanced error handling (cascading fallback), multimodal capabilities, and a cinematic user interface.
>
> **Bahasa Indonesia:** > Repositori ini diajukan sebagai tugas akhir untuk Sesi 5. Proyek ini mendemonstrasikan integrasi Google Gemini API ke dalam aplikasi full-stack, yang diperkaya dengan penanganan error tingkat lanjut (cascading fallback), kemampuan multimodal, dan antarmuka pengguna yang sinematik.

---

## 📖 Project Overview

**Céleste AI** is not just a chatbot; it is a **Resilient AI Interface**. Designed to solve the common problem of API downtime and latency, Céleste employs a "Cascading Fallback Architecture". If the primary AI provider fails, the system automatically reroutes intelligence to secondary and tertiary models without user interruption.

**Céleste AI** bukan sekadar chatbot biasa; ini adalah **Antarmuka AI yang Tangguh**. Dirancang untuk mengatasi masalah umum _downtime_ API, Céleste menggunakan arsitektur "Cascading Fallback". Jika penyedia AI utama gagal/timeout, sistem secara otomatis mengalihkan permintaan ke model cadangan tanpa mengganggu pengalaman pengguna.

### ✨ Key Features (Fitur Utama)

#### 1. 🛡️ Triple-Layer Reliability Architecture (Backend)

The core logic in `index.js` ensures 99.9% uptime for chat requests:

- **Layer 1 (Primary):** **Google Gemini 2.5 Flash** — Ultra-fast response time.
- **Layer 2 (Fallback):** **OpenRouter (Arcee/Trinity)** — Activates if Gemini times out (>20s) or errors.
- **Layer 3 (Emergency):** **HuggingFace Inference (GLM-4)** — Last resort failsafe.

#### 2. 🎨 Cinematic Frontend Experience (UI/UX)

Moving away from boring chat interfaces, Céleste features:

- **Three.js Particle System:** A 3D ambient background representing neural networks.
- **Glassmorphism Design:** Modern, translucent UI built with **Tailwind CSS**.
- **GSAP Animations:** Smooth entry/exit animations for a "Software-as-a-Service" feel.

#### 3. 🧠 Advanced Power-User Tools

- **Multimodal Analysis:** Upload images/files for analysis (Powered by Gemini Vision -> Molmo -> NuMarkdown).
- **Data Visualization:** Automatically renders charts and flowcharts using **Mermaid.js**.
- **Scientific Rendering:** Supports LaTeX math equations via **KaTeX**.
- **Voice Synergy:** Real-time Text-to-Speech (TTS) and Speech-to-Text (STT) with synchronized UI controls.

---

## 🛠️ Technical Stack (Teknologi yang Digunakan)

| Component     | Technology           | Usage                                          |
| :------------ | :------------------- | :--------------------------------------------- |
| **Runtime**   | Node.js (v20+)       | Server-side execution environment.             |
| **Framework** | Express.js           | API routing and middleware handling.           |
| **AI Core**   | **Google GenAI SDK** | Primary intelligence provider.                 |
| **Visuals**   | Three.js & GSAP      | 3D background and interface animations.        |
| **Styling**   | Tailwind CSS         | Utility-first responsive styling.              |
| **Utilities** | Multer               | Handling file buffers for multimodal requests. |

---

## 📂 Project Structure (Struktur Folder)

```bash
GEMINI-CHATBOT-API/
├── public/                 # Client-side Assets
│   ├── index.html          # Main Interface (Single Page App)
│   ├── script.js           # Frontend Logic (WebSocket, UI State, TTS)
│   ├── manifest.json       # PWA Configuration
│   └── style.css           # Custom Overrides (Glass effects)
├── .env                    # Environment Variables (Excluded from Git)
├── .gitignore              # Git Configuration
├── index.js                # Main Backend Logic (Express + AI Fallbacks)
├── package.json            # Project Dependencies
└── README.md               # Documentation
```
## 🚀 Installation Guide

Follow these steps to run the project locally.

### Prerequisites
* **Node.js** (v18.x or higher)
* **Git**

### Step 1: Clone Repository
```bash
git clone [https://github.com/mrhdayat/gemini-chatbot-api.git](https://github.com/mrhdayat/gemini-chatbot-api.git)
cd gemini-chatbot-api
```

### Step 2: Install Dependencies
```Bash
npm install
```

### Step 3: Configure Environment
Create a .env file in the root directory and add your API keys: (Buat file .env di folder root dan masukkan API key Anda)

Cuplikan kode
```bash
# Primary Provider (Required for Session 5)
GEMINI_API_KEY=your_google_ai_studio_key_here
# Secondary Providers (Optional - for Fallback demo)
OPENROUTER_API_KEY=your_openrouter_key
HF_TOKEN=your_huggingface_token
```

### Step 4: Run Application
```Bash
node index.js
The server will start at: http://localhost:3000
```

### 📸 Usage Examples
- **Chat Integration:** Type any query to interact with Gemini 2.5 Flash.
- **Multimodal Task:** Click the 📎 icon to upload an image and ask Gemini to analyze it.
- **Diagram Generation:** Ask the AI to "Create a flowchart for a login process," and it will render a Mermaid diagram instantly.
- **Math Rendering:** Try asking for complex math formulas (e.g., "Show me the integral of x squared").
---

### 📄 License
- **Developed by:** Muhammad Rahmat Hidayat, S.Kom.
- **Submitted for** Kode.id / Hacktiv8 AI Developer Course.