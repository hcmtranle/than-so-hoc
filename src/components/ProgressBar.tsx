import React, { useEffect, useState } from 'react';
import { Compass, Sparkles, Loader2 } from 'lucide-react';

interface ProgressBarProps {
  isLoading: boolean;
  message?: string;
  theme?: 'dark' | 'light';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  isLoading,
  message = 'Đang phân tích & tổng hợp dữ liệu...',
  theme = 'dark',
}) => {
  const [percent, setPercent] = useState<number>(0);

  useEffect(() => {
    let interval: any = null;
    if (isLoading) {
      setPercent(15);
      interval = setInterval(() => {
        setPercent((prev) => {
          if (prev >= 90) return prev;
          // Tăng dần chậm dần khi gần đến 90%
          const step = Math.max(1, Math.floor((90 - prev) / 6));
          return prev + step;
        });
      }, 300);
    } else {
      if (percent > 0) {
        setPercent(100);
        const timer = setTimeout(() => {
          setPercent(0);
        }, 500);
        return () => clearTimeout(timer);
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading]);

  if (!isLoading && percent === 0) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none no-print">
      {/* Thanh tiến trình siêu mượt trên đỉnh */}
      <div className="w-full h-1.5 bg-stone-900/40 backdrop-blur-xs overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-purple-500 transition-all duration-300 ease-out shadow-[0_0_12px_rgba(245,158,11,0.8)]"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Chip thông báo nổi bật nhỏ gọn */}
      {isLoading && (
        <div className="flex justify-center pt-2 animate-fade-in">
          <div
            className={`px-4 py-1.5 rounded-full text-xs font-medium shadow-xl border flex items-center gap-2 pointer-events-auto backdrop-blur-md ${
              theme === 'dark'
                ? 'bg-stone-900/90 text-amber-200 border-amber-500/40 shadow-amber-950/50'
                : 'bg-white/95 text-amber-950 border-amber-300 shadow-stone-300'
            }`}
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
            <span>{message}</span>
            <span className="font-mono text-[10px] text-stone-400">({percent}%)</span>
          </div>
        </div>
      )}
    </div>
  );
};
