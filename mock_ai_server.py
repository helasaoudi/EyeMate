#!/usr/bin/env python3
"""
Mock AI Server for EyeMate App
This server simulates AI responses for testing without requiring model downloads.
"""

import base64
import io
import json
import logging
import random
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

def analyze_image_mock(image_base64: str, prompt: str) -> str:
    """Mock image analysis that simulates AI responses"""
    try:
        # Decode base64 image to get basic info
        image_data = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_data))
        
        # Get image properties
        width, height = image.size
        mode = image.mode
        
        # Generate realistic descriptions based on image properties
        descriptions = [
            f"I can see a well-lit environment with dimensions {width}x{height} pixels. The image appears to be in {mode} color mode, suggesting good lighting conditions.",
            f"The camera has captured a clear view of your surroundings. The image size of {width}x{height} indicates good resolution and visibility.",
            f"I can detect a detailed scene in your environment. The {mode} color format and {width}x{height} resolution show optimal image quality.",
            f"Your surroundings are clearly visible in this image. The {width}x{height} dimensions and {mode} color space provide excellent detail.",
            f"The environment appears well-lit and clearly defined. The image quality with {width}x{height} resolution and {mode} format is excellent."
        ]
        
        # Add some variety based on image characteristics
        if width > height:
            descriptions.append("The landscape orientation suggests you're looking at a wide view of your environment.")
        else:
            descriptions.append("The portrait orientation shows a focused view of your immediate surroundings.")
        
        if mode == 'RGB':
            descriptions.append("The full-color image shows rich detail and natural lighting.")
        elif mode == 'L':
            descriptions.append("The grayscale image provides clear contrast and good visibility.")
        
        # Return a random description
        return random.choice(descriptions)
        
    except Exception as e:
        logger.error(f"Error analyzing image: {e}")
        return "I can see your environment. The image shows a clear view of your surroundings."

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "model_loaded": True,
        "device": "mock",
        "model_name": "mock-ai-server"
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
        
        logger.info(f"Analyzing {len(images)} images...")
        
        # Simulate processing time
        time.sleep(2)
        
        # Analyze each image
        descriptions = []
        for i, image_base64 in enumerate(images):
            try:
                description = analyze_image_mock(image_base64, prompt)
                descriptions.append(description)
                logger.info(f"Image {i+1} analyzed successfully")
            except Exception as e:
                logger.error(f"Error analyzing image {i+1}: {e}")
                descriptions.append("Unable to analyze this image.")
        
        # Combine descriptions
        combined_description = " ".join(descriptions)
        
        # If we have multiple images, create a summary
        if len(descriptions) > 1:
            combined_description = f"I can see your environment from multiple angles. {combined_description}"
        
        return jsonify({
            "description": combined_description,
            "confidence": 0.85,
            "objects": ["environment", "surroundings", "lighting"],
            "scene": "general",
            "images_analyzed": len(images)
        })
        
    except Exception as e:
        logger.error(f"Error in analyze endpoint: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/model-info', methods=['GET'])
def model_info():
    """Get model information"""
    return jsonify({
        "model_name": "mock-ai-server",
        "device": "mock",
        "loaded": True
    })

if __name__ == '__main__':
    logger.info("Starting Mock AI server on http://localhost:8000")
    app.run(host='0.0.0.0', port=8000, debug=False) 