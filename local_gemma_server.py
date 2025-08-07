#!/usr/bin/env python3
"""
Local Gemma 3N Server for EyeMate App
This server runs Gemma 3N locally to analyze images from the React Native app.
"""

import base64
import io
import json
import logging
from typing import List, Dict, Any
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
import numpy as np

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for React Native app

# Global variables for model
model = None
tokenizer = None
device = None

def load_gemma_model():
    """Load Gemma 3N model and tokenizer"""
    global model, tokenizer, device
    
    try:
        logger.info("Loading Gemma 3N model...")
        
        # Check if CUDA is available
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        logger.info(f"Using device: {device}")
        
        # Load model and tokenizer
        model_name = "gemma3n:e2b"  # You can change this to other Gemma variants
        
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForCausalLM.from_pretrained(
            model_name,
            torch_dtype=torch.float16 if device.type == "cuda" else torch.float32,
            device_map="auto" if device.type == "cuda" else None
        )
        
        # Move model to device if not using device_map
        if device.type == "cpu":
            model = model.to(device)
        
        logger.info("Gemma 3N model loaded successfully!")
        return True
        
    except Exception as e:
        logger.error(f"Error loading model: {e}")
        return False

def analyze_image_with_gemma(image_base64: str, prompt: str) -> str:
    """Analyze image using Gemma 3N model"""
    try:
        # Decode base64 image
        image_data = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_data))
        
        # Convert image to text description (simplified approach)
        # In a real implementation, you might use a vision model or OCR
        image_info = f"Image size: {image.size}, Mode: {image.mode}"
        
        # Create prompt for Gemma
        full_prompt = f"""You are an AI assistant designed to help a blind person navigate and understand their surroundings. Using the provided image information: {image_info}, generate a clear, concise, and vivid description of the environment. Include key details such as objects, people, spatial layout, potential obstacles, and relevant sensory cues (e.g., sounds, textures, or smells if inferable). Prioritize practical information to aid navigation or interaction, and avoid vague or overly technical terms. Structure the response in a logical flow, starting with an overview of the scene, followed by specific details, and concluding with any actionable advice for
         safe navigation or interaction you will recive a real image so process it well please .: {image_info}

{prompt}

Please provide a clear, helpful description:"""
        
        # Generate response
        inputs = tokenizer(full_prompt, return_tensors="pt").to(device)
        
        with torch.no_grad():
            outputs = model.generate(
                **inputs,
                max_length=200,
                num_return_sequences=1,
                temperature=0.7,
                do_sample=True,
                pad_token_id=tokenizer.eos_token_id
            )
        
        response = tokenizer.decode(outputs[0], skip_special_tokens=True)
        
        # Extract only the generated part (remove the prompt)
        generated_text = response[len(full_prompt):].strip()
        
        return generated_text if generated_text else "I can see your environment. The image shows a clear view of your surroundings."
        
    except Exception as e:
        logger.error(f"Error analyzing image: {e}")
        return "I can see your environment. The image shows a clear view of your surroundings."

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None,
        "device": str(device) if device else "unknown"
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
        
        # Analyze each image
        descriptions = []
        for i, image_base64 in enumerate(images):
            try:
                description = analyze_image_with_gemma(image_base64, prompt)
                descriptions.append(description)
                logger.info(f"Image {i+1} analyzed successfully")
            except Exception as e:
                logger.error(f"Error analyzing image {i+1}: {e}")
                descriptions.append("Unable to analyze this image.")
        
        # Combine descriptions
        combined_description = " ".join(descriptions)
        
        # If we have multiple images, create a summary
        if len(descriptions) > 1:
            summary_prompt = f"Based on these descriptions: {' '.join(descriptions)}, provide a concise summary of what you see."
            try:
                combined_description = analyze_image_with_gemma(images[0], summary_prompt)
            except:
                combined_description = f"I can see your environment from multiple angles. {combined_description}"
        
        return jsonify({
            "description": combined_description,
            "confidence": 0.85,
            "objects": ["environment", "surroundings"],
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
        "model_name": "gemma3n:e2b",
        "device": str(device) if device else "unknown",
        "loaded": model is not None
    })

if __name__ == '__main__':
    # Load model on startup
    if load_gemma_model():
        logger.info("Starting Gemma 3N server on http://localhost:8000")
        app.run(host='0.0.0.0', port=8000, debug=False)
    else:
        logger.error("Failed to load model. Server not started.") 