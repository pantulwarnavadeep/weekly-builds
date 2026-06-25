# Contributing Guide

## Code Standards

### General Guidelines
- Write clean, readable code with meaningful variable names
- Keep functions small and focused on a single responsibility
- Add JSDoc comments for all functions
- Use const/let instead of var
- Prefer functional components in React

### JavaScript/React
```javascript
/**
 * Brief description of what the function does
 * @param {type} paramName - Description of parameter
 * @returns {type} Description of return value
 */
export function myFunction(paramName) {
  // Implementation
}
```

### File Organization
- Group related functionality together
- Keep component files focused on a single component
- Use index.js for barrel exports in directories
- Use meaningful file names that describe content

### Naming Conventions
- Components: PascalCase (e.g., `ErrorBoundary`)
- Functions: camelCase (e.g., `validatePrompt`)
- Constants: UPPER_CASE (e.g., `MAX_PROMPT_LENGTH`)
- CSS classes: kebab-case (e.g., `error-banner`)

## Commits & Pull Requests

### Commit Messages
Use clear, descriptive commit messages:
- ✅ "Add error handling to API client"
- ✅ "Fix toast notification styling"
- ✅ "Improve accessibility with ARIA labels"
- ❌ "fix stuff"
- ❌ "update"

### PR Guidelines
1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make focused, atomic commits
3. Write a clear PR description
4. Test changes locally before pushing
5. Keep PRs focused on a single concern

## Testing

Before submitting changes:
1. Run linting: `npm run lint`
2. Test the feature manually
3. Check error scenarios
4. Verify accessibility (keyboard nav, screen reader)

## Performance Considerations

- Minimize re-renders in React components
- Use memoization for expensive operations
- Lazy load components when appropriate
- Optimize images and assets
- Monitor bundle size with Vite analysis

## Security Best Practices

- Never commit `.env` files
- Validate all user inputs
- Sanitize output to prevent XSS
- Use environment variables for secrets
- Keep dependencies updated

## Documentation

When adding new features:
1. Update README if it changes user-facing functionality
2. Add JSDoc comments to functions
3. Document complex logic inline
4. Update SETUP.md if configuration changes
5. Add examples for new utilities or components

## Code Review Checklist

Before requesting review, ensure:
- [ ] Code follows style guidelines
- [ ] JSDoc comments are complete
- [ ] No console.log() statements left
- [ ] Error handling is in place
- [ ] Input validation is implemented
- [ ] Accessibility considerations are addressed
- [ ] Performance is acceptable
- [ ] Documentation is updated

## Questions or Issues?

Refer to the README and SETUP.md for common questions. For bugs or feature requests, check existing issues first.

Thank you for contributing! 🙏
