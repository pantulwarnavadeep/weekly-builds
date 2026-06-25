# Environment Setup Guide

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create `.env` file** in the root directory:
   ```bash
   cp .env.example .env
   ```

3. **Set up your Gemini API key**:
   - Get your API key from [Google AI Studio](https://aistudio.google.com/apikey)
   - Add it to your `.env` file:
     ```
     GEMINI_API_KEY=your_api_key_here
     ```

## Running the Application

### Development Mode

Start both the Vite dev server and API server:

```bash
# Terminal 1: Start Vite dev server (http://localhost:5173)
npm run dev

# Terminal 2: Start API server (http://localhost:3000)
npm run server
```

### Production Mode

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Start the production server**:
   ```bash
   npm start
   ```

The server will serve the built frontend from the `dist` directory.

## Environment Variables

Create a `.env` file with the following variables:

```env
# Required: Google Gemini API key
GEMINI_API_KEY=your_api_key_here

# Optional: Server port (default: 3000)
PORT=3000

# Optional: CORS origin (default: *)
CORS_ORIGIN=*

# Optional: Environment (development or production)
NODE_ENV=development
```

## Scripts

- `npm run dev` - Start Vite dev server with hot reload
- `npm run server` - Start the Express API server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run oxlint for code quality checks
- `npm start` - Start production server (requires build first)

## Project Structure

```
prompt-enhancer-ui/
├── src/
│   ├── api/              # API client functions
│   ├── components/       # React components (ErrorBoundary, Toast)
│   ├── constants/        # Application constants
│   ├── utils/           # Utility functions (validation, error handling, helpers)
│   ├── App.jsx          # Main app component
│   ├── index.css        # Global styles
│   ├── main.jsx         # React entry point
│   ├── promptTemplates.js # Prompt template definitions
├── public/               # Static assets
├── dist/                # Production build output
├── server.js            # Express API server
├── vite.config.js       # Vite configuration
├── package.json         # Dependencies and scripts
├── index.html           # HTML entry point
└── .env                 # Environment variables (not in repo)
```

## Security Considerations

1. **API Key Protection**:
   - Never commit `.env` file to version control
   - Use environment variables for secrets
   - Rotate API keys periodically

2. **Input Validation**:
   - All user inputs are validated on client and server
   - Prompt length limited to 5000 characters
   - Request bodies limited to 10KB

3. **CORS Configuration**:
   - Configure `CORS_ORIGIN` appropriately for your deployment
   - Default is permissive for development; restrict in production

4. **Request Timeouts**:
   - All API requests have a 30-second timeout
   - Prevents hanging requests and resource exhaustion

## Troubleshooting

### "GEMINI_API_KEY is not set" error
- Make sure you've created a `.env` file
- Verify the API key is correct
- Check that the environment variable name is exactly `GEMINI_API_KEY`

### CORS errors
- If running on different ports, ensure the dev server proxy is configured correctly
- Check `vite.config.js` for proxy settings
- In production, update `CORS_ORIGIN` in `.env`

### Port already in use
- Change the port: `PORT=3001 npm run server`
- Or kill the process using the port

## Performance Tips

1. **Caching**: Session data is cached in localStorage for faster loading
2. **Code Splitting**: Dynamic imports in production build
3. **CSS**: Optimized with purging unused styles in production
4. **Compression**: Enable gzip on your server for production
