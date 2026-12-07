import crypto from 'node:crypto';
import { promisify } from 'node:util';
import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pg from 'pg';
import rateLimit from 'express-rate-limit';
import multer from 'multer';

const { Pool } = pg;
const scrypt = promisify(crypto.scrypt);
const MIN_PASSWORD_LENGTH = 8;
const DEFAULT_SESSION_MAX_AGE = 8 * 60 * 60 * 1000;
const REMEMBERED_SESSION_MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const bannerImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
});
const contentTypes = new Set(['customers', 'plans', 'coverages', 'offers']);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const defaultSiteSettings = {
  logoUrl: '/assets/logos/logo-onered.png',
  facebookUrl: 'https://www.facebook.com/p/Oneredrd-100080066528660/',
  instagramUrl: 'https://www.instagram.com/oneredrd/',
  tiktokUrl: 'https://www.tiktok.com/@oneredrd1?_r=1&_t=ZS-93S2Y9lyMHk',
  youtubeUrl: '',
};
const initialContent = {
  customers: [
    { badge: '+1k', caption: '+1,200 clientes felices en', location: 'Los Alcarrizos', active: true },
  ],
  plans: [
    { name: 'Plan Básico', speedDownload: 30, speedUpload: 20, price: 1300, featured: false, active: true },
    { name: 'Plan Express', speedDownload: 50, speedUpload: 35, price: 1500, featured: true, active: true },
    { name: 'Plan Esencial', speedDownload: 60, speedUpload: 45, price: 2200, featured: false, active: true },
    { name: 'Plan Avanzado', speedDownload: 80, speedUpload: 50, price: 2500, featured: false, active: true },
    { name: 'Plan Business', speedDownload: 100, speedUpload: 70, price: 2800, featured: false, active: true },
    { name: 'Plan Ultra', speedDownload: 200, speedUpload: 100, price: 3500, featured: false, active: true },
  ],
  coverages: [
    ['Nuevo Amanecer', 'nuevo-amanecer.jpg'],
    ['Los Cocos', 'los-cocos.jpg'],
    ['Los Cerros', 'los-cerros.jpg'],
    ['Nazareno', 'nazareno.jpg'],
    ['Obras Públicas', 'obras-publicas.jpg'],
    ['Puente Blanco', 'puente-blanco.jpg'],
    ['Parque la toronja', 'parque-la-toronja.jpg'],
    ['Paraíso', 'paraiso.jpg'],
    ['La piña', 'la-pina.jpg'],
    ['Valle Encantado', 'valle-encantado.png'],
    ['Res. Don Felipe', 'res-don-felipe.png'],
    ['Res. Pablo Mella Morales', 'res-pablo-mella.jpeg'],
    ['Res. Las Mercedes', 'res-las-mercedes.png'],
    ['Los Libertadores', 'los-libertadores.png'],
    ['Los Americanos', 'los-americanos.jpg'],
    ['Villa los peloteros', 'villa-los-peloteros.jpg'],
    ['KM 14', 'km-14.png'],
    ['Nuevo Horizonte', 'nuevo-horizonte.jpeg'],
    ['Las Torres', 'las-torres.png'],
    ['El Kilombo', 'el-kilombo.png'],
    ['Las Malvinas', 'las-malvinas.jpeg'],
    ['Anacauita', 'anacauita.png'],
    ['Savica', 'savica.png'],
    ['Barrio La Lotería', 'barrio-la-loteria.webp'],
    ['Pueblo Nuevo', 'pueblo-nuevo.jpg'],
    ['Res. Las Glorias', 'res-la-glorias.png'],
    ['El Chucho', 'el-chucho.png'],
    ['Los Rieles', 'los-rieles.png'],
    ['Avenida del Oeste', 'avenida-del-oeste.png'],
    ['San Rafael', 'san-rafael.png'],
    ['Canaan', 'canaan.png'],
    ['El Invi', 'el-invi.png'],
    ['La 14 (Savica)', 'la-14-savica.png'],
    ['Arenoso', 'arenoso.png'],
    ['La Fe', 'la-fe.png'],
    ['El Vivero', 'el-vivero.jpg'],
    ['24 de Abril', '24-de-abril.png'],
    ['Los Patos', 'los-patos.png'],
    ['Los Ángeles', 'los-angeles.jpeg'],
    ['Chavón', 'chavon.jpeg'],
    ['Juana Saltitopa', 'juana-saltitopa.png'],
    ['La Unión', 'la-union.jpeg'],
    ['Res. Praderas del Norte', 'res-praderas-del-norte.png'],
    ['Los multis', 'los-multis.png'],
  ].map(([name, image]) => ({ name, image: `/assets/sectores/${image}`, active: true })),
};
const initialOffers = [
  'Enero Día de los Reyes Magos🤴🏽🚂:',
  'Febrero Mes de la Patria 🇩🇴:',
  'Batalla del 30 de Marzo ⚔️:',
  'Revolución del 24 de Abril ⚔️:',
  'Mayo Día de las Madres 🤰:',
  'Junio Día del Maestro 👨🏽‍🏫:',
  'Julio Día del Padre 👨🏽:',
  'Agosto Día de la Restauración:🗣️',
  'Septiembre Mes de la Biblia 📚:',
  'Octubre Día de la raza 🧑‍🧑‍🧒‍🧒:',
  'Noviembre Día de la Constitución:',
  'Feliz Navidad 🎄:',
].map(title => ({
  title,
  description: 'Aumenta de 6 a 30 Mbps por solo RD$300 adicionales',
  active: true,
}));

