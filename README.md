# SatyaScan: AI-Powered Fake News and Scam Detector

SatyaScan is a web application that helps users detect fake news, scams, and misinformation. It uses AI to analyze content from URLs or text snippets and provides a trust score, a verdict, and a detailed explanation.

## ✨ Features

*   **Content Analysis:** Analyze content from URLs or pasted text.
*   **AI-Powered Detection:** Uses Google Gemini to analyze the content and provide a trust score.
*   **Multi-language Support:** Explanations can be translated into various languages.
*   **User Authentication:** Sign up and log in to save your scan history.
*   **Scan History:** Review your past analyses.
*   **Responsive Design:** Works on both desktop and mobile devices.

### Installation

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## 🛠️ Tech Stack

*   **Frontend:** React, Vite, TypeScript
*   **AI:** Google Gemini
*   **Backend & Database:** Supabase
*   **Authentication:** Firebase
*   **Styling:** Tailwind CSS

## 📁 File Structure

```
.
├── README.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── App.tsx
├── components
│   ├── GlassCard.tsx
│   └── TrustScore.tsx
└── services
    ├── firebase.ts
    ├── geminiService.ts
    └── supabase.ts
```
