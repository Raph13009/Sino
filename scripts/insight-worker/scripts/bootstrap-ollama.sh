#!/usr/bin/env bash
# Run on the Dokploy host (SSH or dokploy-server schedule).
# Installs Ollama if missing and pulls the writing model.
set -euo pipefail

MODEL="${OLLAMA_MODEL:-qwen2.5:14b}"
FALLBACK="${OLLAMA_FALLBACK_MODEL:-qwen2.5:7b}"

if ! command -v ollama >/dev/null 2>&1; then
  echo "[bootstrap-ollama] installing Ollama..."
  curl -fsSL https://ollama.com/install.sh | sh
fi

if command -v systemctl >/dev/null 2>&1; then
  sudo systemctl enable --now ollama || true
fi

echo "[bootstrap-ollama] waiting for API..."
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

curl -fsS http://127.0.0.1:11434/api/tags >/dev/null

echo "[bootstrap-ollama] pulling ${MODEL}..."
ollama pull "${MODEL}" || {
  echo "[bootstrap-ollama] ${MODEL} failed — pulling fallback ${FALLBACK}"
  ollama pull "${FALLBACK}"
}

echo "[bootstrap-ollama] smoke test..."
curl -fsS http://127.0.0.1:11434/api/chat \
  -d "{\"model\":\"${MODEL}\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with OK only\"}],\"stream\":false}" \
  | head -c 400
echo
echo "[bootstrap-ollama] done"
