import type { VercelRequest, VercelResponse } from '@vercel/node';
import { interpret } from '../src/server/interpretService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({error: 'Vui lòng dùng POST.'});
  }
  const result = await interpret(req.body);
  return res.status(result.status).json(result.data);
}
