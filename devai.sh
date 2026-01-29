#!/bin/bash

# devai - Model Router CLI

TASK=$1
shift

MODEL_LINT="llama3.2:1b"
MODEL_CODER="llama3.1:8b"
MODEL_AUDIT="liquid/lfm2.5-1.2b"

# LM Studio detection
LM_STUDIO_MODELS=$(curl -s --connect-timeout 1 http://localhost:1234/api/v1/models 2>/dev/null)
LM_STUDIO_ACTIVE=$(echo "$LM_STUDIO_MODELS" | jq -r '.models[] | select(.loaded_instances | length > 0) | .key' 2>/dev/null | head -n 1)

case $TASK in
    lint|fix)
        if [ -n "$LM_STUDIO_ACTIVE" ]; then
            echo "🎨 Using LM Studio ($LM_STUDIO_ACTIVE) for coding task..."
            aider --openai-api-base http://localhost:1234/v1 --openai-api-key lm-studio --model "openai/$LM_STUDIO_ACTIVE" "$@"
        else
            echo "🤖 Using Ollama ($MODEL_CODER) for coding task..."
            aider --model "ollama/$MODEL_CODER" "$@"
        fi
        ;;
    review|audit)
        echo "🧐 Using audit script with $MODEL_AUDIT..."
        /Users/coltonbatts/skills-workshop/skills-workshop/audit.sh "$MODEL_AUDIT" "$@"
        ;;
    manage)
        /Users/coltonbatts/skills-workshop/skills-workshop/lm-manage.sh "$@"
        ;;
    setup)
        /Users/coltonbatts/skills-workshop/skills-workshop/setup-workstation.sh
        ;;
    check)
        /Users/coltonbatts/skills-workshop/skills-workshop/check-system.sh
        ;;
    *)
        echo "Usage: devai [lint|fix|review|audit|manage|setup|check] [args]"
        exit 1
        ;;
esac
