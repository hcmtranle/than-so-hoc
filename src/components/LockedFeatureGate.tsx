import React from 'react';
import { Lock, Sparkles, Key, CheckCircle2, Shield, ArrowRight } from 'lucide-react';

interface LockedFeatureGateProps {
  featureTitle: string;
  featureDescription?: string;
  onOpenRegister: () => void;
  onOpenLogin: () => void;
  theme: 'dark' | 'light';
}

export const LockedFeatureGate: React.FC<LockedFeatureGateProps> = ({
  featureTitle,
  featureDescription,
  onOpenRegister,
  onOpenLogin,
  theme,
}) => {
  return (
    <div
      className={`rounded-2xl border p-6 sm:p-8 text-center max-w-2xl mx-auto shadow-2xl relative overflow-hidden transition-all duration-300 ${
        theme === 'dark'
          ? 'bg-gradient-to-b from-[#1c1917] via-[#161413] to-[#12100f] border-amber-500/40 text-stone-200'
          : 'bg-gradient-to-b from-amber-50/90 via-white to-amber-50/50 border-amber-300 text-stone-800'
      }`}
    >
      {/* Hiệu ứng nền ánh kim */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Biểu tượng Khóa & Vương Miện */}
      <div className="relative z-10 flex items-center justify-center gap-2 mb-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
          <Lock className="w-7 h-7" />
        </div>
      </div>

      <div className="relative z-10 space-y-2 mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold font-mono tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">
          <Sparkles className="w-3.5 h-3.5" /> Chế độ thành viên đã đăng ký
        </div>
        <h3 className="font-serif font-bold text-xl sm:text-2xl text-amber-400">
          {featureTitle}
        </h3>
        <p className={`text-xs sm:text-sm max-w-lg mx-auto leading-relaxed ${theme === 'dark' ? 'text-stone-300' : 'text-stone-600'}`}>
          {featureDescription ||
            'Người dùng thông thường chỉ xem được 5 chỉ số cá nhân chính. Để mở khóa toàn bộ chuyên sâu, bạn cần đăng ký để Quản trị viên cấp Mã sử dụng kích hoạt.'}
        </p>
      </div>

      {/* Lợi ích khi đăng ký */}
      <div
        className={`relative z-10 text-left p-4 rounded-xl border mb-6 text-xs space-y-2 max-w-md mx-auto ${
          theme === 'dark' ? 'bg-stone-900/80 border-stone-800 text-stone-300' : 'bg-white/80 border-amber-200 text-stone-700'
        }`}
      >
        <div className="font-bold text-amber-500 text-[11px] uppercase tracking-wide flex items-center gap-1.5 mb-2">
          <Shield className="w-3.5 h-3.5" /> Quyền lợi khi kích hoạt tài khoản:
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Mở khóa 100% Thần số học Pythagoras & 4 đỉnh cao kim tự tháp</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Lá số Tử vi đẩu số 12 cung phương Đông chi tiết các sao</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Thuật toán AI dung hòa 2 ngày sinh (thực tế & giấy tờ)</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Tổng hợp đa chiều Đông - Tây & diễn giải AI chuyên sâu</span>
        </div>
      </div>

      {/* Nút hành động */}
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onOpenRegister}
          className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold rounded-xl shadow-lg shadow-amber-900/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-stone-950" />
          <span>Đăng ký thành viên ngay (miễn phí)</span>
          <ArrowRight className="w-4 h-4 text-stone-950" />
        </button>

        <button
          type="button"
          onClick={onOpenLogin}
          className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            theme === 'dark'
              ? 'border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white'
              : 'border-stone-300 bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900'
          }`}
        >
          <Key className="w-4 h-4 text-amber-500" />
          <span>Đã có mã sử dụng? Đăng nhập</span>
        </button>
      </div>
    </div>
  );
};
