#!/bin/bash
# Generate READMEs for popular GitHub repos
export NVIDIA_API_KEY="nvapi-..."
readme-forge expressjs/express --style minimal
readme-forge facebook/react --output react-readme.md
readme-forge sindresorhus/got
