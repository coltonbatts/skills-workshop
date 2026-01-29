#!/bin/bash

# lm-manage.sh - LM Studio v1 API Model Manager

HOST="http://localhost:1234"
API_MODEL_URL="$HOST/api/v1/models"
API_LOAD_URL="$HOST/api/v1/models/load"
API_UNLOAD_URL="$HOST/api/v1/models/unload"

usage() {
    echo "Usage: $0 [ls|load|unload] [model_key]"
    echo ""
    echo "Commands:"
    echo "  ls              List available models and their status"
    echo "  load <key>      Load a model by its key"
    echo "  unload <key>    Unload a model by its key"
    echo ""
    echo "Example:"
    echo "  $0 load liquid/lfm2.5-1.2b"
    exit 1
}

COMMAND=$1
shift

case $COMMAND in
    ls)
        echo "🔍 Fetching models from LM Studio..."
        curl -s $API_MODEL_URL | jq -r '.models[] | "\(.display_name) | \(.key) | \(if .loaded_instances | length > 0 then "✅ LOADED" else "💤 OFFLINE" end)"' | column -t -s '|'
        ;;
    load)
        KEY=$1
        if [ -z "$KEY" ]; then usage; fi
        echo "📥 Loading model: $KEY..."
        curl -s -X POST $API_LOAD_URL \
            -H "Content-Type: application/json" \
            -d "{\"model_key\": \"$KEY\"}" | jq .
        ;;
    unload)
        KEY=$1
        if [ -z "$KEY" ]; then usage; fi
        echo "📤 Unloading model: $KEY..."
        curl -s -X POST $API_UNLOAD_URL \
            -H "Content-Type: application/json" \
            -d "{\"model_key\": \"$KEY\"}" | jq .
        ;;
    *)
        usage
        ;;
esac
