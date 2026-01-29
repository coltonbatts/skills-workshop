#!/bin/bash

# audit.sh - Senior Dev AI Gate

# --- CONFIGURATION ---
LM_STUDIO_URL="http://127.0.0.1:1234/v1/chat/completions"
MODEL=${1:-"liquid/lfm2.5-1.2b"} 
GLOBAL_SKILLS_PATH="$HOME/.gemini/antigravity/global_skills"
SKILL_FILE="$GLOBAL_SKILLS_PATH/next-best-practices/rsc-boundaries.md"
STRICT_MODE=false
USE_DIFF=false
REPORT_FILE="audit-report.md"

# Parse arguments
while [[ "$#" -gt 0 ]]; do
    case $1 in
        --strict) STRICT_MODE=true ;;
        --diff) USE_DIFF=true ;;
        *) MODEL=$1 ;;
    esac
    shift
done

echo "🚀 Starting Senior Audit using $MODEL..."

# 1. Environment Guard
if command -v ./check-system.sh >/dev/null 2>&1; then
    ./check-system.sh | grep "❌" && [ "$STRICT_MODE" = true ] && echo "🛑 System check failed in strict mode." && exit 1
fi

# 2. Prepare Code Content
if [ "$USE_DIFF" = true ]; then
    echo "🔍 Auditing GIT DIFF..."
    CODE_CONTENT=$(git diff HEAD | sed 's/"/\\"/g' | awk '{printf "%s\\n", $0}' | tr -d '\r')
else
    # Default to a specific file or all staged if no file provided? 
    # For now, let's keep it simple or use a default
    CODE_FILE="ProblematicComponent.tsx"
    if [ ! -f "$CODE_FILE" ]; then
        echo "❌ Code file not found: $CODE_FILE"
        exit 1
    fi
    CODE_CONTENT=$(cat "$CODE_FILE" | sed 's/"/\\"/g' | awk '{printf "%s\\n", $0}' | tr -d '\r')
fi

# 3. Read Skill
if [ ! -f "$SKILL_FILE" ]; then
    echo "❌ Skill file not found: $SKILL_FILE"
    exit 1
fi
SKILL_CONTENT=$(cat "$SKILL_FILE" | sed 's/"/\\"/g' | awk '{printf "%s\\n", $0}' | tr -d '\r')

# 4. Construct Prompt
PROMPT="You are a Senior Developer Audit Bot.
Analyze the following code changes against the provided rules.
Provide a report in Markdown with:
1. Summary (PASS/FAIL)
2. Findings grouped by category
3. Exact file:line pointers
4. Suggested patches (diff format)

RULES:
$SKILL_CONTENT

CODE/DIFF:
$CODE_CONTENT"

# 5. Send Request
JSON_PAYLOAD="{\"model\": \"$MODEL\", \"messages\": [{\"role\": \"user\", \"content\": \"$PROMPT\"}], \"temperature\": 0.1}"

echo "📡 Requesting audit..."
RESPONSE=$(curl -s -X POST "$LM_STUDIO_URL" -H "Content-Type: application/json" -d "$JSON_PAYLOAD")

if [ $? -ne 0 ]; then
    echo "❌ AI Server unreachable."
    exit 1
fi

RESULT=$(echo "$RESPONSE" | jq -r '.choices[0].message.content')

# 6. Generate Report
echo "# Audit Report - $(date)" > "$REPORT_FILE"
echo "Model: $MODEL" >> "$REPORT_FILE"
echo "Strict Mode: $STRICT_MODE" >> "$REPORT_FILE"
echo -e "\n$RESULT" >> "$REPORT_FILE"

echo "✅ Audit complete. Report saved to $REPORT_FILE"

# 7. Strict Mode Enforcement
if [ "$STRICT_MODE" = true ]; then
    if echo "$RESULT" | grep -iq "FAIL"; then
        echo "🛑 Audit FAILED (Strict Mode)"
        exit 1
    fi
fi
