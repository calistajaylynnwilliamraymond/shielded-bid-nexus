#!/bin/bash
# Patch FHE SDK to fix CJS imports for Vite compatibility

SDK_FILE="node_modules/@zama-fhe/relayer-sdk/lib/web.js"

if [ -f "$SDK_FILE" ]; then
  # Fix keccak import
  sed -i.bak "s/import createHash from 'keccak';/import * as keccakModule from 'keccak'; const createHash = keccakModule.default || keccakModule;/" "$SDK_FILE"

  # Fix fetch-retry import
  sed -i.bak "s/import fetchRetry from 'fetch-retry';/import * as fetchRetryModule from 'fetch-retry'; const fetchRetry = fetchRetryModule.default || fetchRetryModule;/" "$SDK_FILE"

  # Remove backup file
  rm -f "${SDK_FILE}.bak"

  echo "✓ Patched FHE SDK for Vite compatibility"
else
  echo "⚠ FHE SDK not found, skipping patch"
fi
