# 🤖 Gemma 3N Local Setup Guide

This guide will help you set up Gemma 3N to run locally with your EyeMate app for real AI-powered image analysis.

## 📋 Prerequisites

1. **Python 3.8+** installed on your computer
2. **Git** for cloning repositories
3. **At least 8GB RAM** (16GB recommended)
4. **GPU with CUDA** (optional but recommended for faster processing)

## 🚀 Installation Steps

### Step 1: Install Python Dependencies

```bash
# Install required Python packages
pip install -r requirements.txt
```

### Step 2: Download Gemma 3N Model

The server will automatically download the Gemma 3N model on first run, but you can also download it manually:

```bash
# Create a directory for models (optional)
mkdir -p ~/.cache/huggingface/hub

# The model will be downloaded automatically when you run the server
```

### Step 3: Start the Local Server

```bash
# Run the Gemma 3N server
python local_gemma_server.py
```

You should see output like:
```
INFO:__main__:Loading Gemma 3N model...
INFO:__main__:Using device: cuda  # or cpu
INFO:__main__:Gemma 3N model loaded successfully!
INFO:__main__:Starting Gemma 3N server on http://localhost:8000
```

### Step 4: Test the Server

Open a new terminal and test if the server is running:

```bash
curl http://localhost:8000/health
```

You should get a response like:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cuda"
}
```

## 📱 Connect EyeMate App

### Option 1: Same Network (Recommended)

1. **Find your computer's IP address:**
   ```bash
   # On Mac/Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # On Windows
   ipconfig | findstr "IPv4"
   ```

2. **Update the server URL in your app:**
   ```typescript
   // In services/LocalAIService.ts
   private localServerUrl: string = 'http://YOUR_COMPUTER_IP:8000';
   ```

3. **Make sure your phone and computer are on the same WiFi network**

### Option 2: Localhost (Development)

If you're running the app in a simulator/emulator on the same computer:

```typescript
// In services/LocalAIService.ts
private localServerUrl: string = 'http://localhost:8000';
```

## 🎯 How It Works

1. **Take Photos**: Say "start" to capture 3 images
2. **Send to Server**: Images are sent as base64 to your local Gemma 3N server
3. **AI Analysis**: Gemma 3N analyzes the images and generates descriptions
4. **Voice Response**: The app speaks the AI-generated description

## 🔧 Configuration Options

### Change Model Size

You can use different Gemma models by editing `local_gemma_server.py`:

```python
# For Gemma 3N (current)
model_name = "gemma3n:e2b"

# For Gemma 7B (requires more RAM/GPU)
model_name = "google/gemma-7b"

# For Gemma 1.5B (faster, less accurate)
model_name = "google/gemma-1.5b"
```

### Adjust Generation Parameters

In `local_gemma_server.py`, you can modify:

```python
outputs = model.generate(
    **inputs,
    max_length=200,        # Maximum response length
    temperature=0.7,       # Creativity (0.0-1.0)
    do_sample=True,        # Enable sampling
    pad_token_id=tokenizer.eos_token_id
)
```

## 🐛 Troubleshooting

### Common Issues:

1. **"Model not loaded" error:**
   - Check if you have enough RAM (8GB minimum)
   - Try using CPU instead of GPU
   - Restart the server

2. **"Connection refused" error:**
   - Make sure the server is running on port 8000
   - Check firewall settings
   - Verify IP address is correct

3. **Slow performance:**
   - Use GPU if available
   - Reduce model size to Gemma 1.5B
   - Close other applications to free RAM

4. **Out of memory error:**
   - Use a smaller model (Gemma 1.5B)
   - Increase swap space
   - Use CPU instead of GPU

### Debug Mode:

Enable debug logging in the server:

```python
# In local_gemma_server.py
logging.basicConfig(level=logging.DEBUG)
```

## 🔒 Security Notes

- The server runs locally on your computer
- Images are processed locally and not sent to external services
- No internet connection required for AI analysis
- Keep your computer secure as it processes sensitive images

## 📊 Performance Tips

1. **Use GPU**: Install CUDA for faster processing
2. **Optimize RAM**: Close unnecessary applications
3. **Model Size**: Use smaller models for faster response
4. **Batch Processing**: Process multiple images together

## 🆘 Support

If you encounter issues:

1. Check the server logs for error messages
2. Verify all dependencies are installed
3. Test the server health endpoint
4. Ensure network connectivity between devices

---

**Happy Local AI Processing! 🤖✨** 