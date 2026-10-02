import React, { useState } from 'react';
import { 
  X, 
  Share2, 
  Download, 
  Copy, 
  Check, 
  Facebook, 
  Send, 
  MessageCircle, 
  Instagram, 
  FileText, 
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { FullNumerologyReport } from '../utils/numerology';
import { TuViChartReport } from '../utils/tuvi';
import { PrintableReport } from './PrintableReport';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  fullName: string;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  gender: string;
  aliasName: string;
  report: {
    numerology: FullNumerologyReport;
    tuvi: TuViChartReport;
  };
  aiInterpretation: string | null;
  theme: 'dark' | 'light';
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  fullName,
  birthDay,
  birthMonth,
  birthYear,
  gender,
  aliasName,
  report,
  aiInterpretation,
  theme,
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);

  if (!isOpen) return null;

  // 1. Tạo liên kết chia sẻ chuyên sâu (Search Params)
  const shareUrl = `${window.location.origin}${window.location.pathname}?name=${encodeURIComponent(
    fullName
  )}&d=${birthDay}&m=${birthMonth}&y=${birthYear}&g=${encodeURIComponent(gender)}${
    aliasName ? `&alias=${encodeURIComponent(aliasName)}` : ''
  }`;

  // 2. Tạo nội dung tóm tắt để chia sẻ (Chỉ chứa kết quả hệ thống luận giải, không chứa link)
  const menhCung = report.tuvi.cungs.find((c) => c.isMenh);
  const chinhTinhStr =
    menhCung && menhCung.chinhTinh.length > 0
      ? menhCung.chinhTinh.map((s) => s.name).join(', ')
      : 'Vô chính diệu';

  const shareText = `🔮 HỒ SƠ TỔNG HỢP NHÂN SỐ HỌC & TỬ VI CHUYÊN SÂU: ${fullName}
📅 Ngày sinh: ${birthDay}/${birthMonth}/${birthYear} (${report.tuvi.info.canChiYear})
✨ Bản Mệnh: ${report.tuvi.info.banMenh} - Cục: ${report.tuvi.info.cuc}
🏛️ Cung Mệnh: Cung ${menhCung?.cungChi || 'Mệnh'} (${chinhTinhStr})
⭐ Số Chủ Đạo (Life Path): ${report.numerology.lifePath.formatted}
🎯 Số Sứ Mệnh: ${report.numerology.nameAnalysis.destinyNumber.formatted}
💫 Số Linh Hồn: ${report.numerology.nameAnalysis.soulNumber.formatted}
🌿 Năm Cá Nhân hiện tại: Số ${report.numerology.timeNumbers.personalYearNumber}`;

  // 3. Sao chép vào bộ nhớ tạm
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCopyText = async () => {
    const fullText = shareText;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch (e) {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    }
  };

  // 4. Xuất file PDF đẹp mắt thông qua html2pdf.js từ CDN
  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    setPdfSuccess(false);

    const triggerPdfGeneration = () => {
      const sourceElement = document.getElementById('pdf-report-root-area');
      if (!sourceElement) {
        setIsGeneratingPdf(false);
        return;
      }

      const formattedName = fullName.replace(/\s+/g, '_');
      const opt = {
        margin: [10, 10, 10, 10],
        filename: `Bao_Cao_Tu_Vi_Than_So_Hoc_${formattedName}.pdf`,
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: { 
          scale: 1.5, // 1.5 is perfect for high sharpness while saving 50% CPU/Memory load on mobile devices
          useCORS: true,
          logging: false,
          scrollY: 0,
          scrollX: 0
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'avoid-all'] }
      };

      // Captured directly from the offscreen rendered element to prevent sizing issues and freezes
      (window as any).html2pdf().set(opt).from(sourceElement).save()
        .then(() => {
          setIsGeneratingPdf(false);
          setPdfSuccess(true);
          setTimeout(() => setPdfSuccess(false), 3000);
        })
        .catch((err: any) => {
          console.error('PDF Generation Error:', err);
          setIsGeneratingPdf(false);
        });
    };

    // Kiểm tra xem html2pdf đã được nạp chưa
    if ((window as any).html2pdf) {
      triggerPdfGeneration();
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = () => {
        triggerPdfGeneration();
      };
      script.onerror = () => {
        console.error('Could not load html2pdf library');
        setIsGeneratingPdf(false);
      };
      document.body.appendChild(script);
    }
  };

  // 5. Đường dẫn chia sẻ trực tiếp ứng dụng (Chỉ chia sẻ kết quả luận giải, không chứa link)
  const waShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
  const tgShareUrl = `https://t.me/share/url?url=&text=${encodeURIComponent(shareText)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity duration-300" 
      />

      {/* Modal Container */}
      <div 
        className={`relative w-full max-w-2xl rounded-2xl border shadow-2xl p-6 sm:p-8 flex flex-col md:flex-row gap-6 animate-in zoom-in-95 duration-200 transition-colors overflow-hidden ${
          theme === 'dark' 
            ? 'bg-[#141211] border-stone-800 text-stone-200' 
            : 'bg-white border-stone-200 text-stone-800'
        }`}
      >
        {/* Header Close button */}
        <button 
          onClick={onClose}
          type="button"
          className={`absolute top-4 right-4 p-1.5 rounded-lg border transition-colors cursor-pointer ${
            theme === 'dark' 
              ? 'text-stone-400 hover:text-stone-200 bg-stone-900 border-stone-800' 
              : 'text-stone-500 hover:text-stone-900 bg-stone-100 border-stone-200'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Cột Trái: Tạo & Tải báo cáo PDF */}
        <div className="flex-1 flex flex-col justify-between p-4 rounded-xl border border-dashed border-amber-500/20 bg-amber-500/[0.02]">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <FileText className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 font-serif">
                Xuất Báo Cáo PDF Đẹp Mắt
              </h3>
              <p className={`text-[11px] leading-relaxed mt-1 ${theme === 'dark' ? 'text-stone-400' : 'text-stone-500'}`}>
                Hệ thống tự động biên soạn toàn bộ tri thức Pythagoras & Tử Vi của bạn vào tệp tin PDF tinh tế, chuẩn in ấn với thiết kế cao cấp, trang trọng.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold rounded-lg shadow-lg shadow-amber-900/10 flex items-center justify-center gap-2 cursor-pointer text-xs"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-stone-950" />
                  Đang thiết lập PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-stone-950" />
                  Tải Xuống Báo Cáo PDF
                </>
              )}
            </button>

            {pdfSuccess && (
              <div className="text-[11px] text-emerald-400 font-semibold text-center flex items-center justify-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Tải báo cáo PDF thành công!
              </div>
            )}
          </div>
        </div>

        {/* Cột Phải: Chia sẻ nhanh đến ứng dụng khác */}
        <div className="flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Share2 className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400 font-serif">
                Chia Sẻ Nhanh Bản Mệnh
              </h3>
              <p className={`text-[11px] leading-relaxed mt-1 ${theme === 'dark' ? 'text-stone-400' : 'text-stone-500'}`}>
                Sao chép nhanh kết quả hoặc chia sẻ trực tiếp kết quả luận giải Đông - Tây của hệ thống mà không có liên kết đính kèm.
              </p>
            </div>
          </div>

          {/* Các nút mạng xã hội (Chỉ chia sẻ kết quả, không kèm link) */}
          <div className="grid grid-cols-3 gap-2">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={async (e) => {
                try {
                  await navigator.clipboard.writeText(shareText);
                  setCopiedText(true);
                  setTimeout(() => setCopiedText(false), 2500);
                } catch (err) {
                  console.error(err);
                }
              }}
              className="py-2.5 px-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-600/30 hover:border-blue-500 rounded-lg text-xs font-semibold flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer"
            >
              <Facebook className="w-5 h-5 text-blue-500" />
              <span className="truncate">FB (Sao chép)</span>
            </a>
            <a
              href={waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 hover:border-emerald-500 rounded-lg text-xs font-semibold flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 text-emerald-500" />
              <span>WhatsApp</span>
            </a>
            <a
              href={tgShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-sky-600/10 hover:bg-sky-600/20 text-sky-400 border border-sky-600/30 hover:border-sky-500 rounded-lg text-xs font-semibold flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer"
            >
              <Send className="w-5 h-5 text-sky-500" />
              <span>Telegram</span>
            </a>
          </div>

          {/* Thiết bị chia sẻ trực tiếp (Zalo, Messenger...) nếu có hỗ trợ Web Share API */}
          {typeof navigator !== 'undefined' && navigator.share && (
            <button
              onClick={async () => {
                try {
                  await navigator.share({
                    title: `Kết quả luận giải - ${fullName}`,
                    text: shareText
                  });
                } catch (e) {
                  console.log('User cancelled share or share failed', e);
                }
              }}
              className="w-full py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer bg-purple-600/10 hover:bg-purple-600/20 border-purple-600/30 text-purple-400"
            >
              <Share2 className="w-3.5 h-3.5 text-purple-400" />
              <span>Chia sẻ thiết bị (Zalo, Messenger...)</span>
            </button>
          )}

          {/* Instagram Note & Copy links */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <button
                onClick={handleCopyLink}
                className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  copiedLink 
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                    : theme === 'dark'
                    ? 'bg-stone-900 border-stone-800 text-stone-300 hover:text-amber-300'
                    : 'bg-stone-100 border-stone-200 text-stone-700 hover:text-amber-900'
                }`}
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? 'Đã Sao Chép!' : 'Sao Chép Link'}
              </button>

              <button
                onClick={handleCopyText}
                className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  copiedText 
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                    : theme === 'dark'
                    ? 'bg-stone-900 border-stone-800 text-stone-300 hover:text-amber-300'
                    : 'bg-stone-100 border-stone-200 text-stone-700 hover:text-amber-900'
                }`}
              >
                {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedText ? 'Đã Sao Chép!' : 'Sao Chép Kết Quả'}
              </button>
            </div>

            <div className="p-2.5 rounded-lg bg-stone-900/30 border border-stone-800/80 text-[10px] text-stone-500 flex gap-2">
              <Instagram className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
              <p className="leading-normal">
                <span className="font-semibold text-stone-400">Gợi ý cho Instagram:</span> Hãy sao chép kết quả luận giải ở trên để đính kèm vào tin nhắn riêng hoặc đăng lên bài viết của bạn.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Offscreen template for PDF generation, fully layouted by browser so html2canvas computes correct dimensions instantly */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '800px', overflow: 'hidden' }}>
        <div id="pdf-report-root-area" style={{ backgroundColor: '#ffffff', color: '#1c1917' }}>
          <PrintableReport 
            numerology={report.numerology} 
            tuvi={report.tuvi} 
            aiInterpretation={aiInterpretation} 
            isForPdf={true}
          />
        </div>
      </div>
    </div>
  );
};
