#!/bin/bash

# setup-workstation.sh - Bootstrap for AI Workstation

set -e

echo "🛠️ Bootstrapping AI Workstation..."

# 1. Check Dependencies
echo "🔍 Checking dependencies..."
commands=("aider" "ollama" "curl" "jq" "git")
for cmd in "${commands[@]}"; do
    if ! command -v "$cmd" &> /dev/null; then
        echo "❌ $cmd not found. Please install it."
        exit 1
    fi
    echo "✅ $cmd found."
done

# 2. Pull Models
echo "📥 Pulling models (this may take a while)..."
ollama pull llama3.2:1b
ollama pull llama3.1:8b

# 3. Setup Virtual Environment
if [ ! -d ".venv" ]; then
    echo "🐍 Creating virtual environment..."
    python3 -m venv .venv
fi

# 4. Verify GPU Acceleration
echo "🏎️ Verifying GPU acceleration..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍏 macOS detected. Checking for Metal support..."
    # Simple check for Apple Silicon
    if sysctl -n hw.optional.arm64 &> /dev/null; then
        echo "✅ Apple Silicon / Metal supported."
    else
        echo "⚠️ Non-ARM Mac. Metal support may be limited."
    fi
fi

# 5. LM Studio Check
echo "🎨 Checking LM Studio..."
if [ -d "/Applications/LM Studio.app" ]; then
    echo "✅ LM Studio found."
else
    echo "⚠️ LM Studio not found in /Applications. (Optional but recommended for v1 API features)"
fi

# 6. Initialize Skills

echo "✨ Workstation setup complete!"
echo "Run './check-system.sh' to verify your local models' configuration."
