/**
 * Browser polyfills for Node.js globals
 * Required by @zama-fhe/relayer-sdk dependencies (keccak, etc.)
 */

import { Buffer } from 'buffer';

// Make Buffer available globally
if (typeof window !== 'undefined') {
  (window as any).Buffer = Buffer;
}

// Also set on globalThis for universal access
(globalThis as any).Buffer = Buffer;
