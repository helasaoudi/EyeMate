import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { API_CONFIG, VOICE_COMMANDS, VOICE_RESPONSES } from '../config/api';

// Extend Window interface for web speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export class WebCompatibleVoiceService {
  private isListening = false;
  private isSpeaking = false;
  private recognition: any = null;
  private onResultCallback: ((text: string) => void) | null = null;

  constructor() {
    this.initializeSpeechRecognition();
  }

  private initializeSpeechRecognition() {
    if (Platform.OS === 'web') {
      // Use Web Speech API for web
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
          console.log('Web speech recognition started');
          this.isListening = true;
        };

        this.recognition.onend = () => {
          console.log('Web speech recognition ended');
          this.isListening = false;
        };

        this.recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript.toLowerCase();
          console.log('Web recognized text:', transcript);
          if (this.onResultCallback) {
            this.onResultCallback(transcript);
          }
        };

        this.recognition.onerror = (event: any) => {
          console.error('Web speech recognition error:', event.error);
          this.isListening = false;
        };
      } else {
        console.warn('Speech recognition not supported in this browser');
      }
    } else {
      // For mobile, we'll use a simple mock implementation
      // In a real app, you'd use @react-native-voice/voice here
      console.log('Mobile platform detected - using mock voice recognition');
    }
  }

  // Start listening for voice input with callback
  async startListening(onResult?: (text: string) => void): Promise<void> {
    try {
      if (this.isListening) {
        return;
      }

      this.onResultCallback = onResult || null;

      if (Platform.OS === 'web' && this.recognition) {
        this.recognition.start();
      } else {
        // Mock implementation for mobile/web without speech recognition
        this.isListening = true;
        console.log('Mock listening started - will return demo response');
        
        // Simulate listening for 3 seconds then return a demo response
        setTimeout(() => {
          // For testing, always return "start" command
          const mockText = 'start';
          console.log('Mock recognized text:', mockText);
          if (this.onResultCallback) {
            this.onResultCallback(mockText);
          }
          this.isListening = false;
        }, 3000);
      }
    } catch (error) {
      console.error('Error starting voice recognition:', error);
      this.isListening = false;
      throw error;
    }
  }

  // Stop listening
  async stopListening(): Promise<void> {
    try {
      if (!this.isListening) {
        return;
      }

      if (Platform.OS === 'web' && this.recognition) {
        this.recognition.stop();
      } else {
        this.isListening = false;
        console.log('Mock listening stopped');
      }
    } catch (error) {
      console.error('Error stopping voice recognition:', error);
      throw error;
    }
  }

  // Process recognized text and respond
  private async processRecognizedText(text: string): Promise<void> {
    try {
      console.log('Processing recognized text:', text);
      
      // Process the command
      const response = await this.processVoiceCommand(text);
      console.log('Response:', response);
      
      // Speak the response
      await this.speakText(response);
      
    } catch (error) {
      console.error('Error processing recognized text:', error);
    }
  }

  // Process voice command and generate response
  async processVoiceCommand(command: string): Promise<string> {
    const lowerCommand = command.toLowerCase().trim();
    
    // Check for greetings
    if (VOICE_COMMANDS.GREETINGS.some(greeting => lowerCommand.includes(greeting))) {
      return VOICE_RESPONSES.GREETING;
    }
    
    // Check for help requests
    if (VOICE_COMMANDS.HELP.some(help => lowerCommand.includes(help))) {
      return VOICE_RESPONSES.HELP;
    }
    
    // Check for goodbye
    if (VOICE_COMMANDS.GOODBYE.some(goodbye => lowerCommand.includes(goodbye))) {
      return VOICE_RESPONSES.GOODBYE;
    }
    
    // Check for show demo requests
    if (VOICE_COMMANDS.SHOW_DEMO.some(demo => lowerCommand.includes(demo))) {
      return VOICE_RESPONSES.SHOW_DEMO;
    }
    
    // Check for explain requests
    if (VOICE_COMMANDS.EXPLAIN.some(explain => lowerCommand.includes(explain))) {
      return VOICE_RESPONSES.EXPLAIN;
    }
    
    return VOICE_RESPONSES.UNKNOWN;
  }

  // Speak text using free TTS
  async speakText(text: string): Promise<void> {
    try {
      if (this.isSpeaking) {
        await Speech.stop();
      }

      this.isSpeaking = true;
      await Speech.speak(text, {
        language: API_CONFIG.SPEECH_LANGUAGE,
        pitch: API_CONFIG.SPEECH_PITCH,
        rate: API_CONFIG.SPEECH_RATE,
        volume: API_CONFIG.SPEECH_VOLUME,
        onDone: () => {
          console.log('Finished speaking');
          this.isSpeaking = false;
        },
        onError: (error) => {
          console.error('Speech error:', error);
          this.isSpeaking = false;
        }
      });
    } catch (error) {
      console.error('Error speaking text:', error);
      this.isSpeaking = false;
      throw error;
    }
  }

  // Main method to handle voice interaction
  async handleVoiceInteraction(): Promise<void> {
    try {
      console.log('Starting web-compatible voice interaction...');
      
      // Start listening
      await this.startListening();
      
      // Listen for configured duration (only for mock implementation)
      if (Platform.OS !== 'web' || !this.recognition) {
        await new Promise(resolve => setTimeout(resolve, API_CONFIG.RECORDING_DURATION));
        await this.stopListening();
      }
      
    } catch (error) {
      console.error('Error in voice interaction:', error);
      throw error;
    }
  }

  // Check if currently listening
  getListeningStatus(): boolean {
    return this.isListening;
  }

  // Check if currently speaking
  getSpeakingStatus(): boolean {
    return this.isSpeaking;
  }

  // Cleanup when component unmounts
  destroy(): void {
    if (Platform.OS === 'web' && this.recognition) {
      this.recognition.stop();
    }
  }
}

export default new WebCompatibleVoiceService(); 