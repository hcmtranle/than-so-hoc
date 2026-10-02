import { describe, it, expect, vi } from 'vitest';
import { sharePdfFile } from '../src/utils/pdfGenerator';

describe('PDF Generator Utility', () => {
  it('handles sharePdfFile correctly when Web Share API is available with file support', async () => {
    const dummyBlob = new Blob(['test pdf content'], { type: 'application/pdf' });
    const dummyFile = new File([dummyBlob], 'test.pdf', { type: 'application/pdf' });

    // Mock navigator.share and canShare
    const mockShare = vi.fn().mockResolvedValue(undefined);
    const mockCanShare = vi.fn().mockReturnValue(true);

    vi.stubGlobal('navigator', {
      share: mockShare,
      canShare: mockCanShare,
    });

    const result = await sharePdfFile(dummyFile, 'Test Title', 'Test Summary Text');
    expect(result.success).toBe(true);
    expect(result.sharedWithFile).toBe(true);
    expect(mockShare).toHaveBeenCalledWith({
      title: 'Test Title',
      text: 'Test Summary Text',
      files: [dummyFile],
    });

    vi.unstubAllGlobals();
  });

  it('handles sharePdfFile fallback when file sharing is not supported by device', async () => {
    const dummyBlob = new Blob(['test pdf content'], { type: 'application/pdf' });
    const dummyFile = new File([dummyBlob], 'test.pdf', { type: 'application/pdf' });

    const mockShare = vi.fn().mockResolvedValue(undefined);
    const mockCanShare = vi.fn().mockReturnValue(false); // cannot share files

    vi.stubGlobal('navigator', {
      share: mockShare,
      canShare: mockCanShare,
    });

    const result = await sharePdfFile(dummyFile, 'Test Title', 'Test Summary Text');
    expect(result.success).toBe(true);
    expect(result.sharedWithFile).toBe(false);
    expect(mockShare).toHaveBeenCalledWith({
      title: 'Test Title',
      text: 'Test Summary Text',
    });

    vi.unstubAllGlobals();
  });

  it('handles user cancellation gracefully without throwing', async () => {
    const dummyBlob = new Blob(['test pdf content'], { type: 'application/pdf' });
    const dummyFile = new File([dummyBlob], 'test.pdf', { type: 'application/pdf' });

    const abortError = new Error('Abort');
    abortError.name = 'AbortError';

    const mockShare = vi.fn().mockRejectedValue(abortError);
    const mockCanShare = vi.fn().mockReturnValue(true);

    vi.stubGlobal('navigator', {
      share: mockShare,
      canShare: mockCanShare,
    });

    const result = await sharePdfFile(dummyFile, 'Test Title', 'Test Summary Text');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Người dùng đã hủy chia sẻ');

    vi.unstubAllGlobals();
  });
});
