#!/bin/bash

# HELPER SCRIPT TO LAUNCH LOCAL ASSISTANT
# This script starts Aider using your local Llama 3.1 model.

# Ensure Ollama is running (optional but helpful)
if ! pgrep -x "ollama" > /dev/null
then
    echo "⭕ Starting Ollama background service..."
    open -a Ollama
    sleep 5
fi

echo "🚀 Launching Aider with Llama 3.1 (8B)..."
echo "Tip: You can add files to the chat using '/add <filename>'"

aider --model ollama/llama3.1:8b --no-show-model-warnings
