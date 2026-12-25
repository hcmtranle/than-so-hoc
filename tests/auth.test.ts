import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  registerUser,
  loginWithAccessCode,
  approveUser,
  renewUser,
  deleteUser,
  createDirectUser,
  getAllUsers,
  saveAllUsers,
} from '../src/server/authStore';

describe('Auth & Admin Portal Store System', () => {
  let testDir: string;
  const oldPath = process.env.AUTH_DATA_FILE;
  beforeEach(() => {
    testDir = mkdtempSync(join(tmpdir(), 'tsh-test-'));
    process.env.AUTH_DATA_FILE = join(testDir, 'users.json');
    saveAllUsers([]);
  });
  afterEach(() => {
    if (oldPath === undefined) delete process.env.AUTH_DATA_FILE;
    else process.env.AUTH_DATA_FILE = oldPath;
    rmSync(testDir, {recursive: true, force: true});
  });

  it('never discloses an active user access code in a duplicate registration response', () => {
    const account = createDirectUser('example@example.test', 'Người Dùng Kiểm Thử');
    expect(account.accessCode).toBeTruthy();
    const duplicate = registerUser('example@example.test', 'Người Dùng Kiểm Thử');
    expect(duplicate.success).toBe(false);
    expect(JSON.stringify(duplicate)).not.toContain(account.accessCode!);
  });

  it('1. Đăng ký tài khoản người dùng mới thành công và chuyển trạng thái pending', () => {
    const regRes = registerUser('testuser@gmail.com', 'Nguyễn Văn Minh', 'Đăng ký dùng thử');
    expect(regRes.success).toBe(true);
    expect(regRes.user?.status).toBe('pending');
    expect(regRes.user?.fullName).toBe('Nguyễn Văn Minh');

    const users = getAllUsers();
    expect(users.length).toBe(1);
    expect(users[0].status).toBe('pending');
  });

  it('2. Ngăn chặn đăng ký trùng lặp trên cùng 1 email', () => {
    registerUser('unique@gmail.com', 'Trần Văn Nam');
    const duplicateRes = registerUser('unique@gmail.com', 'Trần Văn Nam');
    expect(duplicateRes.success).toBe(false);
    expect(duplicateRes.message).toContain('đã đăng ký trước đó');
  });

  it('3. Admin duyệt tài khoản và cấp mã sử dụng TSH-XXXX-YYYY', () => {
    const regRes = registerUser('duyet@gmail.com', 'Phạm Hoàng Long');
    const userId = regRes.user!.id;

    const approveRes = approveUser(userId, 365);
    expect(approveRes.success).toBe(true);
    expect(approveRes.accessCode).toMatch(/^TSH-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(approveRes.user?.status).toBe('active');
    expect(approveRes.user?.role).toBe('vip');

    // Đăng nhập bằng mã vừa cấp thành công
    const loginRes = loginWithAccessCode('duyet@gmail.com', approveRes.accessCode!);
    expect(loginRes.success).toBe(true);
    expect(loginRes.user?.role).toBe('vip');
  });

  it('4. Admin tạo trực tiếp tài khoản VIP không cần chờ duyệt', () => {
    const directRes = createDirectUser('vipdirect@gmail.com', 'Vũ Thị Hoa', 365);
    expect(directRes.success).toBe(true);
    expect(directRes.accessCode).toBeDefined();
    expect(directRes.user?.status).toBe('active');

    // Đăng nhập trực tiếp
    const loginRes = loginWithAccessCode('vipdirect@gmail.com', directRes.accessCode!);
    expect(loginRes.success).toBe(true);
    expect(loginRes.user?.role).toBe('vip');
  });

  it('5. Gia hạn và Xóa tài khoản vi phạm chính sách', () => {
    const directRes = createDirectUser('renew@gmail.com', 'Lê Hữu Đạt', 30);
    const userId = directRes.user!.id;

    const renewRes = renewUser(userId, 365);
    expect(renewRes.success).toBe(true);

    const delRes = deleteUser(userId);
    expect(delRes.success).toBe(true);

    const users = getAllUsers();
    expect(users.find((u) => u.id === userId)).toBeUndefined();
  });
});
