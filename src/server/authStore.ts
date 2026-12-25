import fs from 'fs';
import path from 'path';
import { randomInt, randomUUID } from 'node:crypto';

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  status: 'pending' | 'active' | 'expired' | 'rejected';
  accessCode?: string;
  role: 'user' | 'vip' | 'admin';
  createdAt: string;
  approvedAt?: string;
  expiresAt?: string;
  note?: string;
  avatar?: string;
}

const dataFile = () => process.env.AUTH_DATA_FILE || path.join(process.cwd(), 'data', 'users.json');

// Khởi tạo file data nếu chưa có
function ensureDataFile() {
  const dir = path.dirname(dataFile());
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dataFile())) {
    // Tài khoản mẫu thử nghiệm nếu cần
    fs.writeFileSync(dataFile(), JSON.stringify([], null, 2), 'utf-8');
  }
}

export function getAllUsers(): UserAccount[] {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(dataFile(), 'utf-8');
    const users: UserAccount[] = JSON.parse(raw);
    
    // Kiểm tra hết hạn tự động
    const now = new Date();
    return users.map((u) => {
      if (u.status === 'active' && u.expiresAt) {
        if (new Date(u.expiresAt) < now) {
          return { ...u, status: 'expired' };
        }
      }
      return u;
    });
  } catch (e) {
    console.error('Lỗi khi đọc file users.json:', e);
    return [];
  }
}

export function saveAllUsers(users: UserAccount[]) {
  ensureDataFile();
  const temp = dataFile() + '.' + randomUUID();
  fs.writeFileSync(temp, JSON.stringify(users, null, 2), {encoding: 'utf-8', mode: 0o600});
  fs.renameSync(temp, dataFile());
}

// Sinh mã sử dụng ngẫu nhiên định dạng TSH-XXXX-YYYY
export function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i++) {
    part1 += chars.charAt(randomInt(chars.length));
    part2 += chars.charAt(randomInt(chars.length));
  }
  return `TSH-${part1}-${part2}`;
}

/**
 * Đăng ký tài khoản mới:
 * Mỗi email chỉ được đăng ký 1 lần
 */
export function registerUser(email: string, fullName: string, note?: string): { success: boolean; message: string; user?: UserAccount } {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanName = typeof fullName === 'string' ? fullName.trim() : '';

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, message: 'Địa chỉ email không hợp lệ.' };
  }
  if (!cleanName || cleanName.length < 2) {
    return { success: false, message: 'Vui lòng nhập họ và tên đầy đủ.' };
  }

  const users = getAllUsers();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (existing) {
    if (existing.status === 'pending') {
      return {
        success: false,
        message: 'Email này đã đăng ký trước đó và đang chờ Quản trị viên duyệt. Vui lòng kiểm tra email sau.',
      };
    }
    if (existing.status === 'active') {
      return {
        success: false,
        message: 'Email này đã được cấp quyền sử dụng. Hãy dùng mã đã nhận hoặc liên hệ quản trị viên.',
      };
    }
    return {
      success: false,
      message: 'Mỗi email chỉ được đăng ký 1 lần. Tài khoản của bạn hiện đang cần gia hạn hoặc liên hệ Admin.',
    };
  }

  const newUser: UserAccount = {
    id: `usr_${randomUUID()}`,
    email: cleanEmail,
    fullName: cleanName,
    status: 'pending',
    role: 'user',
    createdAt: new Date().toISOString(),
    note: note?.trim() || '',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  };

  users.unshift(newUser);
  saveAllUsers(users);

  return {
    success: true,
    message: 'Đăng ký thành công! Yêu cầu của bạn đã được gửi tới Admin. Khi được duyệt, Mã sử dụng sẽ được gửi qua email cho bạn.',
    user: newUser,
  };
}

/**
 * Đăng nhập bằng Email + Mã sử dụng
 */
export function loginWithAccessCode(email: string, accessCode: string): { success: boolean; message: string; user?: UserAccount } {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanCode = typeof accessCode === 'string' ? accessCode.trim().toUpperCase() : '';

  const users = getAllUsers();
  const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (!user) {
    return { success: false, message: 'Không tìm thấy tài khoản với email này. Vui lòng nhấn Đăng Ký trước.' };
  }

  if (user.status === 'pending') {
    return { success: false, message: 'Tài khoản của bạn đang chờ Admin phê duyệt. Vui lòng kiên nhẫn đợi thông báo qua email.' };
  }

  if (user.status === 'rejected') {
    return { success: false, message: 'Tài khoản này đã bị từ chối kích hoạt. Vui lòng liên hệ Admin hcmtranle@gmail.com.' };
  }

  if (user.status === 'expired') {
    return { success: false, message: 'Thời hạn sử dụng gói Full của bạn đã hết. Vui lòng liên hệ Admin để được gia hạn.' };
  }

  if (user.accessCode && user.accessCode.toUpperCase() === cleanCode) {
    return {
      success: true,
      message: 'Đăng nhập thành công! Đã kích hoạt 100% tính năng đầy đủ.',
      user,
    };
  }

  return { success: false, message: 'Mã sử dụng không chính xác. Vui lòng kiểm tra lại email đã nhận.' };
}

