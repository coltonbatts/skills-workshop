#!/bin/bash

# benchmark.sh - AI Performance Tracking

MODELS=("llama3.2:1b" "llama3.1:8b")

echo "📊 Running Local Benchmarks..."
echo "Model | Task | Time | Status"
echo "--- | --- | --- | ---"

for model in "${MODELS[@]}"; do
    START=$(date +%s)
    # Simple prompt to test latency
    RESPONSE=$(curl -s -X POST http://127.0.0.1:11434/api/generate -d "{\"model\": \"$model\", \"prompt\": \"Write a hello world in python\", \"stream\": false}")
    END=$(date +%s)
    DURATION=$((END - START))
    
    if [ $? -eq 0 ]; then
        STATUS="✅"
    else
        STATUS="❌"
    fi
    
    echo "$model | Hello World | ${DURATION}s | $STATUS"
done
