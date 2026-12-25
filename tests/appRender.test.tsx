import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from '../src/App';

describe('Initial UI smoke test', () => {
  it('renders the first report, shows sample status and keeps privacy labeling honest', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('Thông tin tra cứu');
    expect(html).toContain('Kết quả minh họa');
    expect(html).toContain('chỉ gửi các chỉ số đã tính');
    expect(html).toContain('Tra cứu');
  });
});
