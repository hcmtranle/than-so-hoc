import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  CheckCircle2,
  Trash2,
  Clock,
  Key,
  Copy,
  Check,
  Mail,
  UserCheck,
  RefreshCw,
  AlertTriangle,
  UserX,
  Send,
} from 'lucide-react';
import { UserAccount } from '../server/authStore';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminToken: string;
  onActivateUser?: (user: UserAccount) => void;
  theme: 'dark' | 'light';
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  adminToken,
  onActivateUser,
  theme,
}) => {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Thêm nhanh tài khoản VIP
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickEmail, setQuickEmail] = useState('');
  const [quickDays, setQuickDays] = useState(365);
  const [isSubmittingQuick, setIsSubmittingQuick] = useState(false);

  // Bộ lọc
  const [filter, setFilter] = useState<'all' | 'pending' | 'active' | 'expired'>('all');

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (res.ok && data.users) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách người dùng:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Duyệt đăng ký
  const handleApprove = async (userId: string, days: number = 365) => {
    try {
      const res = await fetch('/api/admin/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ userId, days }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 4000);
        fetchUsers();
      } else {
        setActionFeedback(data.message || 'Lỗi khi duyệt người dùng.');
      }
    } catch (e: any) {
      setActionFeedback(e.message || 'Lỗi khi duyệt người dùng.');
    }
  };

  // Gia hạn tài khoản
  const handleRenew = async (userId: string, additionalDays: number = 365) => {
    try {
      const res = await fetch('/api/admin/renew', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ userId, additionalDays }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 4000);
        fetchUsers();
      } else {
        setActionFeedback(data.message || 'Lỗi khi gia hạn.');
      }
    } catch (e: any) {
      setActionFeedback(e.message || 'Lỗi khi gia hạn.');
    }
  };

  // Xóa tài khoản
  const handleDelete = async (userId: string, fullName: string) => {
    try {
      const res = await fetch('/api/admin/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 4000);
        fetchUsers();
      } else {
        setActionFeedback(data.message || 'Lỗi khi xóa người dùng.');
      }
    } catch (e: any) {
      setActionFeedback(e.message || 'Lỗi khi xóa người dùng.');
    }
  };

  // Tạo người dùng VIP trực tiếp
  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEmail || !quickName) return;

    setIsSubmittingQuick(true);
    try {
      const res = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          fullName: quickName,
          email: quickEmail,
          days: quickDays,
          note: 'Cấp mã trực tiếp từ Quản trị viên',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 5000);
        setQuickName('');
        setQuickEmail('');
        setIsQuickCreateOpen(false);
        fetchUsers();
      } else {
        setActionFeedback(data.message || 'Lỗi khi tạo mã sử dụng.');
      }
    } catch (e: any) {
      setActionFeedback(e.message || 'Lỗi kết nối máy chủ.');
    } finally {
      setIsSubmittingQuick(false);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Lọc danh sách
  const filteredUsers = users.filter((u) => {
    if (filter === 'pending') return u.status === 'pending';
    if (filter === 'active') return u.status === 'active';
    if (filter === 'expired') return u.status === 'expired';
    return true;
  });

  const pendingCount = users.filter((u) => u.status === 'pending').length;
  const activeCount = users.filter((u) => u.status === 'active').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={onClose} />
      <div
        className={`relative w-full max-w-4xl rounded-2xl border shadow-2xl p-5 sm:p-7 z-10 my-auto flex flex-col gap-4 animate-in zoom-in-95 duration-200 ${
          theme === 'dark'
            ? 'bg-[#181615] border-stone-800 text-stone-200'
            : 'bg-white border-stone-200 text-stone-800'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400 font-mono">
                BẢNG ĐIỀU KHIỂN QUẢN TRỊ VIÊN
              </div>
              <h2 className="text-xl font-bold font-serif text-amber-200">
                Phê duyệt & quản lý tài khoản đăng ký
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border text-stone-400 hover:text-stone-200 border-stone-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thông báo thao tác */}
        {actionFeedback && (
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionFeedback}</span>
          </div>
        )}

        {/* Thống kê nhanh & Thanh công cụ lọc */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                  : 'bg-stone-900 border-stone-800 text-stone-400'
              }`}
            >
              Tất cả ({users.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-1.5 ${
                filter === 'pending'
                  ? 'bg-amber-500 border-amber-400 text-stone-950 font-bold'
                  : 'bg-stone-900 border-stone-800 text-amber-400'
              }`}
            >
              <span>Chờ duyệt</span>
              {pendingCount > 0 && (
                <span className="px-1.5 py-0.2 bg-amber-400 text-stone-950 rounded-full font-bold text-[10px]">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                filter === 'active'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                  : 'bg-stone-900 border-stone-800 text-stone-400'
              }`}
            >
              Đang hoạt động ({activeCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsQuickCreateOpen(!isQuickCreateOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-semibold cursor-pointer"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{isQuickCreateOpen ? 'Đóng tạo mã' : '+ Cấp mã VIP trực tiếp'}</span>
            </button>

            <button
              onClick={fetchUsers}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-800 bg-stone-900 text-stone-300 hover:text-stone-100 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        {/* Khối tạo nhanh mã VIP từ Admin */}
        {isQuickCreateOpen && (
          <form
            onSubmit={handleQuickCreate}
            className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/20 space-y-3 text-xs animate-in fade-in"
          >
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-amber-400" />
              <span>Tạo nhanh mã kích hoạt VIP (Không cần chờ đăng ký)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-stone-300 mb-1">Họ và tên người nhận:</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Nguyễn Văn An"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 text-stone-100"
                />
              </div>
              <div>
                <label className="block text-stone-300 mb-1">Email người nhận:</label>
                <input
                  type="email"
                  required
                  placeholder="VD: user@gmail.com"
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 text-stone-100"
                />
              </div>
              <div>
                <label className="block text-stone-300 mb-1">Thời hạn sử dụng:</label>
                <select
                  value={quickDays}
                  onChange={(e) => setQuickDays(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 text-stone-100 cursor-pointer"
                >
                  <option value={30}>30 ngày</option>
                  <option value={90}>90 ngày</option>
                  <option value={365}>1 năm (365 ngày)</option>
                  <option value={730}>2 năm (730 ngày)</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsQuickCreateOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-stone-700 text-stone-300 hover:bg-stone-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmittingQuick}
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{isSubmittingQuick ? 'Đang tạo...' : 'Tạo & cấp mã ngay'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Danh sách người dùng */}
        <div className="border border-stone-800 rounded-xl overflow-hidden max-h-[380px] overflow-y-auto">
          {filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              Không có tài khoản nào trong danh mục này.
            </div>
          ) : (
            <div className="divide-y divide-stone-800/80 text-xs">
              {filteredUsers.map((u) => {
                const isPending = u.status === 'pending';
                const isActive = u.status === 'active';
                const isExpired = u.status === 'expired';

                // Chuẩn bị link mailto để Admin gửi mã trực tiếp nếu muốn
                const mailtoUrl = `mailto:${u.email}?subject=${encodeURIComponent(
                  'Kích hoạt tài khoản Than-so-hoc Full Tính Năng'
                )}&body=${encodeURIComponent(
                  `Chào bạn ${u.fullName},\n\nTài khoản của bạn đã được phê duyệt thành công!\nMã sử dụng (Activation Code) của bạn là: ${u.accessCode}\n\nHãy truy cập app và đăng nhập bằng Email: ${u.email} cùng Mã sử dụng trên để mở khóa 100% tính năng trọn vẹn.\n\nTrân trọng,\nAdmin Than-so-hoc (hcmtranle@gmail.com)`
                )}`;

                return (
                  <div
                    key={u.id}
                    className={`p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors ${
                      isPending ? 'bg-amber-500/[0.04]' : ''
                    }`}
                  >
                    {/* Thông tin chính */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <strong className="text-stone-100 text-sm">{u.fullName}</strong>
                        {isPending && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Chờ duyệt
                          </span>
                        )}
                        {isActive && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Đang hoạt động (VIP)
                          </span>
                        )}
                        {isExpired && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Đã hết hạn
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-stone-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>Email: <strong className="text-stone-200">{u.email}</strong></span>
                        <span>Ngày ĐK: {new Date(u.createdAt).toLocaleDateString('vi-VN')}</span>
                        {u.expiresAt && (
                          <span>Hạn dùng: <strong className="text-amber-400">{new Date(u.expiresAt).toLocaleDateString('vi-VN')}</strong></span>
                        )}
                      </div>

                      {u.accessCode && (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] text-stone-400">Mã sử dụng:</span>
                          <span className="font-mono font-bold text-amber-300 bg-stone-900 px-2 py-0.5 rounded border border-stone-800">
                            {u.accessCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyCode(u.accessCode!)}
                            className="p-1 hover:text-amber-300 text-stone-400 cursor-pointer"
                            title="Sao chép mã"
                          >
                            {copiedCode === u.accessCode ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      )}

                      {u.note && (
                        <div className="text-[11px] text-stone-500 italic max-w-lg">
                          Ghi chú: "{u.note}"
                        </div>
                      )}
                    </div>

                    {/* Các nút hành động quản lý */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {isPending && (
                        <button
                          type="button"
                          onClick={() => handleApprove(u.id, 365)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer shadow-sm"
                          title="Duyệt và cấp mã sử dụng 1 năm"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Duyệt đăng ký (1 năm)</span>
                        </button>
                      )}

                      {(isActive || isExpired) && (
                        <button
                          type="button"
                          onClick={() => handleRenew(u.id, 365)}
                          className="px-2.5 py-1.5 rounded-lg border border-amber-600/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-medium text-xs flex items-center gap-1 cursor-pointer"
                          title="Gia hạn thêm 1 năm"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Gia hạn 1 năm</span>
                        </button>
                      )}

                      {/* Kích hoạt nhanh vào trình duyệt hiện tại */}
                      {isActive && u.accessCode && onActivateUser && (
                        <button
                          type="button"
                          onClick={() => onActivateUser(u)}
                          className="px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                          title="Kích hoạt gói VIP vào trình duyệt hiện tại để trải nghiệm ngay"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Kích hoạt máy này</span>
                        </button>
                      )}

                      {/* Gửi Email thông báo */}
                      {u.accessCode && (
                        <a
                          href={mailtoUrl}
                          className="p-1.5 rounded-lg border border-sky-600/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 cursor-pointer"
                          title="Mở ứng dụng email gửi mã cho người dùng"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {/* Xóa người dùng khi vi phạm chính sách */}
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id, u.fullName)}
                        className="p-1.5 rounded-lg border border-rose-600/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                        title="Xóa người dùng (khi vi phạm chính sách)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
