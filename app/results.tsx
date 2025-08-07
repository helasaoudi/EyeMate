import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import WebCompatibleVoiceService from '../services/WebCompatibleVoiceService';

interface ImageResult {
  description: string;
  confidence: number;
  objects: string[];
  scene: string;
}

export default function ResultsPage() {
  const params = useLocalSearchParams();
  
  // Parse the results from navigation params
  const imageResults: ImageResult[] = params.results ? JSON.parse(params.results as string) : [];
  const combinedDescription = params.combinedDescription as string || '';
  const totalImages = imageResults.length;

  // Create a natural, flowing description that combines everything
  const createNaturalDescription = () => {
    if (!combinedDescription || imageResults.length === 0) return '';
    
    let naturalText = combinedDescription;
    
    // Add individual descriptions in a natural way
    imageResults.forEach((result, index) => {
      // Remove any "Hi! I'm happy to describe..." from individual descriptions to avoid repetition
      let cleanDescription = result.description;
      if (cleanDescription.includes("Hi! I'm happy to describe")) {
        cleanDescription = cleanDescription.replace(/^Hi! I'm happy to describe[^.]*\.\s*/i, '');
      }
      
      // Add the individual description in a natural way
      naturalText += ` In the ${index + 1 === 1 ? 'first' : index + 1 === 2 ? 'second' : 'third'} photograph, ${cleanDescription}`;
    });
    
    return naturalText;
  };

  const naturalDescription = createNaturalDescription();

  // Speak the natural combined description when the page loads
  useEffect(() => {
    if (naturalDescription) {
      // Small delay to ensure the page is loaded
      const timer = setTimeout(() => {
        WebCompatibleVoiceService.speakText(naturalDescription);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [naturalDescription]);

  const handleNewCapture = () => {
    router.back();
  };

  const handleGoHome = () => {
    router.push('/(tabs)');
  };

  const handleSpeakNaturalDescription = () => {
    if (naturalDescription) {
      WebCompatibleVoiceService.speakText(naturalDescription);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>AI Analysis Results</Text>
        <Text style={styles.subtitle}>{totalImages} images analyzed</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Combined Summary */}
        {combinedDescription && (
          <View style={styles.summaryContainer}>
            <View style={styles.summaryHeader}>
              <Ionicons name="eye" size={24} color="#007AFF" />
              <Text style={styles.summaryTitle}>Overall Description</Text>
              <TouchableOpacity onPress={handleSpeakNaturalDescription} style={styles.speakButton}>
                <Ionicons name="volume-high" size={20} color="#007AFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.summaryText}>{combinedDescription}</Text>
          </View>
        )}

        {/* Individual Image Results */}
        {imageResults.map((result, index) => (
          <View key={index} style={styles.imageResultContainer}>
            <View style={styles.imageHeader}>
              <View style={styles.imageNumber}>
                <Text style={styles.imageNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.imageTitle}>Image {index + 1}</Text>
              <TouchableOpacity 
                onPress={() => WebCompatibleVoiceService.speakText(`Image ${index + 1}: ${result.description}`)}
                style={styles.speakButton}
              >
                <Ionicons name="volume-high" size={16} color="#007AFF" />
              </TouchableOpacity>
              <View style={styles.confidenceContainer}>
                <Text style={styles.confidenceText}>
                  {Math.round(result.confidence * 100)}% confidence
                </Text>
              </View>
            </View>
            
            <Text style={styles.descriptionText}>{result.description}</Text>
            
            {/* Scene and Objects */}
            <View style={styles.detailsContainer}>
              <View style={styles.detailItem}>
                <Ionicons name="location" size={16} color="#666" />
                <Text style={styles.detailText}>Scene: {result.scene}</Text>
              </View>
              
              {result.objects.length > 0 && (
                <View style={styles.detailItem}>
                  <Ionicons name="cube" size={16} color="#666" />
                  <Text style={styles.detailText}>
                    Objects: {result.objects.join(', ')}
                  </Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleNewCapture}>
          <Ionicons name="camera" size={20} color="white" />
          <Text style={styles.primaryButtonText}>Capture More Images</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.secondaryButton} onPress={handleSpeakNaturalDescription}>
          <Ionicons name="volume-high" size={20} color="#007AFF" />
          <Text style={styles.secondaryButtonText}>Speak Natural Description</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.tertiaryButton} onPress={handleGoHome}>
          <Ionicons name="home" size={20} color="#666" />
          <Text style={styles.tertiaryButtonText}>Go Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: 'white',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e9',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  summaryContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginLeft: 8,
    flex: 1,
  },
  speakButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
  },
  summaryText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  imageResultContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  imageNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  imageNumberText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
  },
  confidenceContainer: {
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  confidenceText: {
    fontSize: 12,
    color: '#2d5a2d',
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 12,
  },
  detailsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e1e5e9',
    paddingTop: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  buttonContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e1e5e9',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  tertiaryButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#666',
    marginTop: 8,
  },
  tertiaryButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
}); 