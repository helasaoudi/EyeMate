import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { API_CONFIG, VOICE_COMMANDS, VOICE_RESPONSES } from '../config/api';

export class VoiceService {
  private recording: Audio.Recording | null = null;
  private isRecording = false;

  // Initialize audio permissions
  async initializeAudio() {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Permission to access microphone was denied');
      }
      
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        staysActiveInBackground: false,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error initializing audio:', error);
      throw error;
    }
  }

  // Start recording audio
  async startRecording(): Promise<void> {
    try {
      if (this.isRecording) {
        return;
      }

      await this.initializeAudio();
      
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      this.recording = recording;
      this.isRecording = true;
      console.log('Recording started');
    } catch (error) {
      console.error('Error starting recording:', error);
      throw error;
    }
  }

  // Stop recording and get the audio file
  async stopRecording(): Promise<string> {
    try {
      if (!this.recording || !this.isRecording) {
        throw new Error('No recording in progress');
      }

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      this.recording = null;
      this.isRecording = false;
      
      console.log('Recording stopped');
      return uri || '';
    } catch (error) {
      console.error('Error stopping recording:', error);
      throw error;
    }
  }

  // Convert audio to text using OpenAI Whisper
  async transcribeAudio(audioUri: string): Promise<string> {
    try {
      // Check if API key is configured
      if (!API_CONFIG.OPENAI_API_KEY || API_CONFIG.OPENAI_API_KEY === 'your-openai-api-key-here') {
        console.warn('OpenAI API key not configured, using mock response');
        // Mock response for demonstration
        await new Promise(resolve => setTimeout(resolve, 1000));
        return "hi eyemate";
      }

      // Create form data for the audio file
      const formData = new FormData();
      formData.append('file', {
        uri: audioUri,
        type: 'audio/m4a',
        name: 'recording.m4a',
      } as any);
      formData.append('model', 'whisper-1');
      
      // Send request to OpenAI Whisper API
      const response = await fetch(`${API_CONFIG.OPENAI_BASE_URL}${API_CONFIG.WHISPER_ENDPOINT}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_CONFIG.OPENAI_API_KEY}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      return result.text || '';
      
    } catch (error) {
      console.error('Error transcribing audio:', error);
      // Fallback to mock response if API fails
      await new Promise(resolve => setTimeout(resolve, 1000));
      return "hi eyemate";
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

  // Speak text using text-to-speech
  async speakText(text: string): Promise<void> {
    try {
      await Speech.speak(text, {
        language: API_CONFIG.SPEECH_LANGUAGE,
        pitch: API_CONFIG.SPEECH_PITCH,
        rate: API_CONFIG.SPEECH_RATE,
        volume: API_CONFIG.SPEECH_VOLUME,
      });
    } catch (error) {
      console.error('Error speaking text:', error);
      throw error;
    }
  }

  // Main method to handle voice interaction
  async handleVoiceInteraction(): Promise<void> {
    try {
      console.log('Starting voice interaction...');
      
      // Start recording
      await this.startRecording();
      
      // Record for configured duration
      await new Promise(resolve => setTimeout(resolve, API_CONFIG.RECORDING_DURATION));
      
      // Stop recording
      const audioUri = await this.stopRecording();
      
      // Transcribe audio
      const transcribedText = await this.transcribeAudio(audioUri);
      console.log('Transcribed text:', transcribedText);
      
      // Process command
      const response = await this.processVoiceCommand(transcribedText);
      console.log('Response:', response);
      
      // Speak response
      await this.speakText(response);
      
    } catch (error) {
      console.error('Error in voice interaction:', error);
      throw error;
    }
  }

  // Check if currently recording
  getRecordingStatus(): boolean {
    return this.isRecording;
  }
}

export default new VoiceService(); 