/**
 * Phê duyệt người dùng (Dành cho Admin)
 * Cấp mã sử dụng và thời hạn
 */
export function approveUser(userId: string, days: number = 365): { success: boolean; message: string; accessCode?: string; user?: UserAccount } {
  const users = getAllUsers();
  const index = users.findIndex((u) => u.id === userId);

  if (index === -1) {
    return { success: false, message: 'Không tìm thấy người dùng.' };
  }

  const accessCode = users[index].accessCode || generateAccessCode();
  const approvedAt = new Date();
  const expiresAt = new Date(approvedAt.getTime() + days * 24 * 60 * 60 * 1000);

  users[index] = {
    ...users[index],
    status: 'active',
    role: 'vip',
    accessCode,
    approvedAt: approvedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  saveAllUsers(users);

  return {
    success: true,
    message: `Đã duyệt thành công cho ${users[index].fullName}! Mã sử dụng: ${accessCode}`,
    accessCode,
    user: users[index],
  };
}

/**
 * Gia hạn tài khoản người dùng
 */
export function renewUser(userId: string, additionalDays: number = 365): { success: boolean; message: string; user?: UserAccount } {
  const users = getAllUsers();
  const index = users.findIndex((u) => u.id === userId);

  if (index === -1) {
    return { success: false, message: 'Không tìm thấy người dùng.' };
  }

  const currentExpires = users[index].expiresAt ? new Date(users[index].expiresAt) : new Date();
  const baseTime = currentExpires > new Date() ? currentExpires.getTime() : Date.now();
  const newExpires = new Date(baseTime + additionalDays * 24 * 60 * 60 * 1000);

  users[index] = {
    ...users[index],
    status: 'active',
    role: 'vip',
    expiresAt: newExpires.toISOString(),
  };

  saveAllUsers(users);

  return {
    success: true,
    message: `Đã gia hạn thêm ${additionalDays} ngày cho ${users[index].fullName}! Hạn mới: ${newExpires.toLocaleDateString('vi-VN')}`,
    user: users[index],
  };
}

/**
 * Xóa người dùng (khi vi phạm chính sách)
 */
export function deleteUser(userId: string): { success: boolean; message: string } {
  let users = getAllUsers();
  const target = users.find((u) => u.id === userId);

  if (!target) {
    return { success: false, message: 'Không tìm thấy người dùng để xóa.' };
  }

  users = users.filter((u) => u.id !== userId);
  saveAllUsers(users);

  return {
    success: true,
    message: `Đã xóa tài khoản ${target.fullName} (${target.email}) khỏi hệ thống.`,
  };
}

/**
 * Tạo người dùng VIP trực tiếp từ Admin (không cần qua bước chờ duyệt)
 */
export function createDirectUser(
  email: string,
  fullName: string,
  days: number = 365,
  note?: string
): { success: boolean; message: string; accessCode?: string; user?: UserAccount } {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanName = typeof fullName === 'string' ? fullName.trim() : '';

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, message: 'Địa chỉ email không hợp lệ.' };
  }
  if (!cleanName || cleanName.length < 2) {
    return { success: false, message: 'Vui lòng nhập họ và tên đầy đủ.' };
  }

  const users = getAllUsers();
  const existingIndex = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

  const accessCode = generateAccessCode();
  const approvedAt = new Date();
  const expiresAt = new Date(approvedAt.getTime() + days * 24 * 60 * 60 * 1000);

  if (existingIndex !== -1) {
    users[existingIndex] = {
      ...users[existingIndex],
      fullName: cleanName,
      status: 'active',
      role: 'vip',
      accessCode,
      approvedAt: approvedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      note: note?.trim() || users[existingIndex].note || '',
    };
    saveAllUsers(users);
    return {
      success: true,
      message: `Đã cấp mới mã sử dụng cho ${cleanName}: ${accessCode}`,
      accessCode,
      user: users[existingIndex],
    };
  }

  const newUser: UserAccount = {
    id: `usr_${randomUUID()}`,
    email: cleanEmail,
    fullName: cleanName,
    status: 'active',
    role: 'vip',
    accessCode,
    createdAt: new Date().toISOString(),
    approvedAt: approvedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    note: note?.trim() || 'Tạo trực tiếp từ Admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  };

  users.unshift(newUser);
  saveAllUsers(users);

  return {
    success: true,
    message: `Đã tạo tài khoản VIP thành công cho ${cleanName}! Mã kích hoạt: ${accessCode}`,
    accessCode,
    user: newUser,
  };
}

