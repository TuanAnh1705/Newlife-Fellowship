/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * VietQR Utility Helper
 * Wrapper functions for vietqr package
 */

import vietQR from 'vietqr';

export interface BankInfo {
  bin: string;
  code: string;
  name: string;
  shortName: string;
  logo?: string;
}

export interface QRGenerateOptions {
  bank: string;           // Bank BIN code
  accountNumber: string;  // Account number
  accountName: string;    // Account holder name
  amount: number;         // Amount in VND
  memo: string;          // Payment description
  template?: 'compact' | 'compact2' | 'qr_only' | 'print'; // QR template
}

export interface QRResult {
  success: boolean;
  qrDataURL: string;
  qrContent: string;
  error?: string;
}

/**
 * Generate QR code for payment
 */
export async function generatePaymentQR(options: QRGenerateOptions): Promise<QRResult> {
  try {
    const {
      bank,
      accountNumber,
      accountName,
      amount,
      memo,
      template = 'compact2',
    } = options;

    // Validate inputs
    if (!bank || !accountNumber || !accountName) {
      return {
        success: false,
        qrDataURL: '',
        qrContent: '',
        error: 'Missing required bank information',
      };
    }

    if (!amount || amount <= 0) {
      return {
        success: false,
        qrDataURL: '',
        qrContent: '',
        error: 'Invalid amount',
      };
    }

    // Generate QR using vietqr package
    const qrCode = await vietQR.generate({
      bank,
      accountNumber,
      accountName,
      amount,
      memo: memo || 'Payment',
      template,
    });

    // Handle different response formats
    let qrDataURL: string;
    let qrContent: string;

    if (typeof qrCode === 'string') {
      qrDataURL = qrCode;
      qrContent = qrCode;
    } else if (qrCode && typeof qrCode === 'object') {
      if ('data' in qrCode) {
        qrDataURL = qrCode.data as string;
        qrContent = qrCode.data as string;
      } else if ('url' in qrCode) {
        qrDataURL = qrCode.url as string;
        qrContent = qrCode.url as string;
      } else {
        throw new Error('Unexpected QR code format');
      }
    } else {
      throw new Error('Invalid QR code response');
    }

    return {
      success: true,
      qrDataURL,
      qrContent,
    };

  } catch (error: any) {
    console.error('VietQR generation error:', error);

    // Fallback to VietQR API URL
    const { bank, accountNumber, amount, memo } = options;
    const fallbackURL = `https://img.vietqr.io/image/${bank}-${accountNumber}-compact2.jpg?amount=${amount}&addInfo=${encodeURIComponent(memo || 'Payment')}`;

    return {
      success: false,
      qrDataURL: fallbackURL,
      qrContent: fallbackURL,
      error: error.message || 'QR generation failed, using fallback URL',
    };
  }
}

/**
 * Get list of supported banks
 */
export function getSupportedBanks(): BankInfo[] {
  try {
    const banks = vietQR.getBanks();
    
    if (banks && Array.isArray(banks)) {
      return banks.map((bank: any) => ({
        bin: bank.bin || bank.id || '',
        code: bank.code || bank.bin || '',
        name: bank.name || '',
        shortName: bank.shortName || bank.code || '',
        logo: bank.logo,
      }));
    }

    // Fallback to common banks
    return getCommonBanks();

  } catch (error) {
    console.error('Error getting banks from vietQR:', error);
    return getCommonBanks();
  }
}

/**
 * Get common Vietnamese banks (fallback)
 */
