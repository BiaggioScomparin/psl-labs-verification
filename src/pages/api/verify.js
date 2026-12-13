import { registerScan } from '../../lib/db.js';
import { checkRateLimit, getTrustedClientIp } from '../../lib/rateLimit.js';

const CODE_REGEX = /^[A-Z0-9-]{3,32}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp = getTrustedClientIp(req);
  const rl = checkRateLimit(`verify:${clientIp}`, 30, 60_000);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      found: false,
      error: 'Muitas tentativas em sequência. Aguarde alguns segundos.'
    });
  }

  const rawCode = req.body && typeof req.body === 'object' ? req.body.code : '';
  if (typeof rawCode !== 'string') {
    return res.status(400).json({ found: false, error: 'Código inválido' });
  }

  const cleanCode = rawCode.trim().toUpperCase();
  if (!CODE_REGEX.test(cleanCode)) {
    return res.status(400).json({ found: false, error: 'Formato de código inválido' });
  }

  const userAgent = String(req.headers['user-agent'] || 'Desconhecido').slice(0, 256);

  try {
    const result = await registerScan(cleanCode, {
      ip: clientIp,
      userAgent
    });

    if (!result || !result.found) {
      return res.status(404).json({
        found: false,
        message: 'Código inválido ou inexistente'
      });
    }

    return res.status(200).json(result);
  } catch (err) {
    console.error('POST /api/verify error:', err);
    return res.status(503).json({
      found: false,
      error: 'Serviço de verificação temporariamente indisponível'
    });
  }
}
