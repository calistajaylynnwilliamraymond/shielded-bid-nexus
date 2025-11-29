/**
 * FHE SDK Initialization and Utilities
 * Based on Zama FHE Complete Guide v8.0
 *
 * ⚠️ IMPORTANT: For Vite/Webpack projects, use /web not /bundle
 * Updated 2025-11-12 based on latest guide
 */

import { createInstance, initSDK, SepoliaConfig } from '@zama-fhe/relayer-sdk/web';
import type { FhevmInstance } from '@zama-fhe/relayer-sdk/web';

let fheInstance: FhevmInstance | null = null;
let initPromise: Promise<FhevmInstance> | null = null;
let isInitialized = false;

/**
 * Initialize FHE SDK (singleton pattern)
 * This function ensures only one instance is created and shared
 * Optimized based on 2025-11-12 guide updates
 */
export async function initializeFHE(): Promise<FhevmInstance> {
  // Return existing instance if already initialized
  if (fheInstance) return fheInstance;

  // Return ongoing initialization if in progress
  if (initPromise) return initPromise;

  // Start new initialization
  initPromise = (async () => {
    try {
      console.log('🔐 Initializing FHE SDK...');

      // Step 1: Initialize WASM module (required once)
      if (!isInitialized) {
        await initSDK();
        isInitialized = true;
        console.log('✓ WASM initialized');
      }

      // Step 2: Create FHE instance with Sepolia config
      const instance = await createInstance(SepoliaConfig);
      console.log('✓ FHE instance created');

      fheInstance = instance;
      return instance;
    } catch (error) {
      console.error('❌ Failed to initialize FHE:', error);
      initPromise = null; // Reset to allow retry
      throw error;
    }
  })();

  return initPromise;
}

/**
 * Get current FHE instance without initializing
 * Returns null if not initialized
 */
export function getFHEInstance(): FhevmInstance | null {
  return fheInstance;
}

/**
 * Encrypt a single uint64 value
 * @param value - The value to encrypt (bigint)
 * @param contractAddress - Contract address (checksum format)
 * @param userAddress - User address
 * @returns Object containing encrypted handle and proof
 */
export async function encryptUint64(
  value: bigint,
  contractAddress: string,
  userAddress: string
): Promise<{ handle: Uint8Array; proof: Uint8Array }> {
  const fhe = await initializeFHE();

  // Create encrypted input
  const input = fhe.createEncryptedInput(
    contractAddress as `0x${string}`,
    userAddress
  );

  // Add the value (uint64)
  input.add64(value);

  // Encrypt and generate proof
  const { handles, inputProof } = await input.encrypt();

  return {
    handle: handles[0],
    proof: inputProof
  };
}

/**
 * Encrypt multiple values at once
 * All values will share the same proof
 */
export async function encryptBatch(
  contractAddress: string,
  userAddress: string,
  values: Array<{ value: bigint; type: 'uint8' | 'uint16' | 'uint32' | 'uint64' }>
): Promise<{ handles: Uint8Array[]; proof: Uint8Array }> {
  const fhe = await initializeFHE();

  const input = fhe.createEncryptedInput(
    contractAddress as `0x${string}`,
    userAddress
  );

  // Add all values in order
  for (const { value, type } of values) {
    switch(type) {
      case 'uint8':
        input.add8(Number(value));
        break;
      case 'uint16':
        input.add16(Number(value));
        break;
      case 'uint32':
        input.add32(Number(value));
        break;
      case 'uint64':
        input.add64(value);
        break;
    }
  }

  const { handles, inputProof } = await input.encrypt();

  return {
    handles,
    proof: inputProof
  };
}

/**
 * Reset FHE instance (useful for testing or network changes)
 */
export function resetFHE(): void {
  fheInstance = null;
  initPromise = null;
  console.log('FHE instance reset');
}

/**
 * FHEVM 0.9: Decrypt multiple handles using public decryption
 * This is the core decryption method for event-driven architecture
 *
 * @param contractAddress - Contract address where handles were created
 * @param handles - Array of encrypted handles (bytes32 from events)
 * @returns Decrypted values, cleartexts (ABI-encoded), and proof
 */
export async function decryptMultiple(
  contractAddress: string,
  handles: string[]
): Promise<{
  values: bigint[];
  cleartexts: string;
  decryptionProof: string;
}> {
  const fhe = await initializeFHE();

  try {
    console.log('🔓 Starting public decryption for', handles.length, 'handles');

    // Call Relayer SDK's publicDecrypt method (FHEVM 0.9)
    const result = await fhe.decrypt(
      contractAddress as `0x${string}`,
      handles as `0x${string}`[]
    );

    // Extract values from result
    const values: bigint[] = [];
    for (const handle of handles) {
      const value = result[handle];
      values.push(BigInt(value));
    }

    console.log('✓ Decryption successful:', values);

    return {
      values,
      cleartexts: result.cleartexts || '0x',
      decryptionProof: result.decryptionProof || '0x'
    };
  } catch (error) {
    console.error('❌ Decryption failed:', error);
    throw new Error(`Failed to decrypt handles: ${error}`);
  }
}

/**
 * FHEVM 0.9: User decrypt (for user's own encrypted data)
 * This doesn't require events - user can decrypt their own values directly
 *
 * @param contractAddress - Contract address
 * @param handle - Single encrypted handle
 * @returns Decrypted value as bigint
 */
export async function userDecrypt(
  contractAddress: string,
  handle: string
): Promise<bigint> {
  const fhe = await initializeFHE();

  try {
    console.log('🔓 User decrypting handle:', handle);

    const result = await fhe.decrypt(
      contractAddress as `0x${string}`,
      handle as `0x${string}`
    );

    const value = BigInt(result);
    console.log('✓ User decryption successful:', value);

    return value;
  } catch (error) {
    console.error('❌ User decryption failed:', error);
    throw new Error(`Failed to decrypt handle: ${error}`);
  }
}
