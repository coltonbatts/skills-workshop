#!/bin/bash

# check-system.sh - Local AI System Health Check

MIN_CTX=8192

echo "🩺 AI Workstation Health Check..."

check_model() {
    local model=$1
    echo "--- Model: $model ---"
    
    # Check if model exists
    if ! ollama show "$model" &> /dev/null; then
        echo "❌ Model not found in Ollama."
        return 1
    fi

    # Try to get info (this is a bit hacky as ollama doesn't have a direct num_ctx reporter command)
    # But we can check the modelfile for customization
    CTX=$(ollama show "$model" --modelfile | grep -i "PARAMETER num_ctx" | awk '{print $3}')
    
    if [ -z "$CTX" ]; then
        echo "⚠️ No custom num_ctx found. Using Ollama default (usually 2048 or 4096)."
        if [ 4096 -lt $MIN_CTX ]; then
             echo "❌ Context window might be too small for complex audits!"
        fi
    else
        echo "✅ num_ctx set to: $CTX"
        if [ "$CTX" -lt "$MIN_CTX" ]; then
            echo "❌ num_ctx is below minimum recommendation ($MIN_CTX)."
        fi
    fi
}

check_model "llama3.2:1b"
check_model "llama3.1:8b"

check_lmstudio() {
    echo -e "\n--- LM Studio v1 API ---"
    if curl -s --connect-timeout 2 http://localhost:1234/api/v1/models &> /dev/null; then
        echo "✅ LM Studio API is reachable at http://localhost:1234"
        LOADED_MODELS=$(curl -s http://localhost:1234/api/v1/models | jq -r '.models[] | select(.loaded_instances | length > 0) | .display_name')
        if [ -n "$LOADED_MODELS" ]; then
            echo "🎾 Loaded Models:"
            echo "$LOADED_MODELS" | sed 's/^/- /'
        else
            echo "⚠️ No models currently loaded in LM Studio."
        fi
    else
        echo "❌ LM Studio API not reachable (Default: :1234). Is it running with v0.4.0+?"
    fi
}

check_lmstudio

echo -e "\n--- Environment ---"
echo "Ollama status: $(pgrep -x "ollama" > /dev/null && echo "Running ✅" || echo "Stopped ❌")"
