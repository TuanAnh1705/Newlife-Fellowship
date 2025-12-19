/**
 * Type definitions for vietqr npm package
 * Place this file at: types/vietqr.d.ts or src/types/vietqr.d.ts
 */

declare module 'vietqr' {
  /**
   * Bank information interface
   */
  export interface Bank {
    /** Bank BIN code (e.g., "970422") */
    bin: string;
    /** Bank code (e.g., "MB") */
    code: string;
    /** Full bank name */
    name: string;
    /** Short bank name */
    shortName: string;
    /** Bank logo URL (optional) */
    logo?: string;
    /** Bank ID (same as bin) */
    id?: string;
  }

  /**
   * QR generation options
   */
  export interface GenerateOptions {
    /** Bank BIN code (e.g., "970422" for MB Bank) */
    bank: string;
    
    /** Bank account number */
    accountNumber: string;
    
    /** Account holder name (uppercase, no accents recommended) */
    accountName: string;
    
    /** Payment amount in VND */
    amount: number;
    
    /** Payment memo/description */
    memo: string;
    
    /** 
     * QR code template
     * - compact: Small size with basic info
     * - compact2: Balanced size with nice UI (recommended)
     * - qr_only: Only QR code without text
     * - print: Large size for printing
     */
    template?: 'compact' | 'compact2' | 'qr_only' | 'print';
  }

  /**
   * QR generation result
   * Can be a string (URL or base64) or an object with data/url properties
   */
  export type QRResult = string | {
    data?: string;
    url?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
  };

  /**
   * Generate QR code for payment
   * 
   * @param options - QR generation options
   * @returns Promise resolving to QR code (URL, base64, or object)
   * 
   * @example
   * ```typescript
   * const qr = await vietQR.generate({
   *   bank: '970422',
   *   accountNumber: '0123456789',
   *   accountName: 'NGUYEN VAN A',
   *   amount: 1500000,
   *   memo: 'HOTEL123 Payment',
   *   template: 'compact2',
   * });
   * ```
   */
  export function generate(options: GenerateOptions): Promise<QRResult>;

  /**
   * Get list of supported banks in Vietnam
   * 
   * @returns Array of bank information
   * 
   * @example
   * ```typescript
   * const banks = vietQR.getBanks();
   * console.log(banks); // [{ bin: '970422', code: 'MB', name: '...', ... }]
   * ```
   */
  export function getBanks(): Bank[];

  /**
   * Default export containing all functions
   */
  const vietQR: {
    generate: typeof generate;
    getBanks: typeof getBanks;
  };

  export default vietQR;
}

/**
 * Usage examples:
 * 
 * 1. Default import:
 * import vietQR from 'vietqr';
 * const qr = await vietQR.generate({ ... });
 * const banks = vietQR.getBanks();
 * 
 * 2. Named imports:
 * import { generate, getBanks } from 'vietqr';
 * const qr = await generate({ ... });
 * const banks = getBanks();
 * 
 * 3. With types:
 * import vietQR, { GenerateOptions, Bank } from 'vietqr';
 * const options: GenerateOptions = { ... };
 * const qr = await vietQR.generate(options);
 */