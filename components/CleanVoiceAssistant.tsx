import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { VOICE_RESPONSES } from '../config/api';
import WebCompatibleVoiceService from '../services/WebCompatibleVoiceService';

export const CleanVoiceAssistant: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [status, setStatus] = useState('');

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
      if (isListening || isSpeaking) {
        return;
      }

      setIsListening(true);
      setStatus('Listening...');

      // Start listening
      await WebCompatibleVoiceService.startListening();
      
      // Listen for 5 seconds
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      setIsListening(false);
      setStatus('Processing...');

      // Stop listening
      await WebCompatibleVoiceService.stopListening();
      
      setStatus('');
      
    } catch (error) {
      console.error('Voice interaction error:', error);
      setIsListening(false);
      setStatus('');
      Alert.alert('Error', 'Failed to process voice command. Please try again.');
    }
  };

  const getButtonColor = () => {
    if (isListening) return '#ff4444';
    if (isSpeaking) return '#ffaa00';
    return '#007AFF';
  };

  const getButtonIcon = () => {
    if (isListening) return 'mic';
    if (isSpeaking) return 'volume-high';
    return 'mic-outline';
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.voiceButton, { backgroundColor: getButtonColor() }]}
        onPress={handleVoiceInteraction}
        disabled={isListening || isSpeaking}
      >
        <Ionicons 
          name={getButtonIcon() as any} 
          size={40} 
          color="white" 
        />
      </TouchableOpacity>
      
      {status && (
        <Text style={styles.statusText}>{status}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  voiceButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  statusText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
}); 