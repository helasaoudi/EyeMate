# 🎤 Voice Assistant Setup Guide (Free)

This guide will help you set up the voice interaction feature in EyeMate using **completely free** libraries.

## 📋 Prerequisites

1. **No API Keys Required**: This implementation uses free speech recognition and TTS
2. **Expo Development Environment**: Make sure you have Expo CLI installed
3. **Physical Device**: Voice recognition works best on physical devices (iOS/Android)

## 🚀 Installation Steps

### Step 1: Install Dependencies

```bash
npm install @react-native-voice/voice expo-speech
```

### Step 2: Build and Run

```bash
# Install dependencies
npm install

# Start the development server
npx expo start

# Run on your device
# Press 'i' for iOS simulator
# Press 'a' for Android emulator
# Or scan QR code with Expo Go app
```

## 🎯 How to Use

1. **Open the App**: Launch EyeMate on your device
2. **Welcome Message**: The app will automatically say "Hi! How can I help you today?"
3. **Find Voice Assistant**: Look for the microphone button on the home screen
4. **Start Recording**: Tap the microphone button
5. **Speak Commands**: Try these voice commands:
   - **"Show me what happens"** - See a demonstration
   - **"Help"** - Learn what I can do
   - **"Explain"** - Learn more about me
   - **"Hi EyeMate"** - Get a greeting
6. **Wait**: The app will process your voice and respond
7. **Listen**: EyeMate will speak back with the appropriate response

## 🎤 Supported Voice Commands

- **Greetings**: "Hi EyeMate", "Hello EyeMate", "Hey EyeMate"
- **Help**: "Help", "What can you do", "Assist me"
- **Demo**: "Show me what happens", "Show me what you can do", "Demonstrate"
- **Explain**: "Explain", "Tell me more", "What is this", "How does this work"
- **Goodbye**: "Goodbye", "Bye", "See you", "Exit"

## 🔧 Troubleshooting

### Common Issues:

1. **"Permission denied" error**:
   - Make sure to grant microphone permissions when prompted
   - Go to device settings and enable microphone access for EyeMate

2. **Voice not being recognized**:
   - Speak clearly and at a normal volume
   - Ensure you're in a quiet environment
   - Try saying commands exactly as written

3. **App crashes on voice interaction**:
   - Make sure all dependencies are installed
   - Check that you're running on a physical device (not web)
   - Restart the app and try again

### Debug Mode:

To see detailed logs, open the developer console:
- **iOS**: Shake device and select "Debug"
- **Android**: Press `Cmd+M` and select "Debug"
- **Web**: Press `F12` to open browser console

## 📱 Platform Notes

- **iOS**: Works best on physical devices, requires microphone permission
- **Android**: Works on both emulator and physical devices
- **Web**: Voice recognition may not work due to browser limitations

## 🆓 Free Libraries Used

- **Speech Recognition**: `@react-native-voice/voice` (free)
- **Text-to-Speech**: `expo-speech` (free)
- **No API costs**: Everything works offline and free!

## 🎨 Customization

You can customize the voice assistant by editing:

- **Voice Commands**: `config/api.ts` - Add new commands
- **Responses**: `config/api.ts` - Modify response messages
- **UI**: `components/VoiceAssistant.tsx` - Change the interface
- **Settings**: `config/api.ts` - Adjust speech parameters

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review the console logs for error messages
3. Ensure all dependencies are properly installed
4. Try running on a different device

---

**Happy Free Voice Interacting! 🎤✨** 