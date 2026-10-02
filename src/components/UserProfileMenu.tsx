import React, { useState } from 'react';
import {
  User,
  Shield,
  Crown,
  Key,
  LogOut,
  Settings,
  Edit3,
  CheckCircle2,
  Sparkles,
  Camera,
  ChevronDown,
  X,
  Mail,
  Calendar,
} from 'lucide-react';

export interface UserProfileData {
  fullName: string;
  aliasName?: string;
  avatar: string;
  email?: string;
  role: 'guest' | 'vip' | 'admin';
  accessCode?: string;
  expiresAt?: string;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
];

interface UserProfileMenuProps {
  user: UserProfileData;
  onUpdateProfile: (updated: Partial<UserProfileData>) => void;
  onOpenRegisterModal: () => void;
  onOpenLoginModal: () => void;
  onOpenAdminLoginModal: () => void;
  onOpenAdminDashboard: () => void;
  onLogout: () => void;
  theme: 'dark' | 'light';
}

export const UserProfileMenu: React.FC<UserProfileMenuProps> = ({
  user,
  onUpdateProfile,
  onOpenRegisterModal,
  onOpenLoginModal,
  onOpenAdminLoginModal,
  onOpenAdminDashboard,
  onLogout,
  theme,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Form edit state
  const [editName, setEditName] = useState(user.fullName);
  const [editAlias, setEditAlias] = useState(user.aliasName || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  const isVipOrAdmin = user.role === 'vip' || user.role === 'admin';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      fullName: editName.trim() || user.fullName,
      aliasName: editAlias.trim(),
      avatar: customAvatarUrl.trim() || selectedAvatar,
    });
    setIsEditModalOpen(false);
  };

  return (
    <div className="relative">
      {/* Nút bấm ở góc phải Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border transition-all cursor-pointer shadow-xs ${
          isVipOrAdmin
            ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20'
            : theme === 'dark'
            ? 'bg-stone-900 border-stone-800 text-stone-200 hover:bg-stone-800'
            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
        }`}
        title="Tài khoản & Điều chỉnh thông tin người dùng"
      >
        <div className="relative">
          <img
            src={user.avatar}
            alt={user.fullName}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-amber-500/40 shadow-xs"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          {user.role === 'admin' ? (
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-rose-600 text-white rounded-full flex items-center justify-center text-[8px] font-bold">
              ★
            </span>
          ) : user.role === 'vip' ? (
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-amber-500 text-stone-950 rounded-full flex items-center justify-center text-[8px] font-bold">
              ✓
            </span>
          ) : null}
        </div>

        <div className="hidden md:flex flex-col text-left">
          <span className="text-xs font-semibold max-w-[110px] truncate leading-tight">
            {user.fullName}
          </span>
          <span className="text-[10px] text-stone-400">
            {user.role === 'admin'
              ? 'Quản Trị Viên'
              : user.role === 'vip'
              ? 'Gói Full VIP'
              : 'Gói Cơ Bản'}
          </span>
        </div>

        <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
      </button>

      {/* Menu thả xuống */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute right-0 mt-2 w-72 rounded-2xl border shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150 ${
              theme === 'dark'
                ? 'bg-[#181615] border-stone-800 text-stone-200'
                : 'bg-white border-stone-200 text-stone-800'
            }`}
          >
            {/* Header thông tin người dùng */}
            <div className="flex items-center gap-3 border-b pb-3 border-stone-800/80">
              <img
                src={user.avatar}
                alt={user.fullName}
                className="w-11 h-11 rounded-full object-cover border-2 border-amber-500 shadow-md"
              />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate">{user.fullName}</div>
                <div className="text-[11px] text-stone-400 truncate">
                  {user.email || 'Chưa liên kết email'}
                </div>
                <div className="mt-1">
                  {user.role === 'admin' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      <Shield className="w-2.5 h-2.5" /> Quản Trị Viên (Admin)
                    </span>
                  ) : user.role === 'vip' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <Crown className="w-2.5 h-2.5" /> Thành Viên Đầy Đủ (VIP)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-stone-800 text-stone-400">
                      Thành Viên Thường (3-5 số)
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Chi tiết hạn sử dụng nếu có */}
            {user.role === 'vip' && user.expiresAt && (
              <div className="my-2.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center justify-between">
                <span>Hạn sử dụng gói Full:</span>
                <span className="font-bold">
                  {new Date(user.expiresAt).toLocaleDateString('vi-VN')}
                </span>
              </div>
            )}

            {/* Các tùy chọn menu */}
            <div className="py-2 space-y-1 text-xs">
              {/* Thay đổi thông tin cá nhân */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsEditModalOpen(true);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors text-left cursor-pointer ${
                  theme === 'dark' ? 'hover:bg-stone-800/80' : 'hover:bg-stone-100'
                }`}
              >
                <Edit3 className="w-4 h-4 text-amber-500" />
                <span>Thay đổi thông tin & Ảnh đại diện</span>
              </button>

              {/* Nếu là Khách: Nút Đăng ký và Đăng nhập mã sử dụng */}
              {user.role === 'guest' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onOpenRegisterModal();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors text-left cursor-pointer bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-semibold"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Đăng Ký Sử Dụng Full Tính Năng</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onOpenLoginModal();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors text-left cursor-pointer ${
                      theme === 'dark' ? 'hover:bg-stone-800/80' : 'hover:bg-stone-100'
                    }`}
                  >
                    <Key className="w-4 h-4 text-sky-400" />
                    <span>Nhập Mã Sử Dụng (Đăng Nhập)</span>
                  </button>
                </>
              )}

              {/* Nếu là Admin: Bảng Quản Trị */}
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdminDashboard();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors text-left cursor-pointer bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-bold"
                >
                  <Shield className="w-4 h-4 text-rose-400" />
                  <span>Bảng Điều Khiển Admin (Duyệt/Quản lý)</span>
                </button>
              )}

              {/* Lối vào đăng nhập Admin kín đáo */}
              {user.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdminLoginModal();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors text-left cursor-pointer text-stone-500 hover:text-stone-300 text-[11px] ${
                    theme === 'dark' ? 'hover:bg-stone-900' : 'hover:bg-stone-100'
                  }`}
                >
                  <Key className="w-3.5 h-3.5 text-stone-500" />
                  <span>Cổng Quản Trị Viên (Admin)</span>
                </button>
              )}

              {/* Đăng xuất */}
              {isVipOrAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onLogout();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors text-left cursor-pointer text-rose-400 ${
                    theme === 'dark' ? 'hover:bg-rose-950/30' : 'hover:bg-rose-50'
                  }`}
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  <span>Đăng Xuất Khỏi Tài Khoản</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Modal Thay Đổi Thông Tin Cá Nhân & Ảnh Đại Diện */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            onClick={() => setIsEditModalOpen(false)}
          />
          <div
            className={`relative w-full max-w-md rounded-2xl border shadow-2xl p-6 z-10 animate-in zoom-in-95 duration-200 ${
              theme === 'dark'
                ? 'bg-[#181615] border-stone-800 text-stone-200'
                : 'bg-white border-stone-200 text-stone-800'
            }`}
          >
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg border text-stone-400 hover:text-stone-200 border-stone-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <Camera className="w-5 h-5 text-amber-500" />
              <h3 className="font-serif font-bold text-lg text-amber-300">
                Điều Chỉnh Thông Tin & Ảnh Đại Diện
              </h3>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              {/* Chọn Avatar */}
              <div>
                <label className="block font-semibold mb-2 text-stone-300">
                  Chọn Ảnh Đại Diện:
                </label>
                <div className="grid grid-cols-6 gap-2 mb-2">
                  {PRESET_AVATARS.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedAvatar(url);
                        setCustomAvatarUrl('');
                      }}
                      className={`relative rounded-full overflow-hidden aspect-square border-2 transition-transform cursor-pointer ${
                        selectedAvatar === url && !customAvatarUrl
                          ? 'border-amber-500 scale-105 shadow-md shadow-amber-500/30'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt={`Avatar ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>

                {/* Hoặc nhập URL tùy chọn */}
                <input
                  type="url"
                  placeholder="Hoặc dán URL ảnh đại diện tùy ý..."
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border focus:outline-none focus:border-amber-500 ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-800 text-stone-200'
                      : 'bg-stone-50 border-stone-300 text-stone-800'
                  }`}
                />
              </div>

              {/* Họ và tên */}
              <div>
                <label className="block font-semibold mb-1 text-stone-300">
                  Họ và tên hiển thị:
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border focus:outline-none focus:border-amber-500 font-semibold ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-800 text-stone-200'
                      : 'bg-stone-50 border-stone-300 text-stone-800'
                  }`}
                />
              </div>

              {/* Tên thường gọi / Biệt danh */}
              <div>
                <label className="block font-semibold mb-1 text-stone-300">
                  Tên thường gọi / Biệt danh (nếu có):
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Hương Lan, Tuấn Anh..."
                  value={editAlias}
                  onChange={(e) => setEditAlias(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border focus:outline-none focus:border-amber-500 ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-800 text-stone-200'
                      : 'bg-stone-50 border-stone-300 text-stone-800'
                  }`}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-700 text-stone-400 hover:text-stone-200 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
