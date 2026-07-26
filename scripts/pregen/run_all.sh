#!/usr/bin/env bash
# scripts/pregen/run_all.sh
#
# GitScript AI — Pre-Generation Pipeline
#
# Runs all pre-generation steps to create static demo assets that the frontend
# expects under frontend/public/.  Only needs to be run once before a demo, or
# when character/dialogue data changes.
#
# Prerequisites:
#   - Python 3.11+ with openai and requests packages installed
#     (pip install openai requests  OR  cd backend && poetry install)
#   - OPENAI_API_KEY set in the environment
#
# Usage:
#   export OPENAI_API_KEY=sk-...
#   bash scripts/pregen/run_all.sh
#
#   # Generate portrait HD quality:
#   PORTRAIT_QUALITY=hd bash scripts/pregen/run_all.sh
#
#   # Skip portrait generation (TTS only):
#   SKIP_PORTRAITS=1 bash scripts/pregen/run_all.sh

set -euo pipefail

# -- Resolve repo root relative to this script --------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

echo "============================================"
echo " GitScript AI -- Pre-Generation Pipeline"
echo "============================================"
echo " Repo root : ${REPO_ROOT}"
echo " Timestamp : $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# -- Validate environment -----------------------------------------------------
if [[ -z "${OPENAI_API_KEY:-}" ]]; then
    echo "ERROR: OPENAI_API_KEY is not set."
    echo "       Run:  export OPENAI_API_KEY=sk-..."
    exit 1
fi

# -- Locate Python ------------------------------------------------------------
PYTHON="python3"
if ! command -v "${PYTHON}" &>/dev/null; then
    PYTHON="python"
fi
if ! command -v "${PYTHON}" &>/dev/null; then
    echo "ERROR: python3 / python not found on PATH."
    exit 1
fi

PYTHON_VERSION="$("${PYTHON}" --version 2>&1)"
echo "Python: ${PYTHON_VERSION}"
echo ""

# -- Step 1: Portraits --------------------------------------------------------
if [[ "${SKIP_PORTRAITS:-0}" == "1" ]]; then
    echo "[SKIP] Portrait generation disabled (SKIP_PORTRAITS=1)"
else
    QUALITY="${PORTRAIT_QUALITY:-standard}"
    echo "[1/2] Generating character portraits  (quality=${QUALITY})..."
    echo "      Output: frontend/public/assets/portraits/"
    echo ""

    "${PYTHON}" "${SCRIPT_DIR}/generate_portraits.py" --quality "${QUALITY}"
    echo ""
    echo "[1/2] Portraits done."
fi

echo ""

# -- Step 2: TTS --------------------------------------------------------------
if [[ "${SKIP_TTS:-0}" == "1" ]]; then
    echo "[SKIP] TTS generation disabled (SKIP_TTS=1)"
else
    echo "[2/2] Generating TTS audio lines..."
    echo "      Output: frontend/public/demo-assets/tts/"
    echo ""

    "${PYTHON}" "${SCRIPT_DIR}/generate_tts.py"
    echo ""
    echo "[2/2] TTS done."
fi

echo ""
echo "============================================"
echo " All pre-generation steps complete."
echo "============================================"
