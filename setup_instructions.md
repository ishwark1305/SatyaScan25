
# SatyaScan: Setup & Demo Guide

## 🚀 Overview
SatyaScan is a high-performance, privacy-centric platform designed to combat fake news and digital scams using Gemini AI.

## 🛠 Project IDX Setup
1. **Clone the project** into your IDX workspace.
2. **Environment Variables**: Ensure your `API_KEY` (Gemini API) is set in your environment. IDX typically handles this via the secrets manager or `.env` files.
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Run Development Server**:
   ```bash
   npm start
   ```

## 🏗 Key Components
- **geminiService.ts**: Handles structured JSON analysis for Trust Scores.
- **TrustScore.tsx**: Visualizes the risk level using SVG and React hooks.
- **GlassCard.tsx**: Implements the futuristic UI requested.

## 📱 Mobile & Rural Workflow
1. **User Trigger**: User receives a suspicious WhatsApp message.
2. **Action**: User shares message to "SatyaScan Bot" (simulated in UI).
3. **Analysis**: Platform extracts metadata/text and runs Gemini analysis.
4. **Response**: A simple "Scam Alert" or "Verified" card is sent back to the user via WhatsApp API.

## 🕵️ WhatsApp Web Extension Strategy
To implement the "Right-Click Verify":
1. Use a standard Chrome Extension manifest.
2. Register a `contextMenu` item "Verify with SatyaScan".
3. On click:
   - Use `chrome.scripting.executeScript` to get `window.getSelection().toString()`.
   - Send text to `api/analyze`.
   - Open a glassmorphic sidebar/popup showing the Trust Score.

## 💎 Demo Highlights for Judges
- **Auto-Detection**: Paste a URL like `https://example-fake-news.com` and watch it trigger analysis without button clicks.
- **Bilingual Support**: AI generates precise Hindi explanations for rural accessibility.
- **Glassmorphism**: Observe the blurred backgrounds and neon accents that scale beautifully from mobile to 4K displays.
