import Voice from '@react-native-voice/voice';
import * as Speech from 'expo-speech';
import { API_CONFIG, VOICE_COMMANDS, VOICE_RESPONSES } from '../config/api';

export class FreeVoiceService {
  private isListening = false;
  private isSpeaking = false;

  constructor() {
    // Initialize voice recognition
    Voice.onSpeechStart = this.onSpeechStart.bind(this);
    Voice.onSpeechEnd = this.onSpeechEnd.bind(this);
    Voice.onSpeechResults = this.onSpeechResults.bind(this);
    Voice.onSpeechError = this.onSpeechError.bind(this);
  }

  // Voice recognition event handlers
  private onSpeechStart() {
    console.log('Speech recognition started');
  }

  private onSpeechEnd() {
    console.log('Speech recognition ended');
    this.isListening = false;
  }

  private onSpeechResults(event: any) {
    if (event.value && event.value.length > 0) {
      const recognizedText = event.value[0].toLowerCase();
      console.log('Recognized text:', recognizedText);
      this.processRecognizedText(recognizedText);
    }
  }

  private onSpeechError(event: any) {
    console.error('Speech recognition error:', event.error);
    this.isListening = false;
  }

  // Start listening for voice input
  async startListening(): Promise<void> {
    try {
      if (this.isListening) {
        return;
      }

      this.isListening = true;
      await Voice.start('en-US');
      console.log('Started listening for voice input');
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

      await Voice.stop();
      this.isListening = false;
      console.log('Stopped listening');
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
      console.log('Starting free voice interaction...');
      
      // Start listening
      await this.startListening();
      
      // Listen for configured duration
      await new Promise(resolve => setTimeout(resolve, API_CONFIG.RECORDING_DURATION));
      
      // Stop listening
      await this.stopListening();
      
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
    Voice.destroy().then(Voice.removeAllListeners);
  }
}

export default new FreeVoiceService(); 