function isValidPassword(password) {
  return typeof password === 'string' && password.length >= MIN_PASSWORD_LENGTH && password.length <= 256;
}

function isValidUsername(username) {
  return typeof username === 'string' && /^[a-zA-Z0-9._-]{3,32}$/.test(username);
}

function safeEqual(first, second) {
  const firstBuffer = Buffer.from(first);
  const secondBuffer = Buffer.from(second);
  return firstBuffer.length === secondBuffer.length && crypto.timingSafeEqual(firstBuffer, secondBuffer);
}

function detectImageType(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function normalizeBannerUrl(input) {
  if (typeof input !== 'string' || input.trim().length > 2048) return null;
  try {
    const url = new URL(input.trim());
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

function normalizeYouTubeUrl(input) {
  if (typeof input !== 'string' || !input.trim()) return '';
  if (input.trim().length > 2048) return null;
  try {
    const url = new URL(input.trim());
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    let videoId = '';
    if ([
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'youtube-nocookie.com',
      'www.youtube-nocookie.com',
    ].includes(hostname)) {
      videoId = url.pathname === '/watch'
        ? url.searchParams.get('v') || ''
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/)?.[1] || '';
    } else if (hostname === 'youtu.be' || hostname === 'www.youtu.be') {
      videoId = url.pathname.slice(1).split('/')[0];
    } else {
      return null;
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(videoId)
      ? `https://www.youtube.com/watch?v=${videoId}`
      : null;
  } catch {
    return null;
  }
}

function normalizeSiteSettings(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const logoUrl = String(input.logoUrl ?? defaultSiteSettings.logoUrl).trim();
  const isLocalLogo = logoUrl === '/api/content/site-logo' ||
    (/^\/assets\/[a-zA-Z0-9._/-]+$/.test(logoUrl) && !logoUrl.includes('..'));
  const normalizedLogoUrl = isLocalLogo ? logoUrl : normalizeBannerUrl(logoUrl);
  if (!normalizedLogoUrl) return null;
  const youtubeUrl = normalizeYouTubeUrl(input.youtubeUrl ?? defaultSiteSettings.youtubeUrl);
  if (youtubeUrl === null) return null;

  const settings = { logoUrl: normalizedLogoUrl, youtubeUrl };
  for (const key of ['facebookUrl', 'instagramUrl', 'tiktokUrl']) {
    const value = String(input[key] ?? defaultSiteSettings[key]).trim();
    const normalizedUrl = value ? normalizeBannerUrl(value) : '';
    if (value.length > 2048 || (value && !normalizedUrl)) return null;
    settings[key] = normalizedUrl;
  }
  return settings;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${hash.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
  const [algorithm, salt, savedHash] = String(storedHash).split('$');
  if (algorithm !== 'scrypt' || !salt || !savedHash) return false;
  const expected = Buffer.from(savedHash, 'hex');
  const actual = await scrypt(password, salt, expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function normalizeContent(type, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const active = input.active !== false;
  if (type === 'customers') {
    const badge = String(input.badge || '').trim();
    const caption = String(input.caption || '').trim();
    const location = String(input.location || '').trim();
    if (!badge || badge.length > 20 || !caption || caption.length > 120 ||
      !location || location.length > 120) return null;
    return { badge, caption, location, active };
  }
  if (type === 'plans') {
    const name = String(input.name || '').trim();
    const speedDownload = Number(input.speedDownload);
    const speedUpload = Number(input.speedUpload);
    const price = Number(input.price);
    if (!name || name.length > 100 || ![speedDownload, speedUpload, price].every(Number.isFinite) ||
      speedDownload <= 0 || speedUpload <= 0 || price <= 0) return null;
    return { name, speedDownload, speedUpload, price, featured: input.featured === true, active };
  }
  if (type === 'coverages') {
    const name = String(input.name || '').trim();
    const image = String(input.image || '').trim();
    const locationUrl = String(input.locationUrl || '').trim();
    if (!name || name.length > 120 || !image || image.length > 500 ||
      !/^\/assets\/sectores\/[a-zA-Z0-9._-]+$/.test(image) ||
      locationUrl.length > 2048) return null;
    if (locationUrl) {
      try {
        const url = new URL(locationUrl);
        const hostname = url.hostname.toLowerCase();
        const isGoogleMapsUrl = url.protocol === 'https:' &&
          (/^(?:[a-z0-9-]+\.)*google\.(?:com(?:\.[a-z]{2})?|co\.[a-z]{2}|[a-z]{2,3})$/.test(hostname) ||
            hostname === 'maps.app.goo.gl' ||
            (hostname === 'goo.gl' && url.pathname.startsWith('/maps/')));
        if (!isGoogleMapsUrl || url.username || url.password) return null;
      } catch {
        return null;
      }
    }
    return { name, image, ...(locationUrl ? { locationUrl } : {}), active };
  }
  if (type === 'offers') {
    const title = String(input.title || '').trim();
    const description = String(input.description || '').trim();
    const url = String(input.url || '').trim();
    if (!title || title.length > 140 || !description || description.length > 500 ||
      url.length > 500 || (url && !((url.startsWith('/') && !url.startsWith('//')) || /^https:\/\//i.test(url)))) return null;
    return { title, description, ...(url ? { url } : {}), active };
  }
  return null;
}

function responseUser(user) {
  return { id: user.id, username: user.username };
}

export function createAdminRouter({ env = process.env } = {}) {
  const router = express.Router();
  const adminUsername = String(env.ADMIN_USERNAME || 'admin').trim();
  const localMode = !env.DATABASE_URL && env.NODE_ENV !== 'production';
  const missingConfig = [
    !isValidUsername(adminUsername) && 'ADMIN_USERNAME (3-32 letras, números, punto, guion o guion bajo)',
    !isValidPassword(env.ADMIN_PASSWORD) && 'ADMIN_PASSWORD (mínimo 8 caracteres)',
    (!env.DATABASE_URL && !localMode) && 'DATABASE_URL (obligatoria en producción)',
    (!localMode && (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)) &&
      'SESSION_SECRET (mínimo 32 caracteres)',
  ].filter(Boolean);
  const enabled = missingConfig.length === 0;
  const pool = env.DATABASE_URL ? new Pool({ connectionString: env.DATABASE_URL }) : null;
  const sessionSecret = env.SESSION_SECRET || (localMode ? crypto.randomBytes(48).toString('hex') : '');

  if (enabled) {
    const PgSession = pool ? connectPgSimple(session) : null;
    router.use(session({
      ...(PgSession ? { store: new PgSession({ pool, createTableIfMissing: true }) } : {}),
      name: 'onered.admin.sid',
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: 'auto',
        sameSite: 'strict',
        maxAge: DEFAULT_SESSION_MAX_AGE,
      },
    }));
  }

  async function listBannerImages() {
    const [{ rows: legacyRows }, { rows }] = await Promise.all([
      pool.query(
        'SELECT updated_at FROM admin_assets WHERE asset_key = $1',
        ['hero-banner'],
      ),
      pool.query(
        'SELECT id, source_type, image_url FROM admin_banner_images ORDER BY sort_order, created_at',
      ),
    ]);
    const items = legacyRows[0]
      ? [{
        id: 'legacy',
        sourceType: 'upload',
        src: `/api/content/banner-image?v=${new Date(legacyRows[0].updated_at).getTime()}`,
      }]
      : [];
    return items.concat(rows.map(row => ({
      id: row.id,
      sourceType: row.source_type,
      src: row.source_type === 'url' ? row.image_url : `/api/content/banner-images/${row.id}`,
    })));
  }

  async function getSiteSettings() {
    if (!pool) return { ...defaultSiteSettings };
    const { rows } = await pool.query(
      'SELECT data FROM admin_site_settings WHERE settings_key = $1',
      ['main'],
    );
    return { ...defaultSiteSettings, ...rows[0]?.data };
  }

  async function insertBannerImages(images) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const [{ rows: legacyRows }, { rows: orderRows }] = await Promise.all([
        client.query('SELECT 1 FROM admin_assets WHERE asset_key = $1', ['hero-banner']),
        client.query('SELECT MAX(sort_order) AS max_order FROM admin_banner_images'),
      ]);
      const maximumOrder = orderRows[0].max_order;
      let sortOrder = maximumOrder === null
        ? (legacyRows.length ? 1 : 0)
        : Number(maximumOrder) + 1;
      const inserted = [];
      for (const image of images) {
        const id = crypto.randomUUID();
        await client.query(
          `INSERT INTO admin_banner_images
             (id, source_type, content_type, image_data, image_url, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, image.sourceType, image.contentType, image.imageData, image.imageUrl, sortOrder],
        );
        inserted.push(id);
        sortOrder += 1;
      }
      await client.query('COMMIT');
      return inserted;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('No se pudo revertir la carga de imágenes del banner:', rollbackError);
      }
      throw error;
    } finally {
      client.release();
    }
  }

  router.get('/content/banner-images', async (_req, res) => {
    if (!pool) return res.json({ items: [] });
    return res.json({ items: await listBannerImages() });
  });

  router.get('/content/banner-images/:id', async (req, res) => {
    if (!pool || !uuidPattern.test(req.params.id)) return res.status(404).end();
    const { rows } = await pool.query(
      'SELECT content_type, image_data FROM admin_banner_images WHERE id = $1 AND source_type = $2',
      [req.params.id, 'upload'],
    );
    if (!rows[0]) return res.status(404).end();
    res.set({
      'Content-Type': rows[0].content_type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(rows[0].image_data);
  });

  router.head('/content/banner-image', async (_req, res) => {
    if (!pool) return res.status(404).end();
    const { rows } = await pool.query(
      'SELECT content_type FROM admin_assets WHERE asset_key = $1',
      ['hero-banner'],
    );
    if (!rows[0]) return res.status(404).end();
    res.set({
      'Content-Type': rows[0].content_type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.status(200).end();
  });

  router.get('/content/banner-image', async (_req, res) => {
    if (!pool) return res.status(404).end();
    const { rows } = await pool.query(
      'SELECT content_type, image_data FROM admin_assets WHERE asset_key = $1',
      ['hero-banner'],
    );
    if (!rows[0]) return res.status(404).end();
    res.set({
      'Content-Type': rows[0].content_type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(rows[0].image_data);
  });

  router.get('/content/site-logo', async (_req, res) => {
    if (!pool) return res.status(404).end();
    const { rows } = await pool.query(
      'SELECT content_type, image_data FROM admin_assets WHERE asset_key = $1',
      ['site-logo'],
    );
    if (!rows[0]) return res.status(404).end();
    res.set({
      'Content-Type': rows[0].content_type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(rows[0].image_data);
  });

  router.get('/content/site-settings', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    return res.json({ settings: await getSiteSettings() });
  });

  router.get('/content/:type', async (req, res) => {
    if (!contentTypes.has(req.params.type)) {
      return res.status(404).json({ message: 'Contenido no encontrado.' });
    }
    res.set('Cache-Control', 'no-store');
    if (!pool) return res.json({ managed: false, items: [] });
    const { rows: states } = await pool.query(
      'SELECT configured FROM admin_content_state WHERE type = $1',
      [req.params.type],
    );
    const { rows } = await pool.query(
      'SELECT id, data FROM admin_content WHERE type = $1 AND active = true ORDER BY sort_order, created_at',
      [req.params.type],
    );
    return res.json({ managed: states[0]?.configured === true, items: rows.map(({ id, data }) => ({ id, ...data })) });
  });

  router.post('/admin/login', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Demasiados intentos. Intenta de nuevo más tarde.' },
  }), async (req, res) => {
    if (!enabled) {
      return res.status(503).json({ message: `Panel no configurado. Faltan: ${missingConfig.join(', ')}.` });
    }
    const username = String(req.body?.username || '').trim();
    const password = req.body?.password;
    if (!username || typeof password !== 'string') {
      return res.status(400).json({ message: 'Escribe tu usuario y contraseña.' });
    }
    let authenticatedUser;
    if (pool) {
      const { rows } = await pool.query(
        'SELECT id, username, password_hash FROM admin_users WHERE lower(username) = lower($1)',
        [username],
      );
      if (rows[0] && await verifyPassword(password, rows[0].password_hash)) {
        authenticatedUser = rows[0];
      }
    } else if (safeEqual(username.toLowerCase(), adminUsername.toLowerCase()) &&
      safeEqual(password, env.ADMIN_PASSWORD)) {
      authenticatedUser = { id: 'local-admin', username: adminUsername };
    }
    if (!authenticatedUser) {
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos.' });
    }
    await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
    req.session.cookie.maxAge = req.body?.rememberMe === true
      ? REMEMBERED_SESSION_MAX_AGE
      : DEFAULT_SESSION_MAX_AGE;
    req.session.userId = authenticatedUser.id;
    req.session.username = authenticatedUser.username;
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    await new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
    return res.json({ user: responseUser(authenticatedUser), csrfToken: req.session.csrfToken });
  });

  router.get('/admin/session', requireAdmin, async (req, res) => {
    if (!pool) {
      return res.json({
        user: { id: req.session.userId, username: req.session.username },
        csrfToken: req.session.csrfToken,
      });
    }
    const { rows } = await pool.query('SELECT id, username FROM admin_users WHERE id = $1', [req.session.userId]);
    if (!rows[0]) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: 'La sesión ya no es válida.' });
    }
    return res.json({ user: responseUser(rows[0]), csrfToken: req.session.csrfToken });
  });

  router.post('/admin/logout', requireAdmin, requireCsrf, (req, res, next) => {
    req.session.destroy(error => {
      if (error) return next(error);
      res.clearCookie('onered.admin.sid');
      return res.json({ message: 'Sesión cerrada.' });
    });
  });

  router.get('/admin/banner-image', requireAdmin, requireDatabase, async (_req, res) => {
    const { rows } = await pool.query(
      'SELECT updated_at FROM admin_assets WHERE asset_key = $1',
      ['hero-banner'],
    );
    const imageUrl = rows[0]
      ? `/api/content/banner-image?v=${new Date(rows[0].updated_at).getTime()}`
      : null;
    return res.json({ imageUrl });
  });

  router.post(
    '/admin/banner-image',
    requireAdmin,
    requireDatabase,
    requireCsrf,
    bannerImageUpload.single('image'),
    async (req, res) => {
      if (!req.file) return res.status(400).json({ message: 'Selecciona una imagen para el banner.' });
      const contentType = detectImageType(req.file.buffer);
      if (!contentType || contentType !== req.file.mimetype) {
        return res.status(400).json({ message: 'Usa una imagen PNG, JPG o WebP válida.' });
      }
      const { rows } = await pool.query(
        `INSERT INTO admin_assets (asset_key, content_type, image_data)
         VALUES ($1, $2, $3)
         ON CONFLICT (asset_key)
         DO UPDATE SET content_type = EXCLUDED.content_type,
                       image_data = EXCLUDED.image_data,
                       updated_at = now()
         RETURNING updated_at`,
        ['hero-banner', contentType, req.file.buffer],
      );
      const imageUrl = `/api/content/banner-image?v=${new Date(rows[0].updated_at).getTime()}`;
      return res.json({ imageUrl });
    },
  );

  router.get('/admin/banner-images', requireAdmin, requireDatabase, async (_req, res) => (
    res.json({ items: await listBannerImages() })
  ));

  router.post(
    '/admin/banner-images',
    requireAdmin,
    requireDatabase,
    requireCsrf,
    bannerImageUpload.array('images', 10),
    async (req, res) => {
      if (!req.files?.length) {
        return res.status(400).json({ message: 'Selecciona al menos una imagen para el banner.' });
      }
      const images = req.files.map(file => {
        const contentType = detectImageType(file.buffer);
        if (!contentType || contentType !== file.mimetype) return null;
        return {
          sourceType: 'upload',
          contentType,
          imageData: file.buffer,
          imageUrl: null,
        };
      });
      if (images.some(image => image === null)) {
        return res.status(400).json({ message: 'Usa imágenes PNG, JPG o WebP válidas.' });
      }
      await insertBannerImages(images);
      return res.status(201).json({ items: await listBannerImages() });
    },
  );

  router.post('/admin/banner-images/url', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const imageUrl = normalizeBannerUrl(req.body?.url);
    if (!imageUrl) {
      return res.status(400).json({ message: 'Escribe una URL HTTPS válida para la imagen.' });
    }
    await insertBannerImages([{
      sourceType: 'url',
      contentType: null,
      imageData: null,
      imageUrl,
    }]);
    return res.status(201).json({ items: await listBannerImages() });
  });

  router.delete('/admin/banner-images/:id', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const { id } = req.params;
    if (id === 'legacy') {
      const result = await pool.query(
        'DELETE FROM admin_assets WHERE asset_key = $1',
        ['hero-banner'],
      );
      if (!result.rowCount) return res.status(404).json({ message: 'La imagen ya no existe.' });
    } else {
      if (!uuidPattern.test(id)) return res.status(400).json({ message: 'Identificador inválido.' });
      const result = await pool.query('DELETE FROM admin_banner_images WHERE id = $1', [id]);
      if (!result.rowCount) return res.status(404).json({ message: 'La imagen ya no existe.' });
    }
    return res.json({ items: await listBannerImages() });
  });

  router.get('/admin/site-settings', requireAdmin, requireDatabase, async (_req, res) => (
    res.json(await getSiteSettings())
  ));

  router.put(
    '/admin/site-settings',
    requireAdmin,
    requireDatabase,
    requireCsrf,
    bannerImageUpload.single('logo'),
    async (req, res) => {
      let logoUrl = req.body?.logoUrl;
      let logoImage = null;
      if (req.file) {
        const contentType = detectImageType(req.file.buffer);
        if (!contentType || contentType !== req.file.mimetype) {
          return res.status(400).json({ message: 'Usa una imagen PNG, JPG o WebP válida para el logo.' });
        }
        logoUrl = '/api/content/site-logo';
        logoImage = { contentType, imageData: req.file.buffer };
      }

      const settings = normalizeSiteSettings({ ...req.body, logoUrl });
      if (!settings) {
        return res.status(400).json({ message: 'Revisa la URL del logo, redes sociales y el enlace de YouTube. Usa enlaces HTTPS válidos.' });
      }

      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        if (logoImage) {
          await client.query(
            `INSERT INTO admin_assets (asset_key, content_type, image_data)
             VALUES ($1, $2, $3)
             ON CONFLICT (asset_key)
             DO UPDATE SET content_type = EXCLUDED.content_type,
                           image_data = EXCLUDED.image_data,
                           updated_at = now()`,
            ['site-logo', logoImage.contentType, logoImage.imageData],
          );
        }
        await client.query(
          `INSERT INTO admin_site_settings (settings_key, data)
           VALUES ($1, $2::jsonb)
           ON CONFLICT (settings_key)
           DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
          ['main', JSON.stringify(settings)],
        );
        await client.query('COMMIT');
      } catch (error) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackError) {
          console.error('No se pudo revertir la actualización de identidad del sitio:', rollbackError);
        }
        throw error;
      } finally {
        client.release();
      }
      return res.json(settings);
    },
  );

  router.get('/admin/content/:type', requireAdmin, requireDatabase, async (req, res) => {
    if (!contentTypes.has(req.params.type)) return res.status(404).json({ message: 'Contenido no encontrado.' });
    const { rows } = await pool.query(
      'SELECT id, data, active FROM admin_content WHERE type = $1 ORDER BY sort_order, created_at',
      [req.params.type],
    );
    return res.json(rows.map(({ id, data, active }) => ({ id, ...data, active })));
  });

  router.post('/admin/content/:type', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const type = req.params.type;
    const data = normalizeContent(type, req.body);
    if (!data) return res.status(400).json({ message: 'Revisa los campos del formulario.' });
    const { rows } = await pool.query(
      `INSERT INTO admin_content (id, type, data, active, sort_order)
       VALUES ($1, $2, $3::jsonb, $4, COALESCE((SELECT MAX(sort_order) + 1 FROM admin_content WHERE type = $2), 0))
       RETURNING id, data, active`,
      [crypto.randomUUID(), type, JSON.stringify(data), data.active],
    );
    await pool.query('UPDATE admin_content_state SET configured = true WHERE type = $1', [type]);
    return res.status(201).json({ id: rows[0].id, ...rows[0].data, active: rows[0].active });
  });

  router.put('/admin/content/:type/:id', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const { type, id } = req.params;
    const data = normalizeContent(type, req.body);
    if (!contentTypes.has(type)) return res.status(404).json({ message: 'Contenido no encontrado.' });
    if (!uuidPattern.test(id)) return res.status(400).json({ message: 'Identificador inválido.' });
    if (!data) return res.status(400).json({ message: 'Revisa los campos del formulario.' });
    const { rows } = await pool.query(
      'UPDATE admin_content SET data = $1::jsonb, active = $2, updated_at = now() WHERE id = $3 AND type = $4 RETURNING id, data, active',
      [JSON.stringify(data), data.active, id, type],
    );
    if (!rows[0]) return res.status(404).json({ message: 'Registro no encontrado.' });
    await pool.query('UPDATE admin_content_state SET configured = true WHERE type = $1', [type]);
    return res.json({ id: rows[0].id, ...rows[0].data, active: rows[0].active });
  });

  router.delete('/admin/content/:type/:id', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const { type, id } = req.params;
    if (!contentTypes.has(type)) return res.status(404).json({ message: 'Contenido no encontrado.' });
    if (!uuidPattern.test(id)) return res.status(400).json({ message: 'Identificador inválido.' });
    const result = await pool.query('DELETE FROM admin_content WHERE id = $1 AND type = $2', [id, type]);
    if (!result.rowCount) return res.status(404).json({ message: 'Registro no encontrado.' });
    await pool.query('UPDATE admin_content_state SET configured = true WHERE type = $1', [type]);
    return res.status(204).end();
  });

  router.get('/admin/users', requireAdmin, requireDatabase, async (_req, res) => {
    const { rows } = await pool.query('SELECT id, username, created_at FROM admin_users ORDER BY created_at');
    return res.json(rows);
  });

  router.post('/admin/users', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = req.body?.password;
    if (!isValidUsername(username) || !isValidPassword(password)) {
      return res.status(400).json({ message: 'Usa un usuario válido y una contraseña de al menos 8 caracteres.' });
    }
    const hash = await hashPassword(password);
    try {
      const { rows } = await pool.query(
        'INSERT INTO admin_users (id, username, password_hash) VALUES ($1, $2, $3) RETURNING id, username, created_at',
        [crypto.randomUUID(), username, hash],
      );
      return res.status(201).json(rows[0]);
    } catch (error) {
      if (error.code === '23505') return res.status(409).json({ message: 'Ese usuario ya tiene acceso.' });
      throw error;
    }
  });

  router.put('/admin/users/:id', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const { id } = req.params;
    const username = String(req.body?.username || '').trim();
    const password = req.body?.password;
    if (!uuidPattern.test(id)) return res.status(400).json({ message: 'Identificador inválido.' });
    if (!isValidUsername(username) || (password && !isValidPassword(password))) {
      return res.status(400).json({ message: 'Usa un usuario válido y, si cambias la contraseña, al menos 8 caracteres.' });
    }
    try {
      const { rows } = await pool.query(
        `UPDATE admin_users SET username = $1, password_hash = COALESCE($2, password_hash)
         WHERE id = $3 RETURNING id, username, created_at`,
        [username, password ? await hashPassword(password) : null, id],
      );
      if (!rows[0]) return res.status(404).json({ message: 'Usuario no encontrado.' });
      return res.json(rows[0]);
    } catch (error) {
      if (error.code === '23505') return res.status(409).json({ message: 'Ese usuario ya tiene acceso.' });
      throw error;
    }
  });

  router.delete('/admin/users/:id', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const { id } = req.params;
    if (!uuidPattern.test(id)) return res.status(400).json({ message: 'Identificador inválido.' });
    if (id === req.session.userId) return res.status(400).json({ message: 'No puedes eliminar tu propio usuario.' });
    const { rows } = await pool.query('SELECT count(*)::int AS total FROM admin_users');
    if (rows[0].total <= 1) return res.status(400).json({ message: 'Debe quedar al menos un usuario administrador.' });
    const result = await pool.query('DELETE FROM admin_users WHERE id = $1', [id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Usuario no encontrado.' });
    return res.status(204).end();
  });

  router.put('/admin/account', requireAdmin, requireDatabase, requireCsrf, async (req, res) => {
    const username = String(req.body?.username || '').trim();
    const currentPassword = req.body?.currentPassword;
    const newPassword = req.body?.newPassword;
    if (!isValidUsername(username) || typeof currentPassword !== 'string' ||
      (newPassword && !isValidPassword(newPassword))) {
      return res.status(400).json({ message: 'Revisa el usuario y la contraseña nueva (mínimo 8 caracteres).' });
    }
    const { rows: current } = await pool.query(
      'SELECT id, password_hash FROM admin_users WHERE id = $1',
      [req.session.userId],
    );
    if (!current[0] || !(await verifyPassword(currentPassword, current[0].password_hash))) {
      return res.status(401).json({ message: 'La contraseña actual no es correcta.' });
    }
    try {
      const { rows } = await pool.query(
        `UPDATE admin_users SET username = $1, password_hash = COALESCE($2, password_hash)
         WHERE id = $3 RETURNING id, username`,
        [username, newPassword ? await hashPassword(newPassword) : null, req.session.userId],
      );
      return res.json(responseUser(rows[0]));
    } catch (error) {
      if (error.code === '23505') return res.status(409).json({ message: 'Ese usuario ya tiene acceso.' });
      throw error;
    }
  });

  router.use((error, _req, res, next) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({
        message: error.code === 'LIMIT_FILE_SIZE'
          ? 'La imagen no puede superar los 8 MB.'
          : 'No se pudo procesar la imagen seleccionada.',
      });
    }
    console.error('Error en API de administración:', error);
    if (res.headersSent) return next(error);
    return res.status(500).json({ message: 'No se pudo completar la operación.' });
  });

  async function requireAdmin(req, res, next) {
    if (!enabled) {
      return res.status(503).json({ message: `Panel no configurado. Faltan: ${missingConfig.join(', ')}.` });
    }
    if (!req.session?.userId) return res.status(401).json({ message: 'Inicia sesión para continuar.' });
    if (!pool) {
      if (req.session.userId !== 'local-admin' || req.session.username !== adminUsername) {
        req.session.destroy(() => {});
        return res.status(401).json({ message: 'La cuenta ya no tiene acceso al panel.' });
      }
      return next();
    }
    const { rows } = await pool.query('SELECT id FROM admin_users WHERE id = $1', [req.session.userId]);
    if (!rows[0]) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: 'La cuenta ya no tiene acceso al panel.' });
    }
    return next();
  }

  function requireDatabase(_req, res, next) {
    if (!pool) {
      return res.status(503).json({
        message: 'La gestión de contenido persistente se habilitará al configurar PostgreSQL.',
      });
    }
    return next();
  }

  function requireCsrf(req, res, next) {
    const origin = req.get('origin');
    const expectedOrigin = `${req.protocol}://${req.get('host')}`;
    if (origin && origin !== expectedOrigin) {
      return res.status(403).json({ message: 'Origen de solicitud no permitido.' });
    }
    const token = req.get('x-csrf-token') || '';
    const savedToken = req.session?.csrfToken || '';
    const supplied = Buffer.from(token);
    const expected = Buffer.from(savedToken);
    if (!savedToken || supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(403).json({ message: 'La sesión expiró. Vuelve a iniciar sesión.' });
    }
    return next();
  }

  async function initialize() {
    if (!enabled) {
      console.warn(`Panel de administración deshabilitado. Configura: ${missingConfig.join(', ')}.`);
      return;
    }
    if (!pool) {
      console.warn('Acceso local al panel habilitado; configura PostgreSQL para guardar cambios de contenido.');
      return;
    }
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id UUID PRIMARY KEY,
        username TEXT,
        email TEXT UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS admin_content (
        id UUID PRIMARY KEY,
        type TEXT NOT NULL CHECK (type IN ('customers', 'plans', 'coverages', 'offers')),
        data JSONB NOT NULL,
        active BOOLEAN NOT NULL DEFAULT true,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS admin_content_state (
        type TEXT PRIMARY KEY CHECK (type IN ('customers', 'plans', 'coverages', 'offers')),
        configured BOOLEAN NOT NULL DEFAULT false
      );
      CREATE TABLE IF NOT EXISTS admin_migrations (
        migration_key TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS admin_assets (
        asset_key TEXT PRIMARY KEY,
        content_type TEXT NOT NULL CHECK (content_type IN ('image/png', 'image/jpeg', 'image/webp')),
        image_data BYTEA NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS admin_site_settings (
        settings_key TEXT PRIMARY KEY CHECK (settings_key = 'main'),
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS admin_banner_images (
        id UUID PRIMARY KEY,
        source_type TEXT NOT NULL CHECK (source_type IN ('upload', 'url')),
        content_type TEXT,
        image_data BYTEA,
        image_url TEXT,
        sort_order INTEGER NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        CHECK (
          (source_type = 'upload' AND content_type IS NOT NULL
            AND content_type IN ('image/png', 'image/jpeg', 'image/webp')
            AND image_data IS NOT NULL AND image_url IS NULL)
          OR
          (source_type = 'url' AND content_type IS NULL
            AND image_data IS NULL AND image_url IS NOT NULL)
        )
      );
      CREATE INDEX IF NOT EXISTS admin_content_public_order
        ON admin_content (type, active, sort_order, created_at);
      CREATE INDEX IF NOT EXISTS admin_banner_images_order
        ON admin_banner_images (sort_order, created_at);
    `);
    await pool.query(`
      ALTER TABLE admin_content DROP CONSTRAINT IF EXISTS admin_content_type_check;
      ALTER TABLE admin_content
        ADD CONSTRAINT admin_content_type_check
        CHECK (type IN ('customers', 'plans', 'coverages', 'offers'));
      ALTER TABLE admin_content_state DROP CONSTRAINT IF EXISTS admin_content_state_type_check;
      ALTER TABLE admin_content_state
        ADD CONSTRAINT admin_content_state_type_check
        CHECK (type IN ('customers', 'plans', 'coverages', 'offers'));
    `);
    await pool.query(`
      ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS username TEXT;
      ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS email TEXT;
      ALTER TABLE admin_users ALTER COLUMN email DROP NOT NULL;
      UPDATE admin_users
      SET username = split_part(email, '@', 1)
      WHERE username IS NULL AND email IS NOT NULL;
      ALTER TABLE admin_users ALTER COLUMN username SET NOT NULL;
      CREATE UNIQUE INDEX IF NOT EXISTS admin_users_username_unique
      ON admin_users (lower(username));
    `);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows: createdStates } = await client.query(
        `INSERT INTO admin_content_state (type, configured)
         VALUES ('customers', true), ('plans', true), ('coverages', true), ('offers', false)
         ON CONFLICT (type) DO NOTHING
         RETURNING type`,
      );
      const newTypes = new Set(createdStates.map(({ type }) => type));
      for (const [type, items] of Object.entries(initialContent)) {
        if (!newTypes.has(type)) continue;
        for (const [sortOrder, data] of items.entries()) {
          await client.query(
            'INSERT INTO admin_content (id, type, data, active, sort_order) VALUES ($1, $2, $3::jsonb, $4, $5)',
            [crypto.randomUUID(), type, JSON.stringify(data), data.active, sortOrder],
          );
        }
      }
      const { rows: claimedMigrations } = await client.query(
        `INSERT INTO admin_migrations (migration_key)
         VALUES ($1)
         ON CONFLICT (migration_key) DO NOTHING
         RETURNING migration_key`,
        ['monthly-offers-seeded-v1'],
      );
      if (claimedMigrations.length) {
        const { rows: existingOffers } = await client.query(
          "SELECT data->>'title' AS title FROM admin_content WHERE type = $1",
          ['offers'],
        );
        const existingTitles = new Set(existingOffers.map(({ title }) => title));
        const { rows: maxSortOrders } = await client.query(
          'SELECT MAX(sort_order) AS max_order FROM admin_content WHERE type = $1',
          ['offers'],
        );
        let sortOrder = maxSortOrders[0].max_order === null
          ? 0
          : Number(maxSortOrders[0].max_order) + 1;
        for (const data of initialOffers) {
          if (existingTitles.has(data.title)) continue;
          await client.query(
            'INSERT INTO admin_content (id, type, data, active, sort_order) VALUES ($1, $2, $3::jsonb, $4, $5)',
            [crypto.randomUUID(), 'offers', JSON.stringify(data), data.active, sortOrder],
          );
          sortOrder += 1;
        }
        await client.query(
          'UPDATE admin_content_state SET configured = true WHERE type = $1',
          ['offers'],
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('No se pudo revertir la carga inicial del contenido:', rollbackError);
      }
      throw error;
    } finally {
      client.release();
    }
    const { rows } = await pool.query('SELECT count(*)::int AS total FROM admin_users');
    if (rows[0].total === 0) {
      if (!isValidUsername(adminUsername)) {
        throw new Error('ADMIN_USERNAME debe tener entre 3 y 32 caracteres válidos.');
      }
      await pool.query(
        'INSERT INTO admin_users (id, username, password_hash) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
        [crypto.randomUUID(), adminUsername, await hashPassword(env.ADMIN_PASSWORD)],
      );
      console.info('Usuario administrador inicial creado.');
    }
    console.info('API de administración conectada a PostgreSQL.');
  }

  return { router, initialize, pool };
}
