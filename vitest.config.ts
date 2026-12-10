import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Emulates a browser environment in Node.js via jsdom or happy-dom
    environment: 'jsdom', 
    
    // Toggles whether you want to explicitly import 'describe', 'it', 'expect' 
    globals: true, 
    
    // Scans your app for testing files
    include: ['src/**/*.spec.ts'],
    
    // Setup for code coverage profiles
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
});
