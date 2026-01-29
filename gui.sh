#!/bin/bash

# gui.sh - Launch the AI Command Center

echo "🚀 Starting AI Command Center..."

if [ ! -d "ai-commander" ]; then
    echo "❌ Error: ai-commander directory not found."
    exit 1
fi

cd ai-commander
npm run dev
