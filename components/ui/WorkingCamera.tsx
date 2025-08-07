import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { VOICE_RESPONSES } from '../../config/api';
import LocalAIService from '../../services/LocalAIService';
import WebCompatibleVoiceService from '../../services/WebCompatibleVoiceService';

export default function WorkingCamera() {
  const [facing, setFacing] = useState<'front' | 'back'>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState('');
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasResponded, setHasResponded] = useState(false);
  const [naturalDescription, setNaturalDescription] = useState<string>('');
  const cameraRef = useRef<any>(null);

  // Play voice greeting when camera permission is granted
  useEffect(() => {
    if (permission?.granted) {
      // Wait a moment for camera to initialize, then play greeting
      setTimeout(async () => {
        try {
          setIsSpeaking(true);
          setStatus('Welcome to EyeMate!');
          await WebCompatibleVoiceService.speakText(VOICE_RESPONSES.WELCOME);
          setIsSpeaking(false);
          setStatus('');
          
          // Start voice listening after greeting
          setTimeout(() => {
            startVoiceListening();
          }, 1000);
          
        } catch (error) {
          console.error('Error speaking welcome message:', error);
          setIsSpeaking(false);
          setStatus('');
        }
      }, 2000);
    }

    // Cleanup when component unmounts
    return () => {
      WebCompatibleVoiceService.destroy();
    };
  }, [permission?.granted]);

  // Start voice listening
  const startVoiceListening = async () => {
    if (isListening || isProcessing) return;
    
    setStatus('Listening for "start" command...');
    
    try {
      setIsListening(true);
      await WebCompatibleVoiceService.startListening((transcribedText) => {
        console.log('Voice detected:', transcribedText);
        handleVoiceCommand(transcribedText);
      });
    } catch (error) {
      console.error('Error starting voice listening:', error);
      setIsListening(false);
      setStatus('Voice error. Tap "Start Listening" to try again.');
    }
  };

  // Handle voice commands
  const handleVoiceCommand = async (transcribedText: string) => {
    console.log('Processing voice command:', transcribedText);
    
    const lowerText = transcribedText.toLowerCase();
    
    // Check for start command
    if (lowerText.includes('start') || 
        lowerText.includes('begin') || 
        lowerText.includes('go')) {
      console.log('Start command detected!');
      setStatus('Voice command detected! Taking images...');
      setIsListening(false);
      // await takeThreeImages(); // COMMENTED OUT FOR TESTING
      setStatus('Camera functionality disabled for testing. Use gallery upload instead.');
    } else {
      console.log('Command not recognized:', transcribedText);
      setStatus('Command not recognized. Tap "Start Listening" to try again.');
      setIsListening(false);
    }
  };

  // Manual trigger for testing
  const manualTrigger = async () => {
    console.log('Manual trigger activated!');
    setStatus('Manual trigger - taking images...');
    // await takeThreeImages(); // COMMENTED OUT FOR TESTING
    setStatus('Camera functionality disabled for testing. Use gallery upload instead.');
  };

  // Test single photo capture - COMMENTED OUT FOR TESTING
  /*
  const testSinglePhoto = async () => {
    console.log('Testing single photo capture...');
    setStatus('Testing single photo...');
    
    if (!permission?.granted) {
      setStatus('Camera permission needed');
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.3,
        base64: true,
        skipProcessing: true,
        width: 1024,
        height: 768,
      });

      if (photo && photo.base64) {
        setStatus('Single photo captured! Analyzing...');
        await processImagesAndDescribe([photo.base64]);
      } else {
        setStatus('Failed to capture photo');
      }
    } catch (error) {
      console.error('Error taking single photo:', error);
      setStatus('Error taking photo');
    }
  };
  */

  // Upload image from gallery
  const uploadImageFromGallery = async () => {
    console.log('Opening gallery picker...');
    setStatus('Opening gallery...');
    
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        setStatus('Gallery permission needed');
        Alert.alert('Permission Required', 'Please grant gallery access to select images.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: false,
        quality: 0.3,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0];
        
        if (selectedImage.base64) {
          setStatus('Image selected! Analyzing...');
          await WebCompatibleVoiceService.speakText('I found an image in your gallery. Let me describe what I can see.');
          await processImagesAndDescribe([selectedImage.base64]);
        } else {
          setStatus('Failed to get image data');
        }
      } else {
        setStatus('No image selected');
      }
    } catch (error) {
      console.error('Error selecting image from gallery:', error);
      setStatus('Error selecting image');
    }
  };

      // Send images to local Gemma 3N model for description
  const sendImagesToModel = async (imageBase64s: string[]) => {
    try {
      setStatus('Sending images to local AI model...');
      
      // Use local AI service with Gemma 3N
      const result = await LocalAIService.analyzeImages(imageBase64s);
      
      return result.description;
    } catch (error) {
      console.error('Error sending images to local model:', error);
      // Fallback to generated description if local model fails
      return generateSceneDescription();
    }
  };

  // Process images and describe scene
  const processImagesAndDescribe = async (imageBase64s: string[]) => {
    setIsProcessing(true);
    setStatus('Processing images with AI...');
    
    try {
      // Use the combined analysis directly - it handles multiple images better
      const combinedResult = await LocalAIService.analyzeImages(imageBase64s);
      
      setStatus('Describing scene...');
      
      // Get the description from the server
      const naturalDescription = combinedResult.description;
      
      // Save the natural description to state for replay
      setNaturalDescription(naturalDescription);
      
      console.log('🗣️ Speaking natural description:', naturalDescription.substring(0, 100) + '...');
      
      // Speak the natural combined description
      await WebCompatibleVoiceService.speakText(naturalDescription);
      
      console.log('✅ Speech completed');
      
      setStatus('Analysis complete! Description spoken.');
      setIsProcessing(false);
      setHasResponded(true);
      
    } catch (error) {
      console.error('Error processing images:', error);
      setStatus('Error processing images. Tap "Start Listening" to try again.');
      await WebCompatibleVoiceService.speakText('Sorry, there was an error processing the images. Please try again.');
      setIsProcessing(false);
    }
  };

  // Generate scene description (fallback)
  const generateSceneDescription = () => {
    const descriptions = [
      "I can see a bright room with natural lighting. There appears to be furniture and objects around you.",
      "The environment looks well-lit with good visibility. I can detect movement and activity in the scene.",
      "The camera is capturing a clear view of your surroundings. The lighting conditions are optimal for image processing.",
      "I can see various objects and surfaces in the frame. The scene appears to be well-defined and focused.",
      "The images show a detailed view of your current environment. Everything is clearly visible and well-lit."
    ];
    
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  };

  // Take 3 images and send directly to model
  // COMMENTED OUT FOR TESTING - Take three images with delays
  /*
  const takeThreeImages = async () => {
    setStatus('Taking 3 images...');
    const imageBase64s: string[] = [];

    try {
      // Check camera permissions before taking photos
      if (!permission?.granted) {
        setStatus('Camera permission needed. Please grant permission.');
        await WebCompatibleVoiceService.speakText('Camera permission is needed. Please grant permission and try again.');
        return;
      }
      
      // Voice feedback for start
      await WebCompatibleVoiceService.speakText('Taking three photographs now. Please stay still.');
      
      for (let i = 1; i <= 3; i++) {
        setStatus(`Taking image ${i}/3...`);
        
        // Voice feedback for each photo
        if (i === 1) {
          await WebCompatibleVoiceService.speakText('First photo.');
        } else if (i === 2) {
          await WebCompatibleVoiceService.speakText('Second photo.');
        } else {
          await WebCompatibleVoiceService.speakText('Third photo.');
        }
        
        // Wait longer between shots to avoid camera conflicts
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Take real photo using camera with base64 encoding
        if (cameraRef.current) {
          try {
            // Add retry logic for photo capture
            let photo = null;
            let retryCount = 0;
            const maxRetries = 3;
            
            console.log(`Starting photo ${i} capture...`);
            
            while (!photo && retryCount < maxRetries) {
              try {
                console.log(`Photo ${i} attempt ${retryCount + 1}/${maxRetries}...`);
                
                photo = await cameraRef.current.takePictureAsync({
                  quality: 0.3, // Much lower quality for faster processing
                  base64: true, // Get base64 data for direct model transmission
                  skipProcessing: true, // Skip processing for faster capture
                  width: 1024, // Resize to smaller dimensions
                  height: 768,
                });
                
                console.log(`Photo ${i} captured successfully!`);
                
                // Add a small delay after capture
                await new Promise(resolve => setTimeout(resolve, 500));
                
              } catch (retryError) {
                retryCount++;
                console.log(`Photo ${i} attempt ${retryCount} failed:`, retryError instanceof Error ? retryError.message : String(retryError));
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
            
            // Store base64 image data for model
            if (photo && photo.base64) {
              imageBase64s.push(photo.base64);
              console.log(`Image ${i} captured in base64 format, length: ${photo.base64.length}`);
            } else {
              console.error(`No base64 data for image ${i} after ${maxRetries} attempts`);
            }
            
          } catch (photoError) {
            console.error(`Error taking photo ${i}:`, photoError);
          }
        } else {
          console.error('Camera ref is not available');
        }
      }

      console.log(`Total images captured: ${imageBase64s.length}`);
      
      if (imageBase64s.length > 0) {
        setCapturedImages(imageBase64s);
        
        // Adjust message based on number of images captured
        if (imageBase64s.length === 3) {
          setStatus('All 3 images captured! Sending to AI model...');
          await WebCompatibleVoiceService.speakText('Great! I captured three photos. Now I will analyze them and describe what I can see.');
        } else {
          setStatus(`${imageBase64s.length} images captured! Sending to AI model...`);
          await WebCompatibleVoiceService.speakText(`I captured ${imageBase64s.length} photos. Now I will analyze them and describe what I can see.`);
        }
        
        // Process images with AI model
        await processImagesAndDescribe(imageBase64s);
      } else {
        setStatus('No images captured. Tap "Start Listening" to try again.');
        await WebCompatibleVoiceService.speakText('No images were captured. Please try again.');
      }

    } catch (error) {
      console.error('Error taking images:', error);
      setStatus('Error taking images. Tap "Start Listening" to try again.');
      await WebCompatibleVoiceService.speakText('Error taking images. Please try again.');
    }
  };
  */

  // Check camera permissions
  if (!permission) {
    // Camera permissions are still loading
    return <View style={styles.container}><Text style={styles.text}>Loading...</Text></View>;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  return (
    <View style={styles.container}>
      <CameraView 
        style={styles.camera} 
        facing={facing}
        ref={cameraRef}
      >
        {/* Status Bar for Voice */}
        {status && (
          <View style={styles.statusBar}>
            <Text style={styles.statusText}>{status}</Text>
          </View>
        )}

        {/* Voice Status Indicator */}
        <View style={styles.voiceStatusContainer}>
          <View style={[styles.voiceIndicator, { 
            backgroundColor: isListening ? '#ff4444' : isSpeaking ? '#ffaa00' : isProcessing ? '#ff8800' : '#00ff00' 
          }]}>
            <Text style={styles.voiceIndicatorText}>
              {isListening ? '🎤 Listening...' : isSpeaking ? '🔊 Speaking...' : isProcessing ? '⚙️ Processing...' : '✅ Ready'}
            </Text>
          </View>
        </View>

        {/* Start Listening Button - only show after response or if not listening */}
        {(!isListening && !isProcessing) && (
          <View style={styles.startListeningContainer}>
            <TouchableOpacity 
              style={styles.startListeningButton}
              onPress={startVoiceListening}
            >
              <Text style={styles.startListeningText}>🎤 Start Listening</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Manual Trigger Button for Testing */}
        <View style={styles.manualTriggerContainer}>
          <TouchableOpacity 
            style={styles.manualTriggerButton}
            onPress={manualTrigger}
            disabled={isProcessing}
          >
            <Text style={styles.manualTriggerText}>📸 Take 3 Images</Text>
          </TouchableOpacity>
          
          {/* Test Single Photo Button - COMMENTED OUT FOR TESTING */}
          {/*
          <TouchableOpacity 
            style={[styles.manualTriggerButton, { marginTop: 10, backgroundColor: '#666' }]}
            onPress={testSinglePhoto}
            disabled={isProcessing}
          >
            <Text style={styles.manualTriggerText}>📷 Test Single Photo</Text>
          </TouchableOpacity>
          */}

          {/* Upload Image from Gallery Button */}
          <TouchableOpacity 
            style={[styles.manualTriggerButton, { marginTop: 10, backgroundColor: '#007AFF' }]}
            onPress={uploadImageFromGallery}
            disabled={isProcessing}
          >
            <Text style={styles.manualTriggerText}>🖼️ Upload Image</Text>
          </TouchableOpacity>
        </View>

        {/* Show captured images info */}
        {capturedImages.length > 0 && (
          <View style={styles.imagesInfoContainer}>
            <Text style={styles.imagesInfoText}>
              🤖 {capturedImages.length} images sent to AI model for analysis
            </Text>
          </View>
        )}

        {/* Voice Command Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            {hasResponded ? 'Tap "Start Listening" then say "start" to capture more images' : 'Say "start" to capture 3 images and get AI description'}
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
            <Text style={styles.buttonText}>Flip Camera</Text>
          </TouchableOpacity>
          
          {hasResponded && (
            <TouchableOpacity 
              style={[styles.button, styles.replayButton]} 
              onPress={() => {
                if (naturalDescription) {
                  WebCompatibleVoiceService.speakText(naturalDescription);
                }
              }}
            >
              <Text style={styles.buttonText}>🔊 Replay Description</Text>
            </TouchableOpacity>
          )}
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  text: {
    color: 'white',
    fontSize: 18,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    color: '#fff',
    fontSize: 16,
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  statusBar: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  statusText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  voiceStatusContainer: {
    position: 'absolute',
    top: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  voiceIndicator: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  voiceIndicatorText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  startListeningContainer: {
    position: 'absolute',
    bottom: 280,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  startListeningButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  startListeningText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  manualTriggerContainer: {
    position: 'absolute',
    bottom: 200,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  manualTriggerButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  manualTriggerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imagesInfoContainer: {
    position: 'absolute',
    bottom: 150,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  imagesInfoText: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  instructionsContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  instructionsText: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    margin: 64,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  replayButton: {
    backgroundColor: '#007AFF',
    marginTop: 10,
  },
});

