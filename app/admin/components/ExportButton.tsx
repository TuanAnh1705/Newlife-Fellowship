'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Download, FileSpreadsheet, Loader2, CheckCircle2 } from 'lucide-react';

interface ExportButtonProps {
  period: string;
}

export default function ExportButton({ period }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleExport = async (type: 'summary' | 'detailed' | 'transactions') => {
    try {
      setLoading(true);
      setSuccess(false);

      console.log('Exporting Excel:', { period, type });

      // Call export API
      const response = await fetch(`/api/export/excel?period=${period}&type=${type}`);

      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `bao-cao-thanh-toan-${period}.xlsx`;
      
      if (contentDisposition) {
        const matches = /filename="(.+)"/.exec(contentDisposition);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }

      // Download file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Show success
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);

      console.log(' Export successful:', filename);

    } catch (error) {
      console.error('Export error:', error);
      alert('Không thể xuất báo cáo. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          className="bg-white text-blue-600 hover:bg-blue-50"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Đang xuất...
            </>
          ) : success ? (
            <>
              <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
              Đã xuất!
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Xuất báo cáo
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4" />
          Chọn loại báo cáo
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={() => handleExport('summary')}
          disabled={loading}
          className="cursor-pointer"
        >
          <div className="flex flex-col gap-1">
            <span className="font-medium">Báo cáo tổng quan</span>
            <span className="text-xs text-gray-500">
              Thống kê tổng hợp, phương thức, doanh thu
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleExport('transactions')}
          disabled={loading}
          className="cursor-pointer"
        >
          <div className="flex flex-col gap-1">
            <span className="font-medium">Giao dịch chi tiết</span>
            <span className="text-xs text-gray-500">
              Danh sách giao dịch với thông tin đầy đủ
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleExport('detailed')}
          disabled={loading}
          className="cursor-pointer"
        >
          <div className="flex flex-col gap-1">
            <span className="font-medium">Báo cáo đầy đủ</span>
            <span className="text-xs text-gray-500">
              Tất cả dữ liệu (tổng quan + giao dịch)
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        
        <div className="px-2 py-1.5 text-xs text-gray-500">
          Kỳ báo cáo: {
            period === '7days' ? '7 ngày qua' :
            period === '30days' ? '30 ngày qua' :
            period === '90days' ? '90 ngày qua' : '1 năm qua'
          }
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}