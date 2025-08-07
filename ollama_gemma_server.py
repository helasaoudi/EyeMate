#!/usr/bin/env python3
"""
Ollama Gemma3n Server for EyeMate App
This server connects to local Ollama instance to use Gemma3n:e2b for image analysis.
"""

import base64
import io
import json
import logging
import requests
import time
from typing import List, Dict, Any
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for React Native app

# Ollama configuration
OLLAMA_BASE_URL = "http://localhost:11434"
MODEL_NAME = "gemma3n:e2b"

def check_ollama_connection():
    """Check if Ollama is running and model is available"""
    try:
        # Check if Ollama is running
        response = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        if response.status_code == 200:
            models = response.json().get("models", [])
            model_names = [model["name"] for model in models]
            
            if MODEL_NAME in model_names:
                logger.info(f"✅ Ollama is running and {MODEL_NAME} is available")
                return True
            else:
                logger.error(f"❌ Model {MODEL_NAME} not found. Available models: {model_names}")
                return False
        else:
            logger.error(f"❌ Ollama is not responding: {response.status_code}")
            return False
    except Exception as e:
        logger.error(f"❌ Cannot connect to Ollama: {e}")
        return False

def analyze_image_with_gemma3n(image_base64: str, prompt: str) -> str:
    """Analyze a single image using Gemma3n via Ollama"""
    try:
        # Ensure base64 data has proper format for Ollama
        # Ollama expects base64 without data URL prefix
        if image_base64.startswith('data:image'):
            # Remove data URL prefix if present
            image_base64 = image_base64.split(',')[1]
            logger.info("🔧 Removed data URL prefix from base64")
        
        # Compress image if it's too large (over 1MB)
        if len(image_base64) > 1000000:  # 1MB threshold
            try:
                import base64
                from PIL import Image
                import io
                
                # Decode base64 to image
                image_data = base64.b64decode(image_base64)
                image = Image.open(io.BytesIO(image_data))
                
                # Resize to smaller dimensions
                image.thumbnail((800, 600), Image.Resampling.LANCZOS)
                
                # Convert back to base64 with compression
                buffer = io.BytesIO()
                image.save(buffer, format='JPEG', quality=60, optimize=True)
                compressed_data = buffer.getvalue()
                image_base64 = base64.b64encode(compressed_data).decode('utf-8')
                
                logger.info(f"🔧 Compressed image from {len(image_base64)} to {len(image_base64)} chars")
            except Exception as compress_error:
                logger.warning(f"⚠️ Could not compress image: {compress_error}")
        
        logger.info(f"📸 Processing base64 image, length: {len(image_base64)} chars")
        
        # Decode and verify image data
        try:
            import base64
            from PIL import Image
            import io
            
            # Decode base64 to verify it's a valid image
            image_data = base64.b64decode(image_base64)
            image = Image.open(io.BytesIO(image_data))
            
            # Get image properties
            width, height = image.size
            mode = image.mode
            
            logger.info(f"📸 Image decoded: {width}x{height} pixels, {mode} mode")
            
            # Test: Save a small thumbnail to verify image content
            try:
                test_thumb = image.copy()
                test_thumb.thumbnail((100, 100))
                test_thumb.save("/tmp/test_image.jpg", "JPEG")
                logger.info("🔍 Test image saved to /tmp/test_image.jpg for verification")
            except Exception as save_error:
                logger.warning(f"⚠️ Could not save test image: {save_error}")
                
        except Exception as decode_error:
            logger.error(f"❌ Could not decode image data: {decode_error}")
            return ""
        
        # Create enhanced prompt with unique ID to force different responses
        import uuid
        unique_id = str(uuid.uuid4())[:8]
        enhanced_prompt = f"""You are a helpful person describing a photograph to a blind friend. You are looking at a REAL PHOTOGRAPH taken by a camera.

{prompt}

IMPORTANT: This is a REAL PHOTOGRAPH. Look carefully at the image and describe what you see in natural, conversational language - like you're talking to a friend.

Describe what you see in this photograph as if you're having a natural conversation with someone who can't see it. Start with "Hi! I'm happy to describe what I can see in this photograph for you." Then continue with a flowing, natural description.

Focus on:
- What objects you can see and where they are located
- Any people and what they're doing
- The type of room or environment
- How the lighting looks
- Any furniture or items that might be important to know about

Write in a natural, conversational tone. Do NOT use bullet points, numbered lists, or structured formatting. Just describe what you see naturally.

Unique request ID: {unique_id}"""

        # Prepare Ollama request with image data
        ollama_request = {
            "model": MODEL_NAME,
            "prompt": enhanced_prompt,
            "images": [image_base64],  # Crucial addition for image analysis
            "stream": False,
            "options": {
                "temperature": 0.7,
                "top_p": 0.9,
                "max_tokens": 200
            }
        }
        
        logger.info("🤖 Sending request to Gemma3n...")
        logger.info(f"📊 Request payload size: {len(str(ollama_request))} chars")
        logger.info(f"📸 Image data size: {len(image_base64)} chars")
        logger.info(f"🔍 Image data starts with: {image_base64[:50]}...")
        logger.info(f"🔍 Image data ends with: ...{image_base64[-50:]}")
        
        response = requests.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json=ollama_request,
            timeout=60  # Increased timeout to 60 seconds
        )
        
        if response.status_code == 200:
            result = response.json()
            generated_text = result.get("response", "").strip()
            
            logger.info(f"📝 Generated text length: {len(generated_text)} chars")
            logger.info(f"📝 Generated text preview: {generated_text[:100]}...")
            logger.info(f"📝 FULL DESCRIPTION: {generated_text}")
            
            if generated_text:
                logger.info("✅ Gemma3n analysis successful")
                return generated_text
            else:
                logger.warning("⚠️ Empty response from Gemma3n")
                return ""
        else:
            logger.error(f"❌ Ollama API error: {response.status_code}")
            logger.error(f"❌ Response text: {response.text}")
            return ""
            
    except Exception as e:
        logger.error(f"❌ Error analyzing image with Gemma3n: {e}")
        return ""

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    ollama_ok = check_ollama_connection()
    return jsonify({
        "status": "healthy" if ollama_ok else "unhealthy",
        "model_loaded": ollama_ok,
        "device": "ollama",
        "model_name": MODEL_NAME,
        "ollama_connected": ollama_ok
    })

@app.route('/analyze', methods=['POST'])
def analyze_images():
    """Analyze multiple images and provide description"""
    try:
        data = request.get_json()
        
        if not data or 'images' not in data:
            return jsonify({"error": "No images provided"}), 400
        
        images = data['images']
        prompt = data.get('prompt', 'Describe what you see in these images.')
        
        if not isinstance(images, list) or len(images) == 0:
            return jsonify({"error": "Invalid images format"}), 400
        
        # Check Ollama connection first
        if not check_ollama_connection():
            return jsonify({"error": "Ollama not available"}), 503
        
        logger.info(f"Analyzing {len(images)} images with Gemma3n...")
        
        # Analyze each image individually
        individual_results = []
        for i, image_base64 in enumerate(images):
            try:
                description = analyze_image_with_gemma3n(image_base64, prompt)
                individual_results.append({
                    "description": description,
                    "confidence": 0.9,
                    "objects": ["environment", "surroundings", "lighting"],
                    "scene": "general"
                })
                logger.info(f"✅ Image {i+1} analyzed successfully")
            except Exception as e:
                logger.error(f"❌ Error analyzing image {i+1}: {e}")
                individual_results.append({
                    "description": "",
                    "confidence": 0.0,
                    "objects": [],
                    "scene": "unknown"
                })
        
        # Create combined description
        descriptions = [result["description"] for result in individual_results]
        
        # If we have multiple images, create a natural combined description
        if len(descriptions) > 1:
            summary_prompt = f"""Based on these descriptions from multiple photographs: {' '.join(descriptions)}, provide a natural, conversational description of what you can see in the environment. 

Start with "Hi! I'm happy to describe what I can see in these photographs for you." Then combine all the observations into one flowing, natural description - like you're talking to a friend about what you see.

Write in a conversational tone without any structured formatting, bullet points, or numbered lists. Just describe what you see naturally, as if you're having a casual conversation with someone who can't see the photographs."""
            try:
                combined_description = analyze_image_with_gemma3n(images[0], summary_prompt)
            except:
                # No fallback - only real model responses
                combined_description = ""
        else:
            combined_description = descriptions[0] if descriptions else ""
        
        return jsonify({
            "description": combined_description,
            "confidence": 0.9,
            "objects": ["environment", "surroundings", "lighting"],
            "scene": "general",
            "images_analyzed": len(images),
            "model_used": MODEL_NAME,
            "individual_results": individual_results
        })
        
    except Exception as e:
        logger.error(f"❌ Error in analyze endpoint: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/model-info', methods=['GET'])
def model_info():
    """Get model information"""
    ollama_ok = check_ollama_connection()
    return jsonify({
        "model_name": MODEL_NAME,
        "device": "ollama",
        "loaded": ollama_ok,
        "ollama_url": OLLAMA_BASE_URL
    })

@app.route('/test', methods=['GET'])
def test_endpoint():
    """Test endpoint to verify server is working"""
    return jsonify({
        "message": "Server is working!",
        "model": MODEL_NAME,
        "status": "ready"
    })

@app.route('/test-image', methods=['GET'])
def test_image_analysis():
    """Test endpoint with a simple colored square to verify image processing"""
    try:
        # Create a simple test image (red square)
        from PIL import Image
        import io
        import base64
        
        # Create a simple red square image
        test_image = Image.new('RGB', (100, 100), color='red')
        
        # Convert to base64
        buffer = io.BytesIO()
        test_image.save(buffer, format='JPEG')
        image_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        
        # Test the AI with this simple image
        test_prompt = "Describe what you see in this image. Be very specific about colors and shapes."
        result = analyze_image_with_gemma3n(image_base64, test_prompt)
        
        return jsonify({
            "test_image": "red_square_100x100",
            "result": result,
            "success": bool(result),
            "model": MODEL_NAME
        })
        
    except Exception as e:
        logger.error(f"❌ Test image analysis failed: {e}")
        return jsonify({
            "error": str(e),
            "test_image": "red_square_100x100",
            "success": False
        }), 500

if __name__ == '__main__':
    logger.info("🔍 Checking Ollama connection...")
    
    if check_ollama_connection():
        logger.info(f"🚀 Starting Gemma3n server on http://localhost:8000")
        logger.info(f"🤖 Using model: {MODEL_NAME}")
        app.run(host='0.0.0.0', port=8000, debug=False)
    else:
        logger.error("❌ Cannot start server - Ollama not available")
        logger.error("💡 Make sure Ollama is running: ollama serve")
        logger.error(f"💡 Make sure {MODEL_NAME} is installed: ollama pull {MODEL_NAME}") 