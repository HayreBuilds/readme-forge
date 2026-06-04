#!/bin/bash
# Generate README for the current project
export NVIDIA_API_KEY="nvapi-..."
readme-forge . --output README.md --overwrite
