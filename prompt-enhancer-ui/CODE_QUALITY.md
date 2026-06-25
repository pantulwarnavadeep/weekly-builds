# Code Quality & Architecture Guide

## Project Structure

The project follows a modular, well-organized structure:

```
src/
├── api/
│   └── gemini.js              # API client with validation & error handling
├── components/
│   ├── ErrorBoundary.jsx      # React error boundary for error handling
│   └── Toast.jsx              # Toast notification system
├── constants/
│   └── index.js               # Centralized constants and configuration
├── utils/
│   ├── validation.js          # Input validation functions
│   ├── errorHandler.js        # Error handling & logging utilities
│   └── helpers.js             # Common helper functions
├── App.jsx                    # Main application component
├── index.css                  # Global styles
├── main.jsx                   # React entry point
└── promptTemplates.js         # Prompt template definitions
```

## Error Handling Strategy

### Frontend Error Handling
1. **Error Boundary**: Catches unhandled React errors and displays fallback UI
2. **Try-Catch Blocks**: Wraps async operations in components
3. **Toast Notifications**: User feedback for errors, success, and info messages
4. **Error Banner**: Inline error display for API errors
5. **Validation**: Pre-submission validation prevents bad requests

### Backend Error Handling
1. **Input Validation Middleware**: Validates all incoming data
2. **Try-Catch Blocks**: Wraps all async operations
3. **Error Response Formatting**: Consistent error response structure
4. **Graceful Degradation**: Fallback responses for edge cases
5. **Logging**: Development and production logging strategies

## Validation Pipeline

```
User Input
    ↓
Client-Side Validation (validatePrompt, validateTone, etc.)
    ↓
API Request with Timeout Protection
    ↓
Server-Side Validation (validatePrompt, validateTone, etc.)
    ↓
API Processing
    ↓
Response Validation
    ↓
Error Handling or Success Response
```

## Security Best Practices

### Input Security
- **Length Limits**: Prompts limited to 5000 characters
- **Type Checking**: All inputs validated as strings
- **Sanitization**: XSS prevention with textContent escaping
- **Request Size**: Body limited to 10KB to prevent abuse

### Data Security
- **Environment Variables**: API keys stored in `.env` (never committed)
- **CORS Configuration**: Configurable and restrictive
- **No Sensitive Data in Errors**: Production errors don't expose internals
- **HTTPS Ready**: Configuration supports HTTPS deployment

### Request Security
- **Timeout Protection**: 30-second timeout on all requests
- **Abort Signals**: Proper request cancellation
- **Error Recovery**: Graceful handling of network failures
- **Rate Limiting**: Ready for implementation

## Performance Optimization

### Frontend
- **Code Splitting**: Separate chunks for React, markdown, icons
- **Lazy Loading**: Components can be code-split as needed
- **CSS Optimization**: Production build removes unused styles
- **Session Caching**: localStorage prevents unnecessary fetches
- **Memoization Ready**: Components can use React.memo for optimization

### Backend
- **Request Timeout**: Prevents hanging requests
- **Body Size Limits**: Prevents large request attacks
- **Response Truncation**: Long responses are truncated safely
- **Async Processing**: Non-blocking I/O throughout
- **Static File Serving**: Efficient serving of dist files

### Build Optimization
- **Terser Minification**: Aggressive production minification
- **Console Removal**: Development code removed in production
- **Source Maps**: Disabled in production to reduce bundle
- **Chunking Strategy**: Optimized chunk sizes

## Accessibility Standards

### WCAG 2.1 Compliance
- **Level A**: Basic accessibility features implemented
- **Level AA**: Most features meet AA standards
- **Keyboard Navigation**: All interactive elements accessible via keyboard
- **Screen Readers**: Proper ARIA labels and semantic HTML

### Key Accessibility Features
- **ARIA Labels**: All buttons and form controls properly labeled
- **ARIA Live Regions**: Status updates announced to screen readers
- **Focus Management**: Clear focus indicators
- **Semantic HTML**: Proper heading hierarchy, form structure
- **Motion Preferences**: Respects `prefers-reduced-motion`
- **Color Contrast**: High contrast for readability
- **Responsive Text**: Scales appropriately on all devices

## Testing Recommendations

### Frontend Testing
```javascript
// Component testing
- ErrorBoundary error recovery
- Toast notification lifecycle
- Form validation feedback
- Session management

// E2E testing
- Full prompt optimization workflow
- Session creation and switching
- Export functionality
- Error recovery
```

### Backend Testing
```javascript
// API testing
- Input validation rejection
- Timeout handling
- Error response formatting
- CORS behavior

// Integration testing
- End-to-end API flow
- Session persistence
- Error recovery
```

## Deployment Checklist

- [ ] `.env.example` copied to `.env` with production values
- [ ] `GEMINI_API_KEY` set securely
- [ ] `CORS_ORIGIN` configured for your domain
- [ ] `NODE_ENV=production` set
- [ ] Build completed: `npm run build`
- [ ] Static files served from `dist/`
- [ ] Server running with proper error handling
- [ ] HTTPS enabled
- [ ] Error logging configured
- [ ] Health check endpoint monitored

## Scaling Considerations

### For Increased Load
1. **Rate Limiting**: Implement request rate limiting
2. **Caching**: Add Redis for session caching
3. **Database**: Move sessions to persistent storage
4. **Load Balancing**: Use multiple server instances
5. **CDN**: Serve static assets from CDN

### For New Features
1. Follow the modular structure
2. Add constants to `constants/index.js`
3. Add validation to `utils/validation.js`
4. Add utilities to `utils/helpers.js`
5. Keep components focused and single-purpose
6. Maintain comprehensive JSDoc comments

## Debugging Tips

### Frontend Debugging
```javascript
// Enable development logging
- Set NODE_ENV=development
- Check browser console for details
- Use React DevTools for component inspection
- Use Network tab for API calls
```

### Backend Debugging
```javascript
// Server logs show:
- Request timestamps
- Method and path
- Validation errors
- API errors with context
```

## Key Dependencies

- **React 19**: UI framework
- **Vite 8**: Build tool
- **Express 4**: Backend framework
- **Google Generative AI**: AI engine
- **React Markdown 10**: Markdown rendering
- **Lucide React 1**: Icon library

## Future Improvements

1. **Testing Suite**: Jest and React Testing Library
2. **TypeScript**: Add type safety
3. **State Management**: Consider Zustand or Context API
4. **Persistence**: Database for session storage
5. **Analytics**: Track usage patterns
6. **Internationalization**: Multi-language support
7. **Progressive Web App**: Offline support
8. **Rate Limiting**: Prevent API abuse