export function getCommonBanks(): BankInfo[] {
  return [
    { bin: '970422', code: 'MB', name: 'Ngân hàng TMCP Quân Đội', shortName: 'MB Bank' },
    { bin: '970436', code: 'VCB', name: 'Ngân hàng TMCP Ngoại Thương Việt Nam', shortName: 'Vietcombank' },
    { bin: '970407', code: 'TCB', name: 'Ngân hàng TMCP Kỹ Thương Việt Nam', shortName: 'Techcombank' },
    { bin: '970432', code: 'VPB', name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng', shortName: 'VPBank' },
    { bin: '970416', code: 'ACB', name: 'Ngân hàng TMCP Á Châu', shortName: 'ACB' },
    { bin: '970415', code: 'VTB', name: 'Ngân hàng TMCP Công Thương Việt Nam', shortName: 'VietinBank' },
    { bin: '970403', code: 'STB', name: 'Ngân hàng TMCP Sài Gòn Thương Tín', shortName: 'Sacombank' },
    { bin: '970405', code: 'AGRI', name: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn', shortName: 'Agribank' },
    { bin: '970448', code: 'OCB', name: 'Ngân hàng TMCP Phương Đông', shortName: 'OCB' },
    { bin: '970406', code: 'DON', name: 'Ngân hàng TMCP Đông Á', shortName: 'DongA Bank' },
    { bin: '970441', code: 'VIB', name: 'Ngân hàng TMCP Quốc tế', shortName: 'VIB' },
    { bin: '970443', code: 'SHB', name: 'Ngân hàng TMCP Sài Gòn - Hà Nội', shortName: 'SHB' },
    { bin: '970423', code: 'TPB', name: 'Ngân hàng TMCP Tiên Phong', shortName: 'TPBank' },
    { bin: '970426', code: 'MSB', name: 'Ngân hàng TMCP Hàng Hải', shortName: 'MSB' },
    { bin: '970412', code: 'PVB', name: 'Ngân hàng TMCP Đại Chúng Việt Nam', shortName: 'PVcomBank' },
  ];
}

/**
 * Find bank by BIN code
 */
export function findBankByBin(bin: string): BankInfo | null {
  const banks = getSupportedBanks();
  return banks.find(bank => bank.bin === bin) || null;
}

/**
 * Find bank by short name or code
 */
export function findBankByCode(code: string): BankInfo | null {
  const banks = getSupportedBanks();
  const upperCode = code.toUpperCase();
  return banks.find(
    bank => 
      bank.code.toUpperCase() === upperCode || 
      bank.shortName.toUpperCase() === upperCode
  ) || null;
}

/**
 * Validate bank account format
 */
export function validateAccountNumber(accountNumber: string): boolean {
  // Remove spaces and special characters
  const cleaned = accountNumber.replace(/[\s-]/g, '');
  
  // Basic validation: 6-20 digits
  if (!/^\d{6,20}$/.test(cleaned)) {
    return false;
  }

  // Bank-specific validation could be added here
  // For now, just basic format check
  return true;
}

/**
 * Format amount for display
 */
export function formatAmount(amount: number, currency: string = 'VND'): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

/**
 * Generate payment description with proper format
 */
export function generatePaymentDescription(
  prefix: string,
  bookingId: number | string,
  hotelName?: string
): string {
  const timestamp = Date.now().toString().slice(-6);
  const cleanHotelName = hotelName 
    ? hotelName.substring(0, 20).replace(/[^a-zA-Z0-9\s]/g, '')
    : '';
  
  return `${prefix}${bookingId}${timestamp} ${cleanHotelName}`.trim();
}

/**
 * Check if QR code is expired
 */
export function isQRExpired(expiresAt: string | Date): boolean {
  const expiryTime = new Date(expiresAt).getTime();
  return Date.now() >= expiryTime;
}

/**
 * Get remaining time in seconds
 */
export function getRemainingTime(expiresAt: string | Date): number {
  const expiryTime = new Date(expiresAt).getTime();
  const remaining = Math.max(0, Math.floor((expiryTime - Date.now()) / 1000));
  return remaining;
}

export default {
  generatePaymentQR,
  getSupportedBanks,
  getCommonBanks,
  findBankByBin,
  findBankByCode,
  validateAccountNumber,
  formatAmount,
  generatePaymentDescription,
  isQRExpired,
  getRemainingTime,
};