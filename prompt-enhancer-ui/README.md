# Prompt Enhancer UI

Transform raw ideas into polished AI prompts with this intelligent prompt engineering tool powered by Google Gemini AI.

## 🚀 Features

### Core Functionality
- **Prompt Optimization**: Transform raw prompts into structured, high-quality prompts using AI
- **Session Management**: Save and manage multiple prompt engineering sessions
- **Prompt Templates**: Pre-built templates for common use cases
- **Quality Validation**: Real-time validation of prompt structure against best practices
- **Export Sessions**: Download sessions as Markdown files for documentation

### Quality & Performance
- **Error Handling**: Comprehensive error boundaries and graceful error recovery
- **User Feedback**: Toast notifications for all user actions
- **Input Validation**: Client-side and server-side validation of all inputs
- **Request Timeouts**: 30-second timeout protection for all API requests
- **Performance Optimization**: Code splitting, lazy loading, and efficient caching

### Developer Experience
- **Well-Organized Code**: Modular structure with clear separation of concerns
- **Documentation**: Comprehensive comments and setup guides
- **Type Safety**: Properly structured data and validation functions
- **Security**: Environment-based configuration, input sanitization, CORS protection

### Accessibility
- **ARIA Labels**: Full screen reader support with proper ARIA attributes
- **Keyboard Navigation**: Complete keyboard support for all interactive elements
- **Focus Management**: Clear focus indicators and focus trapping where needed
- **Motion Preferences**: Respects user's reduced motion preferences

## 📋 Installation & Setup

### Prerequisites
- Node.js >= 16.0.0
- npm >= 8.0.0
- Google Gemini API key ([Get one here](https://aistudio.google.com/apikey))

### Quick Start

1. **Clone or navigate to the project directory**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create `.env` file**:
   ```bash
   cp .env.example .env
   ```

4. **Add your Gemini API key**:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

5. **Start development servers** (in separate terminals):
   ```bash
   # Terminal 1: Frontend (Vite) on http://localhost:5173
   npm run dev

   # Terminal 2: Backend (Express) on http://localhost:3000
   npm run server
   ```

6. **Open** [http://localhost:5173](http://localhost:5173) in your browser

### For Production

```bash
# Build the project
npm run build

# Start production server (serves from dist/)
npm start
```

See [SETUP.md](SETUP.md) for detailed setup instructions.

## 🏗️ Architecture

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Markdown**: React Markdown
- **State Management**: React Hooks

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **AI Engine**: Google Generative AI (Gemini 1.5 Flash)

### Key Components

```
src/
├── api/
│   └── gemini.js           # API client with validation & error handling
├── components/
│   ├── ErrorBoundary.jsx   # React error boundary
│   └── Toast.jsx            # Toast notification system
├── constants/
│   └── index.js             # Application constants
├── utils/
│   ├── validation.js        # Input validation functions
│   ├── errorHandler.js      # Error handling utilities
│   └── helpers.js           # Common helper functions
├── App.jsx                  # Main application component
├── index.css               # Global styles
└── promptTemplates.js      # Template definitions
```

## 🔒 Security Features

1. **Input Validation**
   - Client-side and server-side validation of all inputs
   - Prompt length limited to 5,000 characters
   - Request body limited to 10KB

2. **Environment Management**
   - Secrets stored in `.env` (never committed)
   - Environment-specific configurations
   - Node environment checks

3. **CORS Protection**
   - Configurable CORS origin
   - Secure cross-origin requests

4. **Error Handling**
   - No sensitive data in error messages (production)
   - Graceful error recovery
   - Timeout protection for all requests

## 📚 API Endpoints

### POST `/api/optimize`
Optimize a raw prompt into a structured prompt.

**Request**:
```json
{
  "prompt": "write a blog about react hooks",
  "tone": "Balanced",
  "outputStyle": "Detailed"
}
```

**Response**:
```json
{
  "optimizedPrompt": "- Role: ...\n- Context: ..."
}
```

### POST `/api/generate`
Generate a response for a structured prompt.

**Request**:
```json
{
  "prompt": "structured prompt..."
}
```

**Response**:
```json
{
  "result": "generated response..."
}
```

### GET `/health`
Health check endpoint.

## ⚙️ Configuration

### Environment Variables

```env
# Required
GEMINI_API_KEY=your_key_here

# Optional
PORT=3000                      # Server port
CORS_ORIGIN=*                 # CORS origin
NODE_ENV=development          # Environment mode
```

### Constants

Edit [src/constants/index.js](src/constants/index.js) to customize:
- Tone options
- Output style options
- Request timeout (30s default)
- Prompt length limits (5000 chars default)

## 🎯 Key Improvements Made

### Error Handling & Validation
- ✅ Comprehensive error boundaries
- ✅ Input validation on client and server
- ✅ User-friendly error messages
- ✅ Toast notifications for all actions
- ✅ Request timeout protection

### Code Quality
- ✅ Modular and organized code structure
- ✅ Comprehensive JSDoc comments
- ✅ Separation of concerns
- ✅ Reusable utility functions
- ✅ Type-safe data structures

### Security
- ✅ Environment variable protection
- ✅ Input sanitization
- ✅ CORS configuration
- ✅ Request size limits
- ✅ API key validation

### Performance
- ✅ Code splitting
- ✅ Lazy loading
- ✅ Session caching in localStorage
- ✅ Optimized CSS
- ✅ Production build optimization

### Accessibility
- ✅ ARIA labels and roles
- ✅ Keyboard navigation support
- ✅ Focus management
- ✅ Screen reader support
- ✅ Reduced motion preferences

### User Experience
- ✅ Toast notifications
- ✅ Loading states
- ✅ Clear error messages
- ✅ Responsive design
- ✅ Smooth animations

## 📝 Development Commands

- `npm run dev` - Start Vite dev server
- `npm run server` - Start Express server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run code quality checks
- `npm start` - Start production server

## 🐛 Troubleshooting

**Q: "GEMINI_API_KEY is not set" error**
A: Create a `.env` file and add your API key:
```env
GEMINI_API_KEY=your_key_here
```

**Q: CORS errors**
A: Make sure both servers are running and check `vite.config.js` proxy settings.

**Q: Port already in use**
A: Change the port: `PORT=3001 npm run server`

## 📄 License

MIT

## 📞 Support

For issues, questions, or suggestions, please refer to the [SETUP.md](SETUP.md) guide or check the error messages in the console.
```

## Project structure

- `src/App.jsx` — main UI, session state, prompt workflow
- `src/api/gemini.js` — frontend API wrapper for `/api/optimize` and `/api/generate`
- `server.js` — Express proxy that sends requests to Gemini
- `src/promptTemplates.js` — reusable prompt templates

## Why this project stands out

This project is more than a chat UI; it is a prompt engineering assistant that helps users learn how to craft better prompts, save their work, and reuse templates for common tasks.
