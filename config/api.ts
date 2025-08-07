// API Configuration
export const API_CONFIG = {
  // Add your OpenAI API key here
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || 'your-openai-api-key-here',
  
  // OpenAI API endpoints
  OPENAI_BASE_URL: 'https://api.openai.com/v1',
  WHISPER_ENDPOINT: '/audio/transcriptions',
  
  // Voice settings
  RECORDING_DURATION: 5000, // 5 seconds
  SPEECH_LANGUAGE: 'en',
  SPEECH_PITCH: 1.0,
  SPEECH_RATE: 0.9,
  SPEECH_VOLUME: 1.0,
};

// Voice commands that the app recognizes
export const VOICE_COMMANDS = {
  GREETINGS: ['hi eyemate', 'hello eyemate', 'hey eyemate'],
  HELP: ['help', 'what can you do', 'assist me'],
  GOODBYE: ['goodbye', 'bye', 'see you', 'exit'],
  SHOW_DEMO: ['show me what happens', 'show me what you can do', 'demonstrate', 'show demo'],
  EXPLAIN: ['explain', 'tell me more', 'what is this', 'how does this work'],
};

// Responses for different commands
export const VOICE_RESPONSES = {
  WELCOME: "Hi! How can I help you today?",
  GREETING: "Hi! How can I help you today?",
  HELP: "I can help you with voice commands. Try saying 'Hi EyeMate' to get started, or 'Show me what happens' to see a demonstration!",
  GOODBYE: "Goodbye! Have a great day!",
  SHOW_DEMO: "Great! I'll show you what I can do. I can transcribe your speech, understand commands, and respond with voice. Try saying 'Help' to see all my features!",
  EXPLAIN: "I'm EyeMate, your voice assistant. I use OpenAI's Whisper to understand your speech and can respond with text-to-speech. I can help with various commands and interactions!",
  UNKNOWN: "I didn't understand that. Could you please try again? You can say 'Help' to see what I can do.",
}; 