import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Key,
  Shield,
  Mail,
  User,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { UserProfileData } from './UserProfileMenu';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (email: string) => void;
  theme: 'dark' | 'light';
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  theme,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, note }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Không thể gửi đăng ký.');
      }

      setSuccessMsg(data.message);
      setTimeout(() => {
        onSuccess(email);
        onClose();
      }, 2500);
    } catch (err: any) {
      setError(err.message || 'Lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={onClose} />
      <div
        className={`relative w-full max-w-md rounded-2xl border shadow-2xl p-6 sm:p-7 z-10 animate-in zoom-in-95 duration-200 ${
          theme === 'dark'
            ? 'bg-[#181615] border-stone-800 text-stone-200'
            : 'bg-white border-stone-200 text-stone-800'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg border text-stone-400 hover:text-stone-200 border-stone-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
            Mở khóa toàn diện 100% tính năng
          </span>
        </div>

        <h3 className="font-serif font-bold text-xl text-amber-200 mb-1">
          Đăng ký sử dụng toàn bộ tính năng
        </h3>
        <p className={`text-xs mb-4 leading-relaxed ${theme === 'dark' ? 'text-stone-400' : 'text-stone-600'}`}>
          Người dùng thông thường chỉ xem được 3-5 chỉ số cơ bản. Để xem trọn bộ Tử vi 12 cung, 4 đỉnh cao kim tự tháp, phân tích 2 ngày sinh và luận giải chuyên sâu, vui lòng đăng ký để Admin cấp <strong>Mã sử dụng</strong> qua email.
        </p>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-950/40 border border-rose-800 text-xs text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg ? (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800 text-xs text-emerald-300 space-y-2 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <div className="font-bold text-sm">Gửi yêu cầu thành công!</div>
            <p className="text-[11px] leading-relaxed">{successMsg}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold mb-1 text-stone-300">
                Họ và tên của bạn:
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border focus:outline-none focus:border-amber-500 ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-800 text-stone-100'
                      : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                />
                <User className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-stone-300">
                Địa chỉ email nhận mã sử dụng:
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com (Mỗi email đăng ký 1 lần)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border focus:outline-none focus:border-amber-500 ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-800 text-stone-100'
                      : 'bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                />
                <Mail className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
              </div>
              <p className="text-[10px] text-stone-500 mt-1">
                Lưu ý: Mỗi địa chỉ email chỉ được gửi đăng ký 1 lần duy nhất.
              </p>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-stone-300">
                Mục đích sử dụng / Ghi chú gửi Admin:
              </label>
              <textarea
                rows={2}
                placeholder="Ví dụ: Mong muốn nghiên cứu thấu hiểu bản thân và định hướng sự nghiệp..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-amber-500 ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-800 text-stone-100'
                    : 'bg-stone-50 border-stone-300 text-stone-900'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold rounded-xl shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-stone-950" />
                  <span>Đang gửi thông tin đến Admin...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-stone-950" />
                  <span>Gửi Yêu Cầu Đăng Ký Đến Admin</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfileData) => void;
  theme: 'dark' | 'light';
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  theme,
}) => {
  const [email, setEmail] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, accessCode }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Mã sử dụng không chính xác.');
      }

      onLoginSuccess({
        fullName: data.user.fullName,
        email: data.user.email,
        role: 'vip',
        accessCode: data.user.accessCode,
        expiresAt: data.user.expiresAt,
        avatar: data.user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Lỗi đăng nhập.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={onClose} />
      <div
        className={`relative w-full max-w-md rounded-2xl border shadow-2xl p-6 sm:p-7 z-10 animate-in zoom-in-95 duration-200 ${
          theme === 'dark'
            ? 'bg-[#181615] border-stone-800 text-stone-200'
            : 'bg-white border-stone-200 text-stone-800'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg border text-stone-400 hover:text-stone-200 border-stone-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Key className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400 font-mono">
            Kích hoạt tài khoản
          </span>
        </div>

        <h3 className="font-serif font-bold text-xl text-amber-200 mb-1">
          Đăng nhập bằng mã sử dụng
        </h3>
        <p className={`text-xs mb-4 leading-relaxed ${theme === 'dark' ? 'text-stone-400' : 'text-stone-600'}`}>
          Nhập địa chỉ email và Mã sử dụng (được Admin phê duyệt và gửi qua email) để mở khóa trọn bộ tính năng. Không cần mật khẩu phức tạp.
        </p>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-950/40 border border-rose-800 text-xs text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1 text-stone-300">
              Email đăng ký của bạn:
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border focus:outline-none focus:border-amber-500 ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-800 text-stone-100'
                    : 'bg-stone-50 border-stone-300 text-stone-900'
                }`}
              />
              <Mail className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1 text-stone-300">
              Mã sử dụng (Activation Code):
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="Ví dụ: TSH-XXXX-YYYY"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border focus:outline-none focus:border-amber-500 font-mono font-bold tracking-wider ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-800 text-amber-300'
                    : 'bg-stone-50 border-stone-300 text-amber-900'
                }`}
              />
              <Key className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-400 text-white font-bold rounded-xl shadow-lg shadow-sky-900/20 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Đang xác thực mã...</span>
              </>
            ) : (
              <>
                <Key className="w-4 h-4 text-white" />
                <span>Đăng nhập & mở khóa toàn bộ tính năng</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdminLoginSuccess: (token: string) => void;
  theme: 'dark' | 'light';
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onAdminLoginSuccess,
  theme,
}) => {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Mật khẩu quản trị viên không chính xác.');
      }

      onAdminLoginSuccess(data.token);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Lỗi đăng nhập quản trị.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={onClose} />
      <div
        className={`relative w-full max-w-sm rounded-2xl border shadow-2xl p-6 z-10 animate-in zoom-in-95 duration-200 ${
          theme === 'dark'
            ? 'bg-[#181615] border-stone-800 text-stone-200'
            : 'bg-white border-stone-200 text-stone-800'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg border text-stone-400 hover:text-stone-200 border-stone-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Shield className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">
            Khu vực quản trị
          </span>
        </div>

        <h3 className="font-serif font-bold text-lg text-rose-300 mb-1">
          Đăng nhập quản trị viên (Admin)
        </h3>
        <p className={`text-xs mb-4 leading-relaxed ${theme === 'dark' ? 'text-stone-400' : 'text-stone-600'}`}>
          Dành riêng cho người xây dựng app để quản lý, phê duyệt đăng ký của người dùng, gia hạn hoặc xóa tài khoản vi phạm.
        </p>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-950/40 border border-rose-800 text-xs text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1 text-stone-300">
              Mật khẩu Admin:
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Nhập mật khẩu quản trị..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border focus:outline-none focus:border-rose-500 ${
                  theme === 'dark'
                    ? 'bg-stone-900 border-stone-800 text-stone-100'
                    : 'bg-stone-50 border-stone-300 text-stone-900'
                }`}
              />
              <Lock className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-rose-700 to-rose-600 hover:from-rose-600 hover:to-rose-500 text-white font-bold rounded-xl shadow-lg shadow-rose-900/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Đang xác thực...</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 text-white" />
                <span>Đăng Nhập Cổng Admin</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
