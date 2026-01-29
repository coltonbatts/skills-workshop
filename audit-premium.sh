#!/bin/bash

# --- CONFIGURATION ---
LM_STUDIO_URL="http://127.0.0.1:1234/v1/chat/completions"
# Default to Liquid for speed, but you can change this to "GLM-4.6V-Flash"
MODEL=${1:-"liquid/lfm2.5-1.2b"} 
GLOBAL_SKILLS_PATH="$HOME/.gemini/antigravity/global_skills"
SKILL_FILE="$GLOBAL_SKILLS_PATH/next-best-practices/rsc-boundaries.md"
CODE_FILE="premium-starter/src/app/page.tsx"

# Check if skill and code files exist
if [ ! -f "$SKILL_FILE" ]; then
    echo "❌ Skill file not found at $SKILL_FILE"
    exit 1
fi

if [ ! -f "$CODE_FILE" ]; then
    echo "❌ Code file not found at $CODE_FILE"
    exit 1
fi

echo "🚀 Starting Audit of $CODE_FILE using $MODEL..."

# Read file contents
SKILL_CONTENT=$(cat "$SKILL_FILE" | sed 's/"/\\"/g' | awk '{printf "%s\\n", $0}' | tr -d '\r')
CODE_CONTENT=$(cat "$CODE_FILE" | sed 's/"/\\"/g' | awk '{printf "%s\\n", $0}' | tr -d '\r')

# Construct JSON payload manually (simplified for curl)
PROMPT="You are a Next.js auditor. Based on the SKILL instructions below, find violations in the CODE. Be concise.\\n\\nSKILL:\\n$SKILL_CONTENT\\n\\nCODE:\\n$CODE_CONTENT"

# Send request to LM Studio
JSON_PAYLOAD="{\"model\": \"$MODEL\", \"messages\": [{\"role\": \"user\", \"content\": \"$PROMPT\"}], \"temperature\": 0.1}"

echo "📡 Sending request to LM Studio..."

RESPONSE=$(curl -s -X POST "$LM_STUDIO_URL" \
     -H "Content-Type: application/json" \
     -d "$JSON_PAYLOAD")

# Check if curl succeeded
if [ $? -ne 0 ]; then
    echo "❌ Error connecting to LM Studio. Is the server running on port 1234?"
    exit 1
fi

# Print results (using jq if available, otherwise raw)
if command -v jq >/dev/null 2>&1; then
    echo -e "\n--- AUDIT RESULTS ---\n"
    echo "$RESPONSE" | jq -r '.choices[0].message.content'
else
    echo -e "\n--- AUDIT RESULTS (RAW) ---\n"
    echo "$RESPONSE"
fi
