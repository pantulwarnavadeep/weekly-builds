# Prompt Enhancer UI

A React + Vite web app that turns rough prompt ideas into polished, AI-ready prompts using a server-side Gemini proxy.

## Features

- Optimize raw prompt ideas into structured prompts
- Save and switch between named chat sessions
- Use prompt templates like blog post, product description, code review, and meeting summary
- Get prompt quality feedback for role, context, task, and output format
- Copy generated output and export sessions as Markdown
- Backend proxy protects the Gemini API key from the browser

## Setup

1. Copy `.env.example` or create `.env` in `prompt-enhancer-ui/`
2. Add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

3. Install dependencies:

```bash
cd prompt-enhancer-ui
npm install
```

4. Run the app locally:

```bash
npm run dev
```

5. Run the API proxy in another terminal:

```bash
npm run server
```

The app uses Vite to proxy `/api` requests to `http://localhost:3000` during development.

## Production

Build the frontend and serve it with the backend:

```bash
npm run build
npm start
```

## Project structure

- `src/App.jsx` — main UI, session state, prompt workflow
- `src/api/gemini.js` — frontend API wrapper for `/api/optimize` and `/api/generate`
- `server.js` — Express proxy that sends requests to Gemini
- `src/promptTemplates.js` — reusable prompt templates

## Why this project stands out

This project is more than a chat UI; it is a prompt engineering assistant that helps users learn how to craft better prompts, save their work, and reuse templates for common tasks.
