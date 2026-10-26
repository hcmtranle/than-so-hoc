import React from 'react';
import { Mail, ShieldAlert } from 'lucide-react';

interface FixedFooterProps {
  theme: 'dark' | 'light';
}

export const FixedFooter: React.FC<FixedFooterProps> = ({ theme }) => {
  return (
    <footer
      className={`fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md py-2.5 px-4 transition-colors duration-200 shadow-lg text-[10px] sm:text-[11px] leading-tight select-none no-print ${
        theme === 'dark'
          ? 'bg-[#141211]/95 border-amber-900/40 text-stone-400'
          : 'bg-white/95 border-amber-200 text-stone-600'
      }`}
    >
      <div className="max-w-6xl mx-auto text-center text-[9.5px] sm:text-[10px] text-stone-500 mb-1 truncate">
        © Hệ thống làm việc cá nhân {new Date().getFullYear()}. Thiết kế: Thầy Lê Thành Tạo và Cô Trần Thị Thu Hương — Hỗ trợ code: Claude.
      </div>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-1.5 sm:gap-2 text-center md:text-left">
        {/* Phần 1: Tên ứng dụng & Tri thức */}
        <div className="flex items-center gap-1 font-medium whitespace-nowrap">
          <span className="font-serif font-bold text-amber-500">Ứng dụng Than-so-hoc</span>
          <span className="text-stone-500">·</span>
          <span>Tôn trọng tri thức nguyên bản</span>
          <span className="text-stone-500">·</span>
          <span>Thuật toán cố định chuẩn mực.</span>
        </div>

        <span className="text-stone-600 hidden md:inline font-mono">//</span>

        {/* Phần 2: Hộp thư liên hệ */}
        <div className="flex items-center gap-1 text-stone-400 whitespace-nowrap">
          <span>Mọi chi tiết góp ý, vui lòng liên hệ qua hộp thư</span>
          <a
            href="mailto:hcmtranle@gmail.com"
            className="font-semibold text-amber-400 hover:text-amber-300 underline decoration-amber-500/40"
          >
            "hcmtranle@gmail.com"
          </a>
        </div>

        <span className="text-stone-600 hidden md:inline font-mono">//</span>

        {/* Phần 3: Tuyên bố miễn trừ */}
        <div className="text-[9.5px] sm:text-[10px] text-stone-400">
          <span className="font-semibold text-amber-500/90">Tuyên bố miễn trừ:</span> Mọi thông tin cung cấp chỉ nhằm mục đích tham khảo, chiêm nghiệm và hoàn thiện bản thân, không thay thế các tư vấn y khoa, pháp luật hay tài chính chuyên nghiệp.
        </div>
      </div>
    </footer>
  );
};
