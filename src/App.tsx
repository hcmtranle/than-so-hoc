import React, { useState, useEffect } from 'react';
import { generateFullNumerology, FullNumerologyReport } from './utils/numerology';
import { calculateTuViChart, TuViChartReport } from './utils/tuvi';
import { TuViChart } from './components/TuViChart';
import { NumerologyChart } from './components/NumerologyChart';
import { PyramidPeakChart } from './components/PyramidPeakChart';
import { SummarySynthesis } from './components/SummarySynthesis';
import { ProgressBar } from './components/ProgressBar';
import { CompatibilityMatch } from './components/CompatibilityMatch';
import { NameEnhancer } from './components/NameEnhancer';
import { TermTooltip } from './components/TermTooltip';
import { ShareModal } from './components/ShareModal';
import { SelfAlignment } from './components/SelfAlignment';
import { analyzeDualBirth, DualBirthHarmonizationReport } from './utils/dualBirthHarmonization';
import { DualBirthAnalysis } from './components/DualBirthAnalysis';
import { UserProfileMenu, UserProfileData } from './components/UserProfileMenu';
import { RegisterModal, LoginModal, AdminLoginModal } from './components/AuthModals';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { FixedFooter } from './components/FixedFooter';
import { LockedFeatureGate } from './components/LockedFeatureGate';
import numerologyKnowledge from './data/numerologyKnowledge.json';
import {
  Sparkles,
  Compass,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  Send,
  Loader2,
  TrendingUp,
  RefreshCw,
  Layers,
  Sun,
  Moon,
  Users,
  Share2,
  Copy,
  Check,
  Scale,
  Lock,
  Crown,
  Key,
} from 'lucide-react';

export default function App() {
  // Trạng thái Giao diện Sáng / Tối
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('than_so_hoc_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('than_so_hoc_theme', nextTheme);
  };

  // Trạng thái Form nhập liệu: Thông tin mẫu chung
  const [fullName, setFullName] = useState('Nguyễn Văn An');
  const [aliasName, setAliasName] = useState('');
  const [birthDay, setBirthDay] = useState<number>(15);
  const [birthMonth, setBirthMonth] = useState<number>(8);
  const [birthYear, setBirthYear] = useState<number>(1990);
  const [birthHour, setBirthHour] = useState<number>(8);
  const [unknownHour, setUnknownHour] = useState<boolean>(false);
  const [gender, setGender] = useState<'Nam' | 'Nữ'>('Nam');
  const [birthPlace, setBirthPlace] = useState('Hà Nội');
  const [focusArea, setFocusArea] = useState('Toàn diện cuộc sống & Sự nghiệp');

  // Trạng thái 2 ngày sinh (Thực tế vs Giấy tờ)
  const [hasDocBirth, setHasDocBirth] = useState<boolean>(false);
  const [docBirthDay, setDocBirthDay] = useState<number>(20);
  const [docBirthMonth, setDocBirthMonth] = useState<number>(8);
  const [docBirthYear, setDocBirthYear] = useState<number>(1990);
  const [dualBirthReport, setDualBirthReport] = useState<DualBirthHarmonizationReport | null>(null);

  // Trạng thái tài khoản người dùng & Quyền Admin
  const [currentUser, setCurrentUser] = useState<UserProfileData>(() => {
    const saved = localStorage.getItem('tsh_user_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.fullName && !parsed.fullName.includes('Hương')) {
          return parsed;
        }
      } catch (e) {}
    }
    return {
      fullName: 'Nguyễn Văn An',
      aliasName: '',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      role: 'guest', // Khách mặc định chỉ xem 3-5 chỉ số cá nhân chính
    };
  });

  useEffect(() => {
    localStorage.setItem('tsh_user_profile', JSON.stringify(currentUser));
  }, [currentUser]);

  // Trạng thái các Modal xác thực
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string>(() => {
    return localStorage.getItem('tsh_admin_token') || '';
  });

  const isVip = currentUser.role === 'vip' || currentUser.role === 'admin';

  // Trạng thái kết quả tính toán (mặc định 'overview' hiển thị 5 chỉ số cá nhân chính)
  const [activeTab, setActiveTab] = useState<
    'summary' | 'alignment' | 'overview' | 'dual' | 'numerology' | 'peaks' | 'karma' | 'timeline' | 'tuvi' | 'ai' | 'sources' | 'compatibility' | 'enhancer'
  >('overview');

  const [report, setReport] = useState<{
    numerology: FullNumerologyReport;
    tuvi: TuViChartReport;
  } | null>(() => {
    // Khởi tạo mặc định với dữ liệu mẫu (15/08/1990, Nam)
    const numReport = generateFullNumerology('Nguyễn Văn An', 15, 8, 1990, '');
    const tvReport = calculateTuViChart('Nguyễn Văn An', 15, 8, 1990, 8, 'Nam');
    return { numerology: numReport, tuvi: tvReport };
  });

  // Trạng thái tiến trình tính toán & AI
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [aiInterpretation, setAiInterpretation] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Form validation errors
  const [formError, setFormError] = useState<string | null>(null);

  // Trạng thái modal chia sẻ
  const [isShareOpen, setIsShareOpen] = useState<boolean>(false);

  // Xử lý kiểm tra ngày tồn tại thật
  const validateInputs = (): boolean => {
    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Vui lòng nhập họ và tên khai sinh đầy đủ (ít nhất 2 ký tự).');
      return false;
    }

    if (birthYear < 1900 || birthYear > 2030) {
      setFormError('Năm sinh phải nằm trong khoảng từ 1900 đến 2030.');
      return false;
    }

    if (birthMonth < 1 || birthMonth > 12) {
      setFormError('Tháng sinh không hợp lệ.');
      return false;
    }

    const daysInMonth = new Date(birthYear, birthMonth, 0).getDate();
    if (birthDay < 1 || birthDay > daysInMonth) {
      setFormError(`Tháng ${birthMonth} năm ${birthYear} chỉ có tối đa ${daysInMonth} ngày.`);
      return false;
    }

    setFormError(null);
    return true;
  };

  const handleCalculate = (e?: React.FormEvent, targetTab: 'summary' | 'overview' | 'dual' = 'overview') => {
    if (e) e.preventDefault();
    if (!validateInputs()) return;

    setIsCalculating(true);
    setTimeout(() => {
      const numReport = generateFullNumerology(fullName, birthDay, birthMonth, birthYear, aliasName);
      const tvReport = calculateTuViChart(
        fullName,
        birthDay,
        birthMonth,
        birthYear,
        unknownHour ? undefined : birthHour,
        gender
      );

      // Tính toán dung hòa 2 ngày sinh (Thực tế vs Giấy tờ)
      const dual = analyzeDualBirth(
        fullName,
        { day: birthDay, month: birthMonth, year: birthYear, hour: unknownHour ? undefined : birthHour },
        hasDocBirth ? { day: docBirthDay, month: docBirthMonth, year: docBirthYear } : undefined,
        aliasName,
        gender
      );

      setReport({ numerology: numReport, tuvi: tvReport });
      setDualBirthReport(dual);
      setActiveTab(hasDocBirth && targetTab === 'overview' ? 'dual' : targetTab);
      setAiInterpretation(null);
      setAiError(null);
      setIsCalculating(false);
    }, 350);
  };

  // Nút hành động: "Tổng Hợp"
  const handleQuickSummary = () => {
    handleCalculate(undefined, 'summary');
    const resultsElement = document.getElementById('results-section');
    if (resultsElement) {
      resultsElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Gọi Gemini diễn giải qua server-side endpoint
  const handleRequestAi = async () => {
    if (!report) return;
    setIsAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numerologyData: report.numerology,
          tuviData: report.tuvi,
          focusArea,
          dualBirthData: dualBirthReport,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể kết nối với dịch vụ luận giải AI.');
      }
      setAiInterpretation(data.interpretation);
    } catch (err: any) {
      setAiError(err.message || 'Lỗi không xác định.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Trạng thái thông báo chia sẻ
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Tự động nạp thông tin nếu người dùng mở từ liên kết chia sẻ (URL search params)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlName = params.get('name');
      const urlD = params.get('d');
      const urlM = params.get('m');
      const urlY = params.get('y');
      const urlG = params.get('g');
      const urlAlias = params.get('alias');
      if (urlName && urlD && urlM && urlY) {
        const decodedName = decodeURIComponent(urlName);
        const day = Number(urlD);
        const month = Number(urlM);
        const year = Number(urlY);
        const genderVal = urlG === 'Nữ' ? 'Nữ' : 'Nam';
        const aliasVal = urlAlias ? decodeURIComponent(urlAlias) : '';

        setFullName(decodedName);
        setAliasName(aliasVal);
        setBirthDay(day);
        setBirthMonth(month);
        setBirthYear(year);
        setGender(genderVal);

        const numReport = generateFullNumerology(decodedName, day, month, year, aliasVal);
        const tvReport = calculateTuViChart(decodedName, day, month, year, 8, genderVal);
        setReport({ numerology: numReport, tuvi: tvReport });
      }
    } catch (e) {
      console.error('Lỗi khi đọc liên kết chia sẻ:', e);
    }
  }, []);

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setShareFeedback('Đã sao chép tóm tắt & liên kết báo cáo vào bộ nhớ tạm!');
      setTimeout(() => setShareFeedback(null), 3500);
    } catch (e) {
      setShareFeedback('Không thể tự động sao chép. Vui lòng thử lại.');
      setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  // Mở modal chia sẻ và tạo báo cáo PDF chuyên nghiệp
  const handleShare = () => {
    setIsShareOpen(true);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 antialiased font-sans ${
        theme === 'dark'
          ? 'bg-[#0e0d0c] text-stone-200 selection:bg-amber-500/30 selection:text-amber-200'
          : 'bg-[#faf8f5] text-stone-800 selection:bg-amber-200 selection:text-amber-900'
      }`}
    >
      {/* 1. THANH TIẾN TRÌNH TRÊN ĐỈNH MÀN HÌNH */}
      <ProgressBar
        isLoading={isAiLoading || isCalculating}
        message={
          isAiLoading
            ? 'Gemini AI đang diễn giải tích hợp chuyên sâu...'
            : 'Đang tổng hợp dữ liệu Thần số học & Bát tự Tử Vi...'
        }
        theme={theme}
      />

      {/* 2. HEADER ĐIỀU HƯỚNG */}
      <header
        className={`border-b sticky top-0 z-40 backdrop-blur-md no-print transition-colors duration-200 ${
          theme === 'dark'
            ? 'bg-[#141211]/90 border-stone-800/80'
            : 'bg-white/95 border-stone-200 shadow-xs'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-700 to-amber-500 flex items-center justify-center text-stone-950 font-bold shadow-md shadow-amber-900/30">
              <Compass className="w-5 h-5 text-stone-950" />
            </div>
            <div>
              <h1
                className={`font-serif font-bold text-lg tracking-wide flex items-center gap-2 ${
                  theme === 'dark' ? 'text-amber-200' : 'text-amber-950'
                }`}
              >
                Than-so-hoc
                <span
                  className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded border ${
                    theme === 'dark'
                      ? 'text-stone-400 bg-stone-800/80 border-stone-700'
                      : 'text-stone-600 bg-stone-100 border-stone-300'
                  }`}
                >
                  Pythagoras & Tử Vi Đẩu Số
                </span>
              </h1>
              <p
                className={`text-[11px] hidden sm:block ${
                  theme === 'dark' ? 'text-stone-400' : 'text-stone-500'
                }`}
              >
                Hệ thống tính toán chuẩn xác theo TS. David A. Phillips & TS. Hồ Ngọc Đức
              </p>
            </div>
          </div>

          {/* Các nút công cụ Header */}
          <div className="flex items-center gap-2">
            {/* Nút Tổng Hợp Nhanh */}
            <button
              onClick={handleQuickSummary}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-lg shadow-sm shadow-amber-500/20 transition-all cursor-pointer"
              title="Tổng hợp phân tích đa chiều Đông - Tây"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Tổng Hợp</span>
            </button>

            {/* Nút Điều Chỉnh Bản Thân Nhanh */}
            <button
              onClick={() => {
                setActiveTab('alignment');
                const el = document.getElementById('results-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              type="button"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'text-amber-300 bg-stone-900 border-amber-600/40 hover:border-amber-500 hover:bg-stone-800'
                  : 'text-amber-950 bg-amber-100 border-amber-300 hover:bg-amber-200'
              }`}
              title="Phân tích năng lượng tác động mỗi ngày & Định hướng cống hiến"
            >
              <Compass className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Điều Chỉnh Bản Thân</span>
            </button>

            {/* Nút Chuyển Giao Diện Sáng / Tối */}
            <button
              onClick={toggleTheme}
              type="button"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'text-stone-300 hover:text-amber-300 bg-stone-900 border-stone-700 hover:border-amber-600/50'
                  : 'text-stone-700 hover:text-amber-900 bg-stone-100 border-stone-300 hover:border-amber-400'
              }`}
              title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Sáng</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-stone-700" />
                  <span className="hidden md:inline">Tối</span>
                </>
              )}
            </button>

            {/* Nút Chia Sẻ Báo Cáo */}
            <button
              onClick={handleShare}
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 border-amber-500 shadow-sm"
              title="Tổng hợp tất cả bản báo cáo thành 1 file PDF hoàn chỉnh gồm đầy đủ nội dung để chia sẻ"
            >
              <Share2 className="w-3.5 h-3.5 text-stone-950" />
              <span className="hidden sm:inline">Tổng Hợp & Chia Sẻ PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>

            {/* Nút Đăng Ký Sử Dụng Full Tính Năng cho Khách Thường */}
            {!isVip && (
              <button
                onClick={() => setIsRegisterModalOpen(true)}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer bg-gradient-to-r from-amber-500/20 via-amber-500/30 to-amber-600/30 hover:from-amber-500/35 hover:to-amber-600/45 text-amber-300 border-amber-500/60 shadow-xs"
                title="Đăng ký tài khoản thành viên để mở khóa 100% tính năng đầy đủ"
              >
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Đăng ký toàn bộ tính năng</span>
                <span className="sm:hidden">Đăng ký</span>
              </button>
            )}

            {/* Menu Điều Chỉnh Của Người Dùng Ở Góc Phải */}
            <UserProfileMenu
              user={currentUser}
              onUpdateProfile={(updated) => {
                setCurrentUser((prev) => ({ ...prev, ...updated }));
                if (updated.fullName) setFullName(updated.fullName);
                if (updated.aliasName !== undefined) setAliasName(updated.aliasName);
              }}
              onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
              onOpenAdminLoginModal={() => setIsAdminLoginModalOpen(true)}
              onOpenAdminDashboard={() => setIsAdminDashboardOpen(true)}
              onLogout={() => {
                setCurrentUser({
                  fullName: 'Nguyễn Văn An',
                  aliasName: '',
                  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
                  role: 'guest',
                });
                setAdminToken('');
                localStorage.removeItem('tsh_admin_token');
                localStorage.removeItem('tsh_user_profile');
              }}
              theme={theme}
            />
          </div>
        </div>
      </header>

      {/* 3. NỘI DUNG CHÍNH (WEB VIEW - NO PRINT) */}
      <main className="max-w-6xl mx-auto px-4 py-8 pb-32 space-y-8 no-print">
        {/* Banner giới thiệu */}
        <section
          className={`p-6 rounded-2xl border shadow-2xl relative overflow-hidden transition-colors ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-stone-900 via-[#1c1917] to-stone-900 border-amber-900/30'
              : 'bg-gradient-to-r from-amber-50 via-white to-amber-50/70 border-amber-200'
          }`}
        >
          <div className="relative z-10 max-w-3xl space-y-2">
            <div className="text-xs uppercase tracking-widest text-amber-500 font-semibold font-mono">
              Khoa học khám phá bản thân · Thuật toán cố định 100%
            </div>
            <h2
              className={`text-xl sm:text-2xl font-bold font-serif leading-snug ${
                theme === 'dark' ? 'text-stone-100' : 'text-stone-900'
              }`}
            >
              Thấu hiểu bản thân qua Thần số học Pythagoras và Lá số Tử Vi Phương Đông
            </h2>
            <p
              className={`text-xs sm:text-sm leading-relaxed ${
                theme === 'dark' ? 'text-stone-400' : 'text-stone-600'
              }`}
            >
              Mọi phép tính (rút gọn số, số chủ đạo, 15 mũi tên, 4 đỉnh cao kim tự tháp, âm lịch, Can Chi, an sao) đều do code tính toán cố định. Trích xuất tri thức nguyên bản từ sách, minh bạch và bảo mật dữ liệu tuyệt đối.
            </p>
          </div>
        </section>

        {/* Form nhập liệu */}
        <section
          className={`p-5 sm:p-7 rounded-2xl border shadow-xl space-y-6 transition-colors ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <div className="border-b pb-3 flex items-center justify-between border-stone-700/50">
            <h3
              className={`text-base font-bold font-serif flex items-center gap-2 ${
                theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
              }`}
            >
              <User className="w-4 h-4 text-amber-500" />
              Thông tin tra cứu
            </h3>
            <span className="text-xs text-stone-400">
              * Dữ liệu chỉ xử lý tại chỗ, không lưu vào máy chủ
            </span>
          </div>

          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-600/50 text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={(e) => handleCalculate(e, 'overview')} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Họ tên khai sinh */}
            <div className="space-y-1.5">
              <label
                className={`text-xs font-semibold ${
                  theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                Họ và tên khai sinh <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: Nguyễn Văn An"
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 transition-colors ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-700 text-stone-100 placeholder:text-stone-600'
                    : 'bg-stone-50 border-stone-300 text-stone-900 placeholder:text-stone-400'
                }`}
                required
              />
              <span className="text-[10px] text-stone-500">Dùng tính số sứ mệnh, linh hồn, nhân cách</span>
            </div>

            {/* Tên thường gọi / Biệt danh */}
            <div className="space-y-1.5">
              <label
                className={`text-xs font-semibold ${
                  theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                Tên thường gọi / Biệt hiệu (Tùy chọn)
              </label>
              <input
                type="text"
                value={aliasName}
                onChange={(e) => setAliasName(e.target.value)}
                placeholder="VD: Quỳnh, Win, An..."
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 transition-colors ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-700 text-stone-100 placeholder:text-stone-600'
                    : 'bg-stone-50 border-stone-300 text-stone-900 placeholder:text-stone-400'
                }`}
              />
              <span className="text-[10px] text-stone-500">Giúp điền "con số ảo" phá các thế mũi tên trống</span>
            </div>

            {/* Giới tính */}
            <div className="space-y-1.5">
              <label
                className={`text-xs font-semibold ${
                  theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                Giới tính <span className="text-rose-400">*</span>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGender('Nam')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                    gender === 'Nam'
                      ? 'bg-amber-600/20 border-amber-500 text-amber-500 font-bold'
                      : theme === 'dark'
                      ? 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-200'
                      : 'bg-stone-100 border-stone-300 text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Nam
                </button>
                <button
                  type="button"
                  onClick={() => setGender('Nữ')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                    gender === 'Nữ'
                      ? 'bg-pink-600/20 border-pink-500 text-pink-500 font-bold'
                      : theme === 'dark'
                      ? 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-200'
                      : 'bg-stone-100 border-stone-300 text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Nữ
                </button>
              </div>
              <span className="text-[10px] text-stone-500">Xác định âm dương thuận nghịch trong Tử vi</span>
            </div>

            {/* Ngày tháng năm sinh (Dương lịch) */}
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
              <label
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                Ngày, tháng, năm sinh (Dương lịch) <span className="text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={birthDay}
                  onChange={(e) => setBirthDay(Number(e.target.value))}
                  className={`px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-700 text-stone-100'
                      : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      Ngày {d}
                    </option>
                  ))}
                </select>

                <select
                  value={birthMonth}
                  onChange={(e) => setBirthMonth(Number(e.target.value))}
                  className={`px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-700 text-stone-100'
                      : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  value={birthYear}
                  onChange={(e) => setBirthYear(Number(e.target.value))}
                  min={1900}
                  max={2030}
                  placeholder="Năm"
                  className={`px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-700 text-stone-100'
                      : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                />
              </div>
            </div>

            {/* Tùy chọn 2 Ngày Sinh (Thực tế vs Giấy tờ) */}
            <div className="sm:col-span-2 lg:col-span-4 p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/[0.03] space-y-3">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasDocBirth}
                    onChange={(e) => setHasDocBirth(e.target.checked)}
                    className="w-4 h-4 rounded border-amber-600/40 text-amber-500 focus:ring-0 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    Tôi có ngày sinh trên giấy tờ khác ngày sinh thực tế
                  </span>
                </label>
                <span className="text-[10px] text-stone-400 hidden sm:inline">
                  Dung hòa 70% Thực tế & 30% Giấy tờ qua AI
                </span>
              </div>

              {hasDocBirth && (
                <div className="pt-2 border-t border-amber-500/20 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in duration-200">
                  <div className="sm:col-span-3 text-[11px] text-stone-300">
                    <span className="font-semibold text-sky-400">Nhập ngày sinh trên giấy tờ (CMND/CCCD/Khai sinh):</span>
                    <span className="text-stone-400 ml-1">
                      (Ngày sinh nhập phía trên là Ngày sinh thực tế cất tiếng khóc chào đời)
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">Ngày (Giấy tờ):</label>
                    <select
                      value={docBirthDay}
                      onChange={(e) => setDocBirthDay(Number(e.target.value))}
                      className={`w-full px-3 py-1.5 text-xs border rounded-xl focus:outline-none focus:border-amber-500 ${
                        theme === 'dark'
                          ? 'bg-stone-900 border-stone-700 text-stone-100'
                          : 'bg-stone-50 border-stone-300 text-stone-900'
                      }`}
                    >
                      {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                        <option key={d} value={d}>
                          Ngày {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">Tháng (Giấy tờ):</label>
                    <select
                      value={docBirthMonth}
                      onChange={(e) => setDocBirthMonth(Number(e.target.value))}
                      className={`w-full px-3 py-1.5 text-xs border rounded-xl focus:outline-none focus:border-amber-500 ${
                        theme === 'dark'
                          ? 'bg-stone-900 border-stone-700 text-stone-100'
                          : 'bg-stone-50 border-stone-300 text-stone-900'
                      }`}
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                        <option key={m} value={m}>
                          Tháng {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">Năm (Giấy tờ):</label>
                    <input
                      type="number"
                      value={docBirthYear}
                      onChange={(e) => setDocBirthYear(Number(e.target.value))}
                      min={1900}
                      max={2030}
                      className={`w-full px-3 py-1.5 text-xs border rounded-xl focus:outline-none focus:border-amber-500 ${
                        theme === 'dark'
                          ? 'bg-stone-900 border-stone-700 text-stone-100'
                          : 'bg-stone-50 border-stone-300 text-stone-900'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Giờ sinh */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  className={`text-xs font-semibold flex items-center gap-1.5 ${
                    theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Giờ sinh
                </label>
                <label className="flex items-center gap-1 text-[11px] text-stone-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={unknownHour}
                    onChange={(e) => setUnknownHour(e.target.checked)}
                    className="rounded border-stone-700 text-amber-500 focus:ring-0"
                  />
                  Không rõ giờ sinh
                </label>
              </div>

              <select
                disabled={unknownHour}
                value={birthHour}
                onChange={(e) => setBirthHour(Number(e.target.value))}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-700 text-stone-100'
                    : 'bg-stone-50 border-stone-300 text-stone-900'
                } ${unknownHour ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <option value={0}>Giờ Tý (23:00 - 00:59)</option>
                <option value={2}>Giờ Sửu (01:00 - 02:59)</option>
                <option value={4}>Giờ Dần (03:00 - 04:59)</option>
                <option value={6}>Giờ Mão (05:00 - 06:59)</option>
                <option value={8}>Giờ Thìn (07:00 - 08:59)</option>
                <option value={10}>Giờ Tỵ (09:00 - 10:59)</option>
                <option value={12}>Giờ Ngọ (11:00 - 12:59)</option>
                <option value={14}>Giờ Mùi (13:00 - 14:59)</option>
                <option value={16}>Giờ Thân (15:00 - 16:59)</option>
                <option value={18}>Giờ Dậu (17:00 - 18:59)</option>
                <option value={20}>Giờ Tuất (19:00 - 20:59)</option>
                <option value={22}>Giờ Hợi (21:00 - 22:59)</option>
              </select>
              <span className="text-[10px] text-stone-500">Dùng an cung Mệnh, Thân và 14 chính tinh</span>
            </div>

            {/* Nơi sinh */}
            <div className="space-y-1.5">
              <label
                className={`text-xs font-semibold ${
                  theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                Nơi sinh (Tỉnh / Thành phố)
              </label>
              <input
                type="text"
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                placeholder="VD: Hà Nội, TP.HCM..."
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-700 text-stone-100 placeholder:text-stone-600'
                    : 'bg-stone-50 border-stone-300 text-stone-900 placeholder:text-stone-400'
                }`}
              />
            </div>

            {/* Trọng tâm quan tâm */}
            <div className="space-y-1.5 sm:col-span-2">
              <label
                className={`text-xs font-semibold ${
                  theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                Định hướng người dùng quan tâm (dành cho AI diễn giải)
              </label>
              <select
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-amber-500 ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-700 text-stone-100'
                    : 'bg-stone-50 border-stone-300 text-stone-900'
                }`}
              >
                <option value="Toàn diện cuộc sống & Sự nghiệp">Toàn diện cuộc sống & Sự nghiệp</option>
                <option value="Tài chính, Kinh doanh & Đầu tư">Tài chính, Kinh doanh & Đầu tư</option>
                <option value="Tình cảm, Hôn nhân & Gia đình">Tình cảm, Hôn nhân & Gia đình</option>
                <option value="Sức khỏe, Bình an nội tâm & Tu tập">Sức khỏe, Bình an nội tâm & Tu tập</option>
                <option value="Chuyển hóa Nợ nghiệp & Hóa giải thế trống">Chuyển hóa nợ nghiệp & hóa giải thế trống</option>
              </select>
            </div>

            {/* Hàng nút submit: "Tra cứu" & "Tổng hợp" */}
            <div className="sm:col-span-2 lg:col-span-3 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="submit"
                className="py-3 px-6 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold rounded-xl shadow-lg shadow-amber-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <Compass className="w-4 h-4 text-stone-950" />
                Tra cứu & luận giải bản mệnh
              </button>

              <button
                type="button"
                onClick={handleQuickSummary}
                className={`py-3 px-6 font-bold rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer text-sm ${
                  theme === 'dark'
                    ? 'bg-stone-800 hover:bg-stone-700 text-amber-300 border-amber-600/40 hover:border-amber-500'
                    : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
                }`}
              >
                <Layers className="w-4 h-4 text-amber-500" />
                Tổng hợp đa chiều (Đông - Tây)
              </button>
            </div>
          </form>
        </section>

        {/* 4. PHẦN KẾT QUẢ HIỂN THỊ */}
        {report && (
          <section id="results-section" className="space-y-6">
            {/* Thanh điều hướng Tab */}
            <div
              className={`flex items-center gap-1.5 p-1 rounded-xl border overflow-x-auto text-xs transition-colors ${
                theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200 shadow-xs'
              }`}
            >
              {/* Tab 1: Tổng Quan (5 Chỉ Số Chính - Miễn phí) */}
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-3.5 py-2 font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'overview'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Tổng quan (5 số chính)</span>
              </button>

              {/* Tab 2 Ngày Sinh (Dung Hòa AI) */}
              <button
                onClick={() => setActiveTab('dual')}
                className={`px-3.5 py-2 font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'dual'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : hasDocBirth
                    ? 'text-amber-400 hover:text-amber-300 font-semibold'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
                title="Dung hòa và phân tích 2 ngày sinh (Thực tế vs Giấy tờ) bằng AI"
              >
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>2 ngày sinh (dung hòa)</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Tổng Hợp */}
              <button
                onClick={() => setActiveTab('summary')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'summary'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Tổng hợp</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Điều Chỉnh Bản Thân */}
              <button
                onClick={() => setActiveTab('alignment')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'alignment'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Điều chỉnh bản thân</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Thần Số Học Chi Tiết */}
              <button
                onClick={() => setActiveTab('numerology')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'numerology'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Thần số học Pythagoras</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Đỉnh Cao Cuộc Đời */}
              <button
                onClick={() => setActiveTab('peaks')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'peaks'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Đỉnh cao cuộc đời</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Nợ Nghiệp */}
              <button
                onClick={() => setActiveTab('karma')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'karma'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Nợ nghiệp & cải thiện</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Chỉ Số Thời Gian */}
              <button
                onClick={() => setActiveTab('timeline')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'timeline'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Chỉ số thời gian</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Lá Số Tử Vi */}
              <button
                onClick={() => setActiveTab('tuvi')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'tuvi'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Lá số Tử vi</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Diễn Giải AI */}
              <button
                onClick={() => setActiveTab('ai')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'ai'
                    ? 'bg-purple-600/25 text-purple-400 border border-purple-500/50 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Diễn giải AI</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Hợp Tuổi */}
              <button
                onClick={() => setActiveTab('compatibility')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'compatibility'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Hợp tuổi / Cặp đôi</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Cải Thiện Tên */}
              <button
                onClick={() => setActiveTab('enhancer')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'enhancer'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Cải thiện tên gọi</span>
                {!isVip && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>

              {/* Tab Nguồn Tri Thức */}
              <button
                onClick={() => setActiveTab('sources')}
                className={`px-3.5 py-2 font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'sources'
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 shadow-sm'
                    : theme === 'dark'
                    ? 'text-stone-400 hover:text-stone-200'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Nguồn tri thức</span>
              </button>
            </div>

            {/* TAB 0: TỔNG HỢP ĐÔNG - TÂY */}
            {activeTab === 'summary' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Báo Cáo Tổng Hợp Đa Chiều Đông - Tây"
                  featureDescription="Bản tổng hợp tích hợp toàn diện 4 tầng tri thức: Bản Mệnh & Số Chủ Đạo, Kim Tự Tháp 4 Đỉnh Cao, Lá số Tử Vi 12 Cung và Chu kỳ thời gian. Dành riêng cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <SummarySynthesis
                  numerology={report.numerology}
                  tuvi={report.tuvi}
                  onOpenAiTab={() => setActiveTab('ai')}
                  onRequestAi={handleRequestAi}
                  onOpenAlignmentTab={() => setActiveTab('alignment')}
                  onShare={handleShare}
                  isAiLoading={isAiLoading}
                  theme={theme}
                />
              )
            )}

            {/* TAB ĐIỀU CHỈNH BẢN THÂN THEO NHỊP ĐIỆU VŨ TRỤ */}
            {activeTab === 'alignment' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Điều chỉnh bản thân theo nhịp điệu vũ trụ"
                  featureDescription="La bàn cá nhân: Năng lượng ngày cá nhân, Giờ hoàng đạo tương hợp, Màu sắc & Phương hướng phong thủy trợ mệnh. Dành riêng cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <SelfAlignment
                  numerology={report.numerology}
                  tuvi={report.tuvi}
                  theme={theme}
                  onShare={handleShare}
                />
              )
            )}

            {/* TAB DUNG HÒA 2 NGÀY SINH (THỰC TẾ VS GIẤY TỜ) */}
            {activeTab === 'dual' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Phân tích & dung hòa 2 ngày sinh (AI Lưỡng Nguyên Nhật)"
                  featureDescription="Thuật toán AI phân tầng Lưỡng Nguyên Nhật: 70% Ngày sinh thực tế (Bản nguyên linh hồn) & 30% Ngày sinh giấy tờ (Trường sóng xã hội/pháp lý), phân tích xung đột và giải pháp chuyển hóa dung hòa."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <DualBirthAnalysis
                  report={
                    dualBirthReport ||
                    analyzeDualBirth(
                      fullName,
                      { day: birthDay, month: birthMonth, year: birthYear, hour: unknownHour ? undefined : birthHour },
                      hasDocBirth ? { day: docBirthDay, month: docBirthMonth, year: docBirthYear } : undefined,
                      aliasName,
                      gender
                    )
                  }
                  theme={theme}
                  onShare={handleShare}
                />
              )
            )}

            {/* TAB HỢP TUỔI / CẶP ĐÔI */}
            {activeTab === 'compatibility' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Phân tích tương hợp tuổi & Cặp đôi"
                  featureDescription="Đánh giá mức độ hòa hợp giữa 2 người qua Thần số học và Can Chi ngũ hành Bản mệnh. Dành cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <CompatibilityMatch theme={theme} />
              )
            )}

            {/* TAB CẢI THIỆN TÊN GỌI */}
            {activeTab === 'enhancer' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Bộ công cụ cải thiện tên gọi & Bổ khuyết mũi tên"
                  featureDescription="Khám phá tên đệm, tên thường gọi hoặc biệt danh giúp bổ sung các con số ảo phá thế mũi tên trống. Dành cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <NameEnhancer theme={theme} />
              )
            )}

            {/* TAB 1: TỔNG QUAN */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Thẻ vinh danh số chủ đạo & Bản Mệnh */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Số chủ đạo */}
                  <div
                    className={`p-6 rounded-2xl border shadow-xl flex flex-col justify-between text-center relative overflow-hidden ${
                      theme === 'dark'
                        ? 'bg-gradient-to-br from-amber-950/30 to-[#181615] border-amber-700/40'
                        : 'bg-amber-50/70 border-amber-300'
                    }`}
                  >
                    <div className="text-xs uppercase tracking-widest text-amber-500 font-medium">
                      <TermTooltip termKey="so-chu-dao" theme={theme}>
                        Con số chủ đạo (Life Path)
                      </TermTooltip>
                    </div>
                    <div className="my-4">
                      <div
                        className={`text-6xl font-extrabold font-serif ${
                          theme === 'dark' ? 'text-amber-200' : 'text-amber-950'
                        }`}
                      >
                        {report.numerology.lifePath.formatted}
                      </div>
                      <div className="text-xs text-stone-400 mt-2">
                        {report.numerology.lifePath.masterNumber
                          ? 'Số bậc thầy (Master Number)'
                          : 'Con số trục chính dẫn lối cuộc đời'}
                      </div>
                    </div>
                    <div
                      className={`text-[11px] py-1.5 px-3 rounded-lg border ${
                        theme === 'dark'
                          ? 'text-amber-300/80 bg-amber-950/40 border-amber-800/40'
                          : 'text-amber-900 bg-amber-100 border-amber-300'
                      }`}
                    >
                      Rút gọn riêng Ngày ({report.numerology.input.day}) + Tháng ({report.numerology.input.month}) + Năm ({report.numerology.input.year})
                    </div>
                  </div>

                  {/* Bản Mệnh & Tứ Trụ Tử Vi */}
                  <div
                    className={`p-6 rounded-2xl border shadow-xl flex flex-col justify-between ${
                      theme === 'dark'
                        ? 'bg-gradient-to-br from-stone-900 to-[#181615] border-stone-800'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <div>
                      <div className="text-xs uppercase tracking-widest text-stone-400 font-medium">
                        <TermTooltip termKey="ban-menh" theme={theme}>Bản mệnh</TermTooltip> & <TermTooltip termKey="cuc" theme={theme}>Cục</TermTooltip> (Tử Vi)
                      </div>
                      <div className="my-3 space-y-1.5">
                        <div className="text-xl font-bold text-emerald-400 font-serif">
                          {report.tuvi.info.banMenh}
                        </div>
                        <div className="text-sm font-semibold text-amber-500">
                          {report.tuvi.info.cuc}
                        </div>
                        <div className="text-xs text-stone-400 pt-1">
                          {report.tuvi.info.amDuongNamNu} · Năm {report.tuvi.info.canChiYear}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-stone-700/50">
                      <div>
                        <span className="text-stone-400">Chủ mệnh:</span>{' '}
                        <span className="font-semibold text-stone-200">{report.tuvi.info.chuMenh}</span>
                      </div>
                      <div>
                        <span className="text-stone-400">Chủ thân:</span>{' '}
                        <span className="font-semibold text-stone-200">{report.tuvi.info.chuThan}</span>
                      </div>
                    </div>
                  </div>

                  {/* Năm Cá Nhân Hiện Tại */}
                  <div
                    className={`p-6 rounded-2xl border shadow-xl flex flex-col justify-between text-center ${
                      theme === 'dark'
                        ? 'bg-gradient-to-br from-stone-900 to-[#181615] border-stone-800'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <div className="text-xs uppercase tracking-widest text-stone-400 font-medium">
                      <TermTooltip termKey="nam-ca-nhan" theme={theme}>
                        Năm cá nhân hiện tại (PYN)
                      </TermTooltip>
                    </div>
                    <div className="my-4">
                      <div className="text-5xl font-extrabold text-amber-500 font-serif">
                        Số {report.numerology.timeNumbers.personalYearNumber}
                      </div>
                      <div className="text-xs text-stone-300 mt-2 font-medium">
                        {report.numerology.timeNumbers.yearDescription.split(':')[0]}
                      </div>
                    </div>
                    <div className="text-[11px] text-stone-400">
                      Tháng cá nhân: {report.numerology.timeNumbers.personalMonthNumber} · Ngày cá nhân: {report.numerology.timeNumbers.personalDayNumber}
                    </div>
                  </div>
                </div>

                {/* Tóm tắt ý nghĩa Số chủ đạo theo PDF */}
                {(() => {
                  const lpKey = report.numerology.lifePath.formatted;
                  const lpInfo = (numerologyKnowledge.lifePathNumbers as any)[lpKey];
                  if (!lpInfo) return null;
                  return (
                    <div
                      className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
                        theme === 'dark' ? 'bg-[#1c1917] border-stone-800' : 'bg-white border-stone-200'
                      }`}
                    >
                      <div className="flex items-center justify-between border-b pb-3 border-stone-700/50">
                        <h4
                          className={`font-serif font-bold text-base ${
                            theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
                          }`}
                        >
                          {lpInfo.name} - Đặc trưng cốt lõi (Sách trang {lpInfo.pages})
                        </h4>
                        <span className="text-xs text-stone-400 italic">Trích xuất nguyên bản</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div
                          className={`space-y-1.5 p-3 rounded-xl border ${
                            theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <span className="font-bold text-amber-500">Đặc điểm nổi bật:</span>
                          <p className="leading-relaxed text-stone-300">{lpInfo.traits}</p>
                        </div>
                        <div
                          className={`space-y-1.5 p-3 rounded-xl border ${
                            theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <span className="font-bold text-amber-500">Mục đích sống:</span>
                          <p className="leading-relaxed text-stone-300">{lpInfo.mission}</p>
                        </div>
                        <div
                          className={`space-y-1.5 p-3 rounded-xl border ${
                            theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <span className="font-bold text-amber-500">Khuynh hướng cần khắc phục:</span>
                          <p className="leading-relaxed text-stone-300">{lpInfo.remedies}</p>
                        </div>
                        <div
                          className={`space-y-1.5 p-3 rounded-xl border ${
                            theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <span className="font-bold text-amber-500">Nghề nghiệp phù hợp:</span>
                          <p className="leading-relaxed text-stone-300">{lpInfo.careers}</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Các chỉ số Thần số học cốt lõi */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    { label: 'Số ngày sinh', val: report.numerology.dayNumber.formatted },
                    { label: 'Số linh hồn', val: report.numerology.nameAnalysis.soulNumber.formatted },
                    { label: 'Số biểu đạt', val: report.numerology.nameAnalysis.personalityNumber.formatted },
                    { label: 'Số sứ mệnh', val: report.numerology.nameAnalysis.destinyNumber.formatted },
                    { label: 'Số thái độ', val: report.numerology.attitudeNumber.formatted },
                    { label: 'Số trưởng thành', val: report.numerology.maturityNumber.formatted },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`p-3 rounded-xl border text-center ${
                        theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200 shadow-xs'
                      }`}
                    >
                      <span className="text-[10px] text-stone-400 uppercase">{item.label}</span>
                      <div className="text-xl font-bold text-amber-500 font-mono mt-1">{item.val}</div>
                    </div>
                  ))}
                </div>

                {/* Thông báo mời đăng ký mở khóa full nếu là khách */}
                {!isVip && (
                  <div
                    className={`p-5 rounded-2xl border shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
                      theme === 'dark'
                        ? 'bg-gradient-to-r from-amber-950/40 via-stone-900 to-amber-950/40 border-amber-500/40 text-stone-200'
                        : 'bg-gradient-to-r from-amber-100/80 via-white to-amber-100/80 border-amber-300 text-stone-800'
                    }`}
                  >
                    <div className="space-y-1 text-center sm:text-left">
                      <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold text-amber-500 uppercase tracking-wide">
                        <Sparkles className="w-3.5 h-3.5" />
                        Chế độ khách: 5 chỉ số cá nhân cốt lõi
                      </div>
                      <p className={`text-xs max-w-xl ${theme === 'dark' ? 'text-stone-300' : 'text-stone-600'}`}>
                        Bạn đang xem 5 chỉ số cá nhân cốt lõi. Để mở khóa toàn diện Lá số Tử Vi 12 cung, 4 đỉnh cao Kim tự tháp, phân tích 2 ngày sinh dung hòa AI và luận giải chi tiết, quý bạn vui lòng đăng ký thành viên để Admin cấp mã sử dụng.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsRegisterModalOpen(true)}
                        className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-500 text-stone-950 font-bold rounded-xl text-xs hover:from-amber-500 hover:to-amber-400 shadow-md cursor-pointer whitespace-nowrap"
                      >
                        Đăng ký toàn bộ tính năng
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className={`px-3.5 py-2 border rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                          theme === 'dark'
                            ? 'border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-300'
                            : 'border-stone-300 bg-white hover:bg-stone-50 text-stone-700'
                        }`}
                      >
                        Đăng nhập mã
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: THẦN SỐ HỌC PYTHAGORAS CHI TIẾT */}
            {activeTab === 'numerology' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Thần số học Pythagoras chi tiết toàn diện"
                  featureDescription="Khám phá Biểu đồ Ngày sinh, Biểu đồ Tên, 8 Mũi tên cá tính, Chỉ số thiếu, Chỉ số lặp và Bài học linh hồn. Dành cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <NumerologyChart report={report.numerology} />
              )
            )}

            {/* TAB 3: ĐỈNH CAO CUỘC ĐỜI (KIM TỰ THÁP PYTHAGORAS) */}
            {activeTab === 'peaks' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Kim tự tháp 4 đỉnh cao cuộc đời"
                  featureDescription="4 mốc niên đại trưởng thành, con số thử thách và sứ mệnh từng đỉnh cao cuộc đời 27 năm. Dành cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <PyramidPeakChart report={report.numerology} />
              )
            )}

            {/* TAB 4: NỢ NGHIỆP & CẢI THIỆN */}
            {activeTab === 'karma' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Nợ nghiệp & con đường chuyển hóa (13/4, 14/5, 16/7, 19/1)"
                  featureDescription="Nhận diện các con số nợ nghiệp ẩn sâu qua các bước tính toán trung gian và cẩm nang hành động chuyển hóa nghiệp quả. Dành cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
              <div className="space-y-6">
                <div
                  className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
                    theme === 'dark' ? 'bg-[#1c1917] border-stone-800' : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex items-center justify-between border-b pb-3 border-stone-700/50">
                    <h4
                      className={`font-serif font-bold text-base flex items-center gap-2 ${
                        theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
                      }`}
                    >
                      <ShieldCheck className="w-5 h-5 text-amber-500" />
                      Nhận diện nợ nghiệp (Karmic Debt 13/4, 14/5, 16/7, 19/1)
                    </h4>
                    <span className="text-xs text-stone-400 font-mono">
                      Phát hiện qua các bước rút gọn trung gian
                    </span>
                  </div>

                  {report.numerology.allKarmicDebts.length === 0 ? (
                    <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-600/30 text-emerald-300 text-xs flex items-center gap-3">
                      <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <span className="font-bold">Không có Nợ nghiệp chính: </span>
                        Các con số ngày sinh, số chủ đạo, sứ mệnh và linh hồn của bạn không mang các con số nợ nghiệp 13, 14, 16, 19. Năng lượng tiến hóa tương đối nhẹ nhàng và thông suốt.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {report.numerology.allKarmicDebts.map((debtKey) => {
                        const debtInfo = (numerologyKnowledge.karmicDebts as any)[debtKey];
                        if (!debtInfo) return null;
                        return (
                          <div
                            key={debtKey}
                            className="p-4 rounded-xl bg-rose-950/20 border border-rose-600/40 space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-sm text-rose-300">{debtInfo.name}</span>
                              <span className="px-2 py-0.5 rounded bg-rose-900/60 text-rose-200 font-mono">
                                Nợ nghiệp {debtKey}
                              </span>
                            </div>
                            <p className="text-stone-300 leading-relaxed">{debtInfo.meaning}</p>
                            <div className="mt-2 pt-2 border-t border-rose-900/40 text-stone-200">
                              <span className="text-amber-300 font-semibold">Việc cần làm để chuyển hóa: </span>
                              {debtInfo.remedies}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Bài học nghiệp quả */}
                  <div className="mt-6 pt-4 border-t border-stone-700/50 space-y-3">
                    <h5
                      className={`font-serif font-bold text-sm ${
                        theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
                      }`}
                    >
                      Bài học nghiệp quả (Các con số vắng mặt từ 1 đến 9 trong họ tên)
                    </h5>
                    {report.numerology.nameAnalysis.karmicLessons.length === 0 ? (
                      <p className="text-xs text-stone-300">
                        Bạn có đầy đủ các chữ số từ 1 đến 9 trong họ tên khai sinh.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {report.numerology.nameAnalysis.karmicLessons.map((num) => (
                          <div
                            key={num}
                            className={`p-3 rounded-xl border space-y-1 ${
                              theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
                            }`}
                          >
                            <div className="font-bold text-amber-500">Bài học số {num}:</div>
                            <p className="text-stone-300 text-[11px] leading-relaxed">
                              {num === 1 && 'Học cách độc lập, tự chủ và tin tưởng vào khả năng của chính mình.'}
                              {num === 2 && 'Học cách lắng nghe, kiên nhẫn, hợp tác và thấu cảm với người khác.'}
                              {num === 3 && 'Học cách diễn đạt cảm xúc, trau dồi óc hài hước và kỹ năng giao tiếp.'}
                              {num === 4 && 'Rèn luyện tính kỷ luật, sự kiên nhẫn, ngăn nắp và thực tế trong công việc.'}
                              {num === 5 && 'Học cách thích nghi với sự thay đổi, tự do trong khuôn khổ chừng mực.'}
                              {num === 6 && 'Học cách chịu trách nhiệm với gia đình mà không can thiệp hay kiểm soát quá mức.'}
                              {num === 7 && 'Học cách chủ động mở lòng, tin tưởng và đúc kết triết lý sống từ trải nghiệm.'}
                              {num === 8 && 'Học cách quản lý tài chính, thời gian và sử dụng quyền lực một cách sáng suốt.'}
                              {num === 9 && 'Học lòng bao dung, vị tha và tinh thần phụng sự cộng đồng không vị kỷ.'}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              )
            )}

            {/* TAB 5: CHỈ SỐ THỜI GIAN */}
            {activeTab === 'timeline' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Chu kỳ thời gian & dự báo vận hạn"
                  featureDescription="Chu kỳ 9 năm biến đổi, Năm cá nhân, Tháng cá nhân, Ngày cá nhân và Tuần cá nhân theo múi giờ Việt Nam. Dành riêng cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <div
                  className={`p-6 rounded-2xl border shadow-xl space-y-6 ${
                    theme === 'dark' ? 'bg-[#1c1917] border-stone-800' : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 border-stone-700/50">
                    <div>
                      <h4
                        className={`font-serif font-bold text-base flex items-center gap-2 ${
                          theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
                        }`}
                      >
                        <TrendingUp className="w-5 h-5 text-amber-500" />
                        Chu kỳ 9 năm thay đổi & chỉ số thời gian
                      </h4>
                      <span className="text-xs text-stone-400">
                        Tính toán theo ngày giờ hiện tại tại Việt Nam (Asia/Ho_Chi_Minh)
                      </span>
                    </div>
                    <span className="text-xs text-stone-400 font-mono">
                      Năm thế giới (WYN): {report.numerology.timeNumbers.worldYearNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
                    {[
                      { label: 'Năm cá nhân (PYN)', val: report.numerology.timeNumbers.personalYearNumber },
                      { label: 'Tháng cá nhân', val: report.numerology.timeNumbers.personalMonthNumber },
                      { label: 'Ngày cá nhân', val: report.numerology.timeNumbers.personalDayNumber },
                      { label: 'Tuần cá nhân', val: report.numerology.timeNumbers.personalWeekNumber },
                    ].map((t) => (
                      <div
                        key={t.label}
                        className={`p-4 rounded-xl border ${
                          theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
                        }`}
                      >
                        <span className="text-xs text-stone-400">{t.label}</span>
                        <div className="text-3xl font-extrabold text-amber-500 font-mono mt-1">{t.val}</div>
                      </div>
                    ))}
                  </div>

                  <div
                    className={`p-4 rounded-xl border text-xs space-y-2 ${
                      theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="font-bold text-amber-500 text-sm">
                      Ý nghĩa năm cá nhân số {report.numerology.timeNumbers.personalYearNumber} (Sách trang 266-276):
                    </div>
                    <p className="leading-relaxed text-stone-300">
                      {report.numerology.timeNumbers.yearDescription}
                    </p>
                  </div>
                </div>
              )
            )}

            {/* TAB 6: LÁ SỐ TỬ VI */}
            {activeTab === 'tuvi' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Bản đồ lá số Tử vi Đẩu số 12 cung phương Đông"
                  featureDescription="Bản đồ 4x4 truyền thống: 14 Chính tinh, Phụ tinh cát hung, Vòng Thái Tuế, Vòng Tràng Sinh, Cung Mệnh/Thân và Đại Hạn 10 năm. Dành riêng cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <TuViChart chart={report.tuvi} onShare={handleShare} />
              )
            )}

            {/* TAB 7: DIỄN GIẢI GEMINI AI */}
            {activeTab === 'ai' && (
              !isVip ? (
                <LockedFeatureGate
                  featureTitle="Luận giải chuyên sâu tích hợp bằng Google Gemini AI"
                  featureDescription="Hệ thống AI xử lý 4 tầng nguyên lý kết nối nhịp nhàng Thần số học và Tử Vi, tổng hợp cẩm nang phát triển bản thân. Dành riêng cho thành viên đã đăng ký."
                  onOpenRegister={() => setIsRegisterModalOpen(true)}
                  onOpenLogin={() => setIsLoginModalOpen(true)}
                  theme={theme}
                />
              ) : (
                <div
                  className={`p-6 rounded-2xl border shadow-xl space-y-6 ${
                    theme === 'dark' ? 'bg-[#1c1917] border-stone-800' : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 border-stone-700/50">
                    <div>
                      <h4
                        className={`font-serif font-bold text-base flex items-center gap-2 ${
                          theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
                        }`}
                      >
                        <Sparkles className="w-5 h-5 text-purple-400" />
                        Luận giải chuyên sâu tích hợp (Google Gemini AI)
                      </h4>
                      <p className="text-xs text-stone-400">
                        Tầng 4 Kiểm soát đầu ra: Giọng ấm áp, tích cực, không định mệnh hóa, bám sát các số đã tính
                      </p>
                    </div>

                    <button
                      onClick={handleRequestAi}
                      disabled={isAiLoading}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-700 to-amber-600 hover:from-purple-600 hover:to-amber-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isAiLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Đang phân tích và kiểm soát 4 tầng...
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          {aiInterpretation ? 'Tạo lại luận giải mới' : 'Tạo luận giải chuyên sâu'}
                        </>
                      )}
                    </button>
                  </div>

                  {aiError && (
                    <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-600/40 text-rose-300 text-xs">
                      <span className="font-bold">Lỗi: </span>
                      {aiError}
                    </div>
                  )}

                  {aiInterpretation ? (
                    <div
                      className={`prose prose-invert max-w-none text-xs sm:text-sm leading-relaxed space-y-4 whitespace-pre-line p-5 rounded-xl border ${
                        theme === 'dark' ? 'bg-stone-900/60 border-stone-800 text-stone-200' : 'bg-stone-50 border-stone-200 text-stone-800'
                      }`}
                    >
                      {aiInterpretation}
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-purple-900/20 border border-purple-600/30 flex items-center justify-center mx-auto text-purple-400">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <h5
                        className={`font-serif font-bold ${
                          theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
                        }`}
                      >
                        Sẵn sàng luận giải toàn diện với AI
                      </h5>
                      <p className="text-xs text-stone-400 max-w-md mx-auto">
                        Nhấn nút bên trên để Gemini tổng hợp toàn bộ các con số Pythagoras và lá số Tử Vi thành bản báo cáo hành động thực tiễn cho bạn.
                      </p>
                    </div>
                  )}
                </div>
              )
            )}

            {/* TAB 8: KHO NGUỒN TRI THỨC */}
            {activeTab === 'sources' && (
              <div
                className={`p-6 rounded-2xl border shadow-xl space-y-6 ${
                  theme === 'dark' ? 'bg-[#1c1917] border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <div className="border-b pb-3 border-stone-700/50">
                  <h4
                    className={`font-serif font-bold text-base flex items-center gap-2 ${
                      theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
                    }`}
                  >
                    <BookOpen className="w-5 h-5 text-amber-500" />
                    Bảng tra cứu nguồn tri thức minh bạch
                  </h4>
                  <p className="text-xs text-stone-400">
                    Tầng 3 Kiểm soát tri thức: Mọi nội dung diễn giải đều có nhãn nguồn chính thống, không bịa ý nghĩa hay trích dẫn sai.
                  </p>
                </div>

                <div className="space-y-4 text-xs">
                  <div
                    className={`p-4 rounded-xl border space-y-2 ${
                      theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="font-bold text-amber-500 text-sm">
                      1. Nguồn gốc chính: Sách "Thay đổi cuộc sống với Nhân số học"
                    </div>
                    <p className="text-stone-300">
                      Tác giả: Lê Đỗ Quỳnh Hương phát triển từ tác phẩm gốc "The Complete Book of Numerology" của TS. David A. Phillips (1992).
                      Nhà xuất bản Tổng Hợp TP. Hồ Chí Minh & First News (2020).
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-stone-400 pt-2 border-t border-stone-700/50 text-[11px]">
                      <div>· Phần 5 (Trang 22-62): Con số chủ đạo từ 2 đến 11, 22/4</div>
                      <div>· Phần 6 (Trang 63-72): Biểu đồ ngày sinh 3x3</div>
                      <div>· Phần 7 (Trang 125-224): 15 mũi tên chỉ đặc điểm & Điền số ảo</div>
                      <div>· Phần 8 (Trang 225-253): Con số ngày sinh & tương quan</div>
                      <div>· Phần 9 (Trang 254-278): Chu kỳ 9 năm & năm cá nhân</div>
                      <div>· Phần 11 (Trang 284-309): 4 đỉnh cao Kim tự tháp</div>
                      <div>· Phần 12 (Trang 310-358): Sức mạnh của tên riêng & biểu đồ tên</div>
                    </div>
                  </div>

                  <div
                    className={`p-4 rounded-xl border space-y-2 ${
                      theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="font-bold text-amber-500 text-sm">
                      2. Thuật toán lịch Âm Việt Nam (Múi giờ UTC+7)
                    </div>
                    <p className="text-stone-300">
                      Tác giả: TS. Hồ Ngọc Đức (Viện Công nghệ Thông tin Leipzig, Đức).
                      Thuật toán thiên văn tính toán vị trí Mặt Trăng và Mặt Trời, điểm Sóc và Tiết khí chính xác cho Việt Nam.
                      Đường dẫn tham khảo:{' '}
                      <a
                        href="http://www.informatik.uni-leipzig.de/~duc/amlich/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-500 underline hover:text-amber-400"
                      >
                        http://www.informatik.uni-leipzig.de/~duc/amlich/
                      </a>
                    </p>
                  </div>

                  <div
                    className={`p-4 rounded-xl border space-y-2 ${
                      theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="font-bold text-amber-500 text-sm">
                      3. Học thuyết Tử vi Đẩu số phương Đông
                    </div>
                    <p className="text-stone-300">
                      Căn cứ vào tác phẩm kinh điển "Tử Vi Đẩu Số Toàn Thư" (Trần Đoàn) và các nguyên tắc ngũ hành nạp âm Lục Thập Hoa Giáp, an 14 chính tinh theo ngày âm lịch và ngũ hành Cục.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer
        className={`border-t py-8 text-center text-xs space-y-2 no-print transition-colors ${
          theme === 'dark'
            ? 'border-stone-900 bg-[#0a0908] text-stone-500'
            : 'border-stone-200 bg-white text-stone-500'
        }`}
      >
        <p className="max-w-xl mx-auto px-4">
          Ứng dụng Than-so-hoc · Tôn trọng tri thức nguyên bản · Thuật toán cố định chuẩn mực
        </p>
        <p className="text-[11px] text-stone-400">
          Tuyên bố miễn trừ: Mọi thông tin cung cấp chỉ nhằm mục đích tham khảo, chiêm nghiệm và hoàn thiện bản thân, không thay thế các tư vấn y khoa, pháp luật hay tài chính chuyên nghiệp.
        </p>
      </footer>

      {/* Thông báo nổi khi chia sẻ / sao chép */}
      {shareFeedback && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-2xl bg-amber-500 text-stone-950 font-semibold text-xs flex items-center gap-2 border border-amber-400 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <Check className="w-4 h-4 text-stone-950" />
          <span>{shareFeedback}</span>
        </div>
      )}

      {/* Modal Chia Sẻ & Xuất PDF Chuyên Nghiệp */}
      {report && (
        <ShareModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          fullName={fullName}
          birthDay={birthDay}
          birthMonth={birthMonth}
          birthYear={birthYear}
          gender={gender}
          aliasName={aliasName}
          report={report}
          aiInterpretation={aiInterpretation}
          theme={theme}
        />
      )}

      {/* CÁC MODAL XÁC THỰC & QUẢN TRỊ VIÊN */}
      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSuccess={(registeredEmail) => {
          setShareFeedback(`Đã gửi đăng ký thành công cho ${registeredEmail}! Quản trị viên sẽ phê duyệt và cấp mã.`);
          setTimeout(() => setShareFeedback(null), 5000);
        }}
        theme={theme}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(userData) => {
          setCurrentUser(userData);
          if (userData.fullName) setFullName(userData.fullName);
          setShareFeedback(`Xin chào ${userData.fullName}! Đã mở khóa 100% tính năng đầy đủ.`);
          setTimeout(() => setShareFeedback(null), 4000);
        }}
        theme={theme}
      />

      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => setIsAdminLoginModalOpen(false)}
        onAdminLoginSuccess={(token) => {
          setAdminToken(token);
          localStorage.setItem('tsh_admin_token', token);
          setCurrentUser({
            fullName: 'Quản trị viên (Admin)',
            aliasName: '',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
            role: 'admin',
            email: 'hcmtranle@gmail.com',
          });
          setIsAdminDashboardOpen(true);
          setShareFeedback('Đăng nhập cổng quản trị viên thành công!');
          setTimeout(() => setShareFeedback(null), 3000);
        }}
        theme={theme}
      />

      <AdminDashboardModal
        isOpen={isAdminDashboardOpen}
        onClose={() => setIsAdminDashboardOpen(false)}
        adminToken={adminToken}
        onActivateUser={(vipUser) => {
          setCurrentUser({
            fullName: vipUser.fullName,
            email: vipUser.email,
            role: 'vip',
            accessCode: vipUser.accessCode,
            expiresAt: vipUser.expiresAt,
            avatar: vipUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
          });
          if (vipUser.fullName) setFullName(vipUser.fullName);
          setIsAdminDashboardOpen(false);
          setShareFeedback(`Đã kích hoạt gói VIP cho ${vipUser.fullName}!`);
          setTimeout(() => setShareFeedback(null), 4000);
        }}
        theme={theme}
      />
    </div>
  );
}
