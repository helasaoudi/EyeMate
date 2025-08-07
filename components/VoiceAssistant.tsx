import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { VOICE_RESPONSES } from '../config/api';
import WebCompatibleVoiceService from '../services/WebCompatibleVoiceService';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

interface VoiceAssistantProps {
  onStatusChange?: (status: string) => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onStatusChange }) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastTranscription, setLastTranscription] = useState('');
  const [lastResponse, setLastResponse] = useState('');

  // Auto-speak welcome message when component mounts
  useEffect(() => {
    const speakWelcome = async () => {
      try {
        // Wait a moment for the app to fully load
        await new Promise(resolve => setTimeout(resolve, 1000));
        await WebCompatibleVoiceService.speakText(VOICE_RESPONSES.WELCOME);
      } catch (error) {
        console.error('Error speaking welcome message:', error);
      }
    };
    
    speakWelcome();

    // Cleanup when component unmounts
    return () => {
      WebCompatibleVoiceService.destroy();
    };
  }, []);

  const handleVoiceInteraction = async () => {
    try {
      if (isListening || isProcessing) {
        return;
      }

      setIsListening(true);
      setIsProcessing(true);
      onStatusChange?.('Listening...');

      // Start listening
      await WebCompatibleVoiceService.startListening();
      
      // Listen for 5 seconds
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      setIsListening(false);
      onStatusChange?.('Processing...');

      // Stop listening
      await WebCompatibleVoiceService.stopListening();
      
      setIsProcessing(false);
      onStatusChange?.('Ready');
      
    } catch (error) {
      console.error('Voice interaction error:', error);
      setIsListening(false);
      setIsProcessing(false);
      onStatusChange?.('Error');
      Alert.alert('Error', 'Failed to process voice command. Please try again.');
    }
  };

  const getButtonColor = () => {
    if (isListening) return '#ff4444';
    if (isProcessing) return '#ffaa00';
    return '#007AFF';
  };

  const getButtonIcon = () => {
    if (isListening) return 'mic';
    if (isProcessing) return 'hourglass';
    return 'mic-outline';
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Voice Assistant (Free)
      </ThemedText>
      
      <TouchableOpacity
        style={[styles.voiceButton, { backgroundColor: getButtonColor() }]}
        onPress={handleVoiceInteraction}
        disabled={isListening || isProcessing}
      >
        <Ionicons 
          name={getButtonIcon() as any} 
          size={32} 
          color="white" 
        />
      </TouchableOpacity>
      
      <ThemedText style={styles.instruction}>
        {isListening 
          ? 'Listening... Try saying "Show me what happens"' 
          : isProcessing 
          ? 'Processing your voice...' 
          : 'Tap to start voice interaction'
        }
      </ThemedText>
      
      {lastTranscription && (
        <ThemedView style={styles.resultContainer}>
          <ThemedText type="defaultSemiBold">You said:</ThemedText>
          <ThemedText style={styles.transcription}>{lastTranscription}</ThemedText>
        </ThemedView>
      )}
      
      {lastResponse && (
        <ThemedView style={styles.resultContainer}>
          <ThemedText type="defaultSemiBold">EyeMate responded:</ThemedText>
          <ThemedText style={styles.response}>{lastResponse}</ThemedText>
        </ThemedView>
      )}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  title: {
    marginBottom: 8,
  },
  voiceButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  instruction: {
    textAlign: 'center',
    marginTop: 8,
  },
  resultContainer: {
    width: '100%',
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    marginTop: 8,
  },
  transcription: {
    fontStyle: 'italic',
    marginTop: 4,
  },
  response: {
    marginTop: 4,
  },
}); 