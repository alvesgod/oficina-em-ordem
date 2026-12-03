#!/usr/bin/env bash
# Prepara o estúdio num container novo: vozes, transcrição, three.js. Idempotente.
set -e
cd "$(dirname "$0")"
pip install -q piper-tts faster-whisper kokoro-onnx soundfile numpy pillow 2>/dev/null
mkdir -p /home/user/voz && cp narrar.py /home/user/voz/narrar.py
HF=https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR
for v in faber; do for ext in onnx onnx.json; do
  f=/home/user/voz/pt_BR-$v-medium.$ext; [ -s "$f" ] || curl -sfL -o "$f" "$HF/$v/medium/pt_BR-$v-medium.$ext"; done; done
[ -d node_modules/three ] || npm install --silent
echo "estúdio pronto"
