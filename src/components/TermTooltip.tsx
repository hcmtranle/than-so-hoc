import React, { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';

export interface TermDefinition {
  title: string;
  definition: string;
  significance: string;
  category: 'numerology' | 'tuvi' | 'general';
}

export const GLOSSARY: Record<string, TermDefinition> = {
  'so-chu-dao': {
    title: 'Số chủ đạo (Life Path Number)',
    definition: 'Con số quan trọng nhất trong Thần số học Pythagoras, được tính từ tổng rút gọn của ngày, tháng, năm sinh.',
    significance: 'Phản ánh quỹ đạo cuộc đời, tính cách cốt lõi, sứ mệnh học tập lớn nhất và các bài học mà linh hồn cần trải qua trong kiếp sống này.',
    category: 'numerology',
  },
  'so-su-menh': {
    title: 'Số sứ mệnh (Destiny / Expression Number)',
    definition: 'Tính từ tất cả các chữ cái trong họ và tên khai sinh quy đổi ra số theo bảng số Pythagoras.',
    significance: 'Thể hiện mục tiêu tối thượng mà bạn được sinh ra để trở thành, công cụ và năng lực sẵn có để hoàn thành con đường cuộc đời.',
    category: 'numerology',
  },
  'so-linh-hon': {
    title: 'Số linh hồn (Soul Urge / Heart Desire)',
    definition: 'Tính từ tổng các nguyên âm (A, E, I, O, U, và đôi khi Y) trong họ tên khai sinh.',
    significance: 'Phản ánh khát vọng sâu kín nhất của nội tâm, điều gì thực sự mang lại niềm vui, cảm giác trọn vẹn và sự bình an cho tâm hồn bạn.',
    category: 'numerology',
  },
  'so-nhan-cach': {
    title: 'Số nhân cách (Personality Number)',
    definition: 'Tính từ tổng các phụ âm trong họ tên khai sinh.',
    significance: 'Bức chân dung bề ngoài mà bạn thể hiện ra thế giới, ấn tượng đầu tiên mà người khác cảm nhận về bạn.',
    category: 'numerology',
  },
  'no-nghiep': {
    title: 'Nợ nghiệp (Karmic Debt Number)',
    definition: 'Xuất hiện khi các phép cộng trung gian tạo thành các số 13/4, 14/5, 16/7 hoặc 19/1.',
    significance: 'Chỉ ra bài học chưa hoàn tất từ quá khứ (lười biếng, lạm dụng tự do, cái tôi làm tổn thương người khác, hoặc lạm quyền) cần kiên trì tu dưỡng và chuyển hóa.',
    category: 'numerology',
  },
  'karmic-lessons': {
    title: 'Bài học nghiệp quả (Karmic Lessons / Số thiếu)',
    definition: 'Những con số từ 1 đến 9 hoàn toàn vắng mặt trong họ tên khai sinh của đương số.',
    significance: 'Vùng năng lượng khiếm khuyết mà người này cần chủ động bổ sung thông qua học tập, trải nghiệm, hoặc sử dụng biệt hiệu/tên thường gọi.',
    category: 'numerology',
  },
  'mui-ten': {
    title: 'Mũi tên đặc điểm (Arrows of Individuality)',
    definition: 'Tổ hợp gồm 3 con số thẳng hàng trên biểu đồ ngày sinh (theo hàng ngang, dọc hoặc chéo).',
    significance: 'Có mặt tạo nên ưu thế vượt trội (Quyết tâm 1-5-9, Trí tuệ 3-6-9, Tâm linh 3-5-7...); trống tạo nên bài học cần khắc phục (Trì hoãn, Nhạy cảm, Uất giận...).',
    category: 'numerology',
  },
  'dinh-cao': {
    title: '4 đỉnh cao kim tự tháp (Pyramid Peaks)',
    definition: 'Bốn chu kỳ phát triển 9 năm đỉnh cao đời người, bắt đầu từ độ tuổi [36 - Số chủ đạo].',
    significance: 'Đại diện cho giai đoạn gặt hái thành tựu, mở mang nhận thức và những cơ hội rực rỡ nhất trong đời.',
    category: 'numerology',
  },
  'nam-ca-nhan': {
    title: 'Năm cá nhân (Personal Year Number - PYN)',
    definition: 'Nhịp điệu biến chuyển hằng năm = [Năm thế giới] + [Tháng sinh] + [Ngày sinh].',
    significance: 'Giúp bạn biết lúc nào nên bứt phá (năm 1, 8), lúc nào nên tích lũy học hỏi (năm 3), nghỉ ngơi củng cố (năm 4, 7 trũng), hay hoàn tất chu kỳ cũ (năm 9).',
    category: 'numerology',
  },
  'ban-menh': {
    title: 'Bản mệnh (Ngũ hành nạp âm)',
    definition: 'Ngũ hành nạp âm của năm sinh theo hệ Lục Thập Hoa Giáp (Ví dụ: Đại Lâm Mộc, Lộ Bàng Thổ...).',
    significance: 'Cốt tủy nguyên khí ban sơ của con người, dùng để so sánh sinh khắc với Cung Mệnh, Cung Cục và các cung vận hạn trong Tử Vi.',
    category: 'tuvi',
  },
  'cuc': {
    title: 'Cục (Ngũ hành cục số)',
    definition: 'Quy ước xác định từ Can của năm sinh và vị trí cung an Mệnh (Thủy Nhị Cục, Mộc Tam Cục, Kim Tứ Cục, Thổ Ngũ Cục, Hỏa Lục Cục).',
    significance: 'Tượng trưng cho môi trường xã hội, thời thế bao bọc bên ngoài đương số, và xác định điểm bắt đầu khởi Đại Hạn (tuổi vào vận).',
    category: 'tuvi',
  },
  'cung-menh': {
    title: 'Cung Mệnh (Tử vi Đẩu số)',
    definition: 'Cung vị quan trọng bậc nhất trên lá số Tử Vi, đại diện cho bản thể từ lúc sinh ra đến trước 30 tuổi.',
    significance: 'Quy định tướng mạo, tính khí bẩm sinh, tư chất thông minh, tài năng và nền tảng phúc phận cuộc đời.',
    category: 'tuvi',
  },
  'cung-than': {
    title: 'Cung Thân (hậu vận & hành động)',
    definition: 'Cung an định dựa trên giờ sinh, đại diện cho nửa đời sau (từ sau 30-36 tuổi trở đi).',
    significance: 'Thể hiện mục tiêu theo đuổi, sự chuyển biến tư tưởng khi trưởng thành và kết quả thực tế mà bản thân gầy dựng được.',
    category: 'tuvi',
  },
  'chinh-tinh': {
    title: '14 chính tinh (Thập tứ chính diệu)',
    definition: '14 ngôi sao chủ chốt phân bố theo hai chòm Tử Vi và Thiên Phủ (Tử Vi, Liêm Trinh, Thiên Đồng, Vũ Khúc, Thái Dương, Thiên Cơ, Thiên Phủ, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Thiên Lương, Thất Sát, Phá Quân).',
    significance: 'Định hình đường lối vận hành chính của mỗi cung vị, chi phối toàn diện tài năng, sự nghiệp và vận mệnh.',
    category: 'tuvi',
  },
  'vo-chinh-dieu': {
    title: 'Cung Vô chính diệu (không có chính tinh tọa thủ)',
    definition: 'Hiện tượng cung vị không có bất kỳ sao nào trong 14 chính tinh đóng giữ.',
    significance: 'Tính chất uyển chuyển, dễ thích nghi, chịu ảnh hưởng mạnh từ chính tinh của cung đối diện chiếu về và các phụ tinh hội tụ.',
    category: 'tuvi',
  },
  'am-duong': {
    title: 'Âm dương thuận/nghịch lý',
    definition: 'Sự tương quan giữa giới tính Âm/Dương của năm sinh và chiều dịch chuyển cung an Mệnh.',
    significance: 'Thuận lý biểu thị cuộc đời xuôi chèo mát mái, gặp nhiều thuận duyên; Nghịch lý đòi hỏi nhiều nỗ lực vượt khó để rèn luyện bản lĩnh kiên cường.',
    category: 'tuvi',
  },
};

interface TermTooltipProps {
  termKey: string;
  children: React.ReactNode;
  theme?: 'dark' | 'light';
  className?: string;
}

export const TermTooltip: React.FC<TermTooltipProps> = ({
  termKey,
  children,
  theme = 'dark',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const term = GLOSSARY[termKey];
  const containerRef = useRef<HTMLSpanElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!term) return <span className={className}>{children}</span>;

  return (
    <span
      ref={containerRef}
      className={`relative inline-flex items-center cursor-help group ${className}`}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onClick={() => setIsOpen(!isOpen)}
    >
      <span className="border-b border-dotted border-amber-500/60 group-hover:border-amber-400 transition-colors">
        {children}
      </span>
      <Info className="w-3 h-3 ml-1 text-amber-500/70 inline-block shrink-0" />

      {/* Popup Tooltip */}
      {isOpen && (
        <span
          className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 sm:w-80 p-3.5 rounded-xl border shadow-2xl z-50 text-left text-xs pointer-events-none animate-in fade-in zoom-in-95 duration-150 ${
            theme === 'dark'
              ? 'bg-[#1e1b18] border-amber-600/40 text-stone-200 shadow-black/80'
              : 'bg-white border-amber-300 text-stone-800 shadow-amber-900/10'
          }`}
        >
          <div className="font-serif font-bold text-amber-500 text-sm border-b border-amber-500/20 pb-1.5 mb-1.5 flex items-center justify-between">
            <span>{term.title}</span>
            <span className="text-[10px] font-sans px-2 py-0.5 rounded-full uppercase bg-amber-500/10 text-amber-400 font-normal">
              {term.category === 'numerology' ? 'Thần Số Học' : term.category === 'tuvi' ? 'Tử Vi' : 'Khái niệm'}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed mb-1.5">
            <span className="font-semibold text-stone-400">Định nghĩa: </span>
            {term.definition}
          </p>
          <p className="text-[11px] leading-relaxed text-amber-300/90 bg-amber-500/5 p-1.5 rounded-lg border border-amber-500/10">
            <span className="font-semibold text-amber-400">Ý nghĩa: </span>
            {term.significance}
          </p>
          {/* Arrow pointer */}
          <span
            className={`absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent ${
              theme === 'dark' ? 'border-t-[#1e1b18]' : 'border-t-white'
            }`}
          />
        </span>
      )}
    </span>
  );
};
