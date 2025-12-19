/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    CheckCircle2,
    Clock,
    Copy,
    QrCode,
    RefreshCw,
    AlertCircle,
    Download,
    ShieldCheck,
    Loader2
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface QRPaymentFormProps {
    bookingDetailId: number;
    amount: number;
    checkIn: string;
    checkOut: string;
    bookingInfo: any;
}

export default function QRPaymentForm({
    bookingDetailId,
    amount,
    checkIn,
    checkOut,
    bookingInfo,
}: QRPaymentFormProps) {
    const router = useRouter();

    // Form state
    const [customerName, setCustomerName] = useState(bookingInfo.customerName || '');
    const [customerEmail, setCustomerEmail] = useState(bookingInfo.customerEmail || '');
    const [customerPhone, setCustomerPhone] = useState(bookingInfo.customerPhone || '');

    // Payment state
    const [qrData, setQrData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<'pending' | 'completed' | 'expired'>('pending');
    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    
    // Polling ref to prevent multiple intervals
    const isCheckingRef = useRef(false);

    // 1. Timer đếm ngược hết hạn QR
    useEffect(() => {
        if (!qrData || !qrData.expiresAt || paymentStatus === 'completed') return;

        const expiryTime = new Date(qrData.expiresAt).getTime();
        const timer = setInterval(() => {
            const now = Date.now();
            const remaining = Math.max(0, Math.floor((expiryTime - now) / 1000));
            setTimeLeft(remaining);

            if (remaining <= 0) {
                setPaymentStatus('expired');
                clearInterval(timer);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [qrData, paymentStatus]);

    // Tự động kiểm tra trạng thái mỗi 2 giây
    useEffect(() => {
        // Chỉ chạy khi đã có QR và chưa hoàn thành
        if (!qrData || paymentStatus !== 'pending') return;

        const checkStatus = async () => {
            if (isCheckingRef.current) return;
            isCheckingRef.current = true;

            try {
                // timestamp để tránh cache trình duyệt
                const res = await api.get(`/api/payment/qr/verify?paymentId=${qrData.paymentId}&t=${Date.now()}`);
                
                // NẾU THẤY COMPLETED THÌ REDIRECT ---
                if (res.data.status === 'completed') {
                    setPaymentStatus('completed');
                    toast.success("Thanh toán thành công! Đang chuyển hướng...");
                    
                    // Dừng polling và chuyển hướng sau 2s
                    setTimeout(() => {
                        router.push(`/bookings/review/${qrData.bookingId}`); 
                    }, 2000);
                }
            } catch (error) {
                console.error("Polling error", error);
            } finally {
                isCheckingRef.current = false;
            }
        };

        // Kiểm tra ngay lập tức lần đầu
        checkStatus();

        // Thiết lập interval 2.5 giây
        const intervalId = setInterval(checkStatus, 2500);

        return () => clearInterval(intervalId);
    }, [qrData, paymentStatus, router]);

    const handleCreateQR = async () => {
        if (!customerName.trim() || !customerPhone.trim()) {
            toast.error("Vui lòng nhập đầy đủ thông tin");
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/api/payment/qr/create', {
                bookingDetailId,
                amount,
                checkIn,
                checkOut,
                customerId: bookingInfo.customerId,
                bookingData: {
                    ...bookingInfo,
                    customerName: customerName.trim(),
                    customerEmail: customerEmail.trim() || undefined,
                    customerPhone: customerPhone.trim(),
                },
            });
            setQrData(response.data);
            setPaymentStatus('pending');
            toast.success("Mã QR đã được tạo");
        } catch (error: any) {
            console.error(error);
            toast.error("Lỗi tạo mã QR");
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} đã được sao chép`);
    };

    const downloadQRCode = () => {
        if (!qrData?.qrDataURL) return;
        const link = document.createElement('a');
        link.href = qrData.qrDataURL;
        link.download = `QR-Payment-${qrData.paymentRef}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Đã tải ảnh QR");
    };

    //Chưa tạo QR -> Form nhập thông tin
    if (!qrData) {
        return (
            <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                    <QrCode className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-blue-900">Thanh toán QR tự động</p>
                        <p className="text-xs text-blue-700">Hệ thống sẽ tự động xác nhận ngay khi nhận được tiền.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <Label>Họ và tên <span className="text-red-500">*</span></Label>
                        <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="mt-1" placeholder="Nguyễn Văn A" />
                    </div>
                    <div>
                        <Label>Email</Label>
                        <Input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="mt-1" placeholder="example@email.com" />
                    </div>
                    <div>
                        <Label>Số điện thoại <span className="text-red-500">*</span></Label>
                        <Input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="mt-1" placeholder="0123456789" />
                    </div>
                </div>

                <Button onClick={handleCreateQR} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white" size="lg">
                    {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Đang tạo mã...</> : <><QrCode className="mr-2 h-5 w-5" /> Tạo mã QR thanh toán</>}
                </Button>
            </div>
        );
    }

    // Đã có QR -> Hiển thị QR & Trạng thái
    return (
        <div className="space-y-6">
            {/* 1. Trạng thái thành công */}
            {paymentStatus === 'completed' && (
                <Card className="bg-green-50 border-green-200 animate-in fade-in zoom-in duration-300">
                    <CardContent className="pt-6 text-center">
                        <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-3" />
                        <h3 className="text-xl font-bold text-green-700">Thanh toán thành công!</h3>
                        <p className="text-sm text-green-600 mt-1">Đang chuyển đến hóa đơn...</p>
                    </CardContent>
                </Card>
            )}

            {/* 2. Trạng thái hết hạn */}
            {paymentStatus === 'expired' && (
                <Card className="bg-red-50 border-red-200">
                    <CardContent className="pt-6 text-center">
                        <AlertCircle className="h-10 w-10 text-red-600 mx-auto mb-2" />
                        <p className="font-semibold text-red-700">Mã QR đã hết hạn</p>
                        <Button 
                            onClick={() => { setQrData(null); setPaymentStatus('pending'); }} 
                            variant="outline" 
                            className="mt-4 border-red-200 text-red-700 hover:bg-red-100"
                        >
                            Tạo mã mới
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* 3. Đang chờ thanh toán */}
            {paymentStatus === 'pending' && (
                <>
                    {/* Timer */}
                    {timeLeft !== null && (
                        <div className="flex justify-between items-center bg-orange-50 p-3 rounded-lg border border-orange-200">
                            <div className="flex items-center gap-2 text-orange-700">
                                <Clock className="h-4 w-4" />
                                <span className="text-sm font-medium">Hết hạn trong:</span>
                            </div>
                            <span className="text-lg font-bold text-orange-700 font-mono">{formatTime(timeLeft)}</span>
                        </div>
                    )}

                    {/* QR Code Image */}
                    <Card className="overflow-hidden border-2 border-blue-100 shadow-sm">
                        <CardContent className="p-6 text-center">
                            <h3 className="font-semibold text-gray-800 mb-4">Quét mã để thanh toán</h3>
                            <div className="relative w-64 h-64 mx-auto bg-white p-2 rounded-xl border border-gray-200 shadow-inner mb-4">
                                {qrData.qrDataURL ? (
                                    <img src={qrData.qrDataURL} alt="QR Code" className="w-full h-full object-contain mix-blend-multiply" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">Loading...</div>
                                )}
                            </div>
                            <div className="space-y-1 mb-4">
                                <p className="text-sm text-gray-500">Số tiền cần thanh toán</p>
                                <p className="text-2xl font-bold text-green-600">{amount.toLocaleString('vi-VN')} VND</p>
                            </div>
                            <Button onClick={downloadQRCode} variant="outline" size="sm" className="h-8 text-xs">
                                <Download className="h-3 w-3 mr-1" /> Lưu ảnh
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Manual Info */}
                    <Card>
                        <CardContent className="pt-6 space-y-3 text-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <ShieldCheck className="w-4 h-4 text-green-600" />
                                <h4 className="font-medium text-gray-700">Thông tin chuyển khoản</h4>
                            </div>
                            
                            <div className="grid gap-3">
                                <InfoRow label="Ngân hàng" value={qrData.bankInfo.bankName} />
                                <InfoRow 
                                    label="Số tài khoản" 
                                    value={qrData.bankInfo.accountNo} 
                                    onCopy={() => copyToClipboard(qrData.bankInfo.accountNo, 'STK')} 
                                    highlight 
                                />
                                <InfoRow label="Chủ tài khoản" value={qrData.bankInfo.accountName} />
                                
                                <div className="bg-yellow-50 p-3 rounded border border-yellow-200 mt-2">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-yellow-800 text-xs font-semibold uppercase">Nội dung (Bắt buộc đúng)</span>
                                        <Copy className="h-4 w-4 text-yellow-600 cursor-pointer" onClick={() => copyToClipboard(qrData.paymentRef, 'Nội dung')} />
                                    </div>
                                    <p className="font-mono font-bold text-lg text-yellow-900 break-all">{qrData.paymentRef}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Loading Indicator */}
                    <div className="text-center py-4 space-y-2">
                        <div className="flex items-center justify-center gap-2 text-blue-600 animate-pulse">
                            <RefreshCw className="h-5 w-5 animate-spin" />
                            <span className="font-medium">Đang chờ ngân hàng xác nhận...</span>
                        </div>
                        <p className="text-xs text-gray-400">Không cần nhấn nút, hệ thống sẽ tự động cập nhật.</p>
                    </div>
                </>
            )}
        </div>
    );
}

// Helper component
function InfoRow({ label, value, onCopy, highlight = false }: any) {
    return (
        <div className="flex justify-between items-center p-2.5 bg-gray-50 rounded border border-gray-100">
            <span className="text-gray-500">{label}</span>
            <div className="flex items-center gap-2">
                <span className={`font-medium ${highlight ? 'font-mono text-lg text-gray-900' : ''}`}>{value}</span>
                {onCopy && <Copy className="h-4 w-4 text-gray-400 cursor-pointer hover:text-blue-600" onClick={onCopy} />}
            </div>
        </div>
    )
}