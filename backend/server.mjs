import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
  createHmac,
  createHash
} from 'node:crypto';
import {
  mkdir,
  readFile,
  rename,
  writeFile
} from 'node:fs/promises';
import mammoth from 'mammoth';
import {
  Document,
  Packer,
  Paragraph,
  TextRun
} from 'docx';
import webpush from 'web-push';

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SERVER_DIR, '..');

const FRONTEND_DIR = path.join(ROOT, 'frontend');
const DATA_DIR = path.join(SERVER_DIR, 'data');

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const STATES_FILE = path.join(DATA_DIR, 'states.json');
const LEGACY_STATE_FILE = path.join(DATA_DIR, 'state.json');
const PASSWORD_RESETS_FILE = path.join(DATA_DIR, 'password-resets.json');
const PUSH_SUBSCRIPTIONS_FILE = path.join(DATA_DIR, 'push-subscriptions.json');

const PORT = Number(process.env.PORT || 3030);
const HOST = process.env.HOST || '0.0.0.0';
const SUPABASE_URL = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_SERVICE_ROLE_KEY = String(
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);
const SUPABASE_CONFIGURED = Boolean(
  SUPABASE_URL &&
  SUPABASE_SERVICE_ROLE_KEY
);
const SUPABASE_STORAGE_BUCKET = String(
  process.env.SUPABASE_STORAGE_BUCKET || 'mifacu-private'
).trim();
const STORAGE_CONFIGURED = Boolean(
  SUPABASE_CONFIGURED &&
  SUPABASE_STORAGE_BUCKET
);
const SESSION_SECRET = String(
  process.env.SESSION_SECRET ||
  SUPABASE_SERVICE_ROLE_KEY ||
  'mifacu-local-session-secret'
);
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;
const APP_URL = String(process.env.APP_URL || '').replace(/\/$/, '');
const BREVO_API_KEY = String(process.env.BREVO_API_KEY || '');
const BREVO_FROM_EMAIL = String(process.env.BREVO_FROM_EMAIL || '');
const BREVO_FROM_NAME = String(process.env.BREVO_FROM_NAME || 'MiFacu');
const OPENAI_API_KEY = String(process.env.OPENAI_API_KEY || '').trim();
const OPENAI_MODEL = String(
  process.env.OPENAI_MODEL || 'gpt-4.1-mini'
).trim();
const IS_PRODUCTION = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
const SESSION_COOKIE_SECURE = IS_PRODUCTION;
const MAX_BODY_BYTES = 18 * 1024 * 1024;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const VAPID_PUBLIC_KEY = String(process.env.VAPID_PUBLIC_KEY || '').trim();
const VAPID_PRIVATE_KEY = String(process.env.VAPID_PRIVATE_KEY || '').trim();
const VAPID_SUBJECT = String(
  process.env.VAPID_SUBJECT || APP_URL || ''
).trim();
const PUSH_TIME_ZONE = String(
  process.env.PUSH_TIME_ZONE || 'America/Argentina/Buenos_Aires'
).trim();
const parsedPushDeliveryHour = Number(process.env.PUSH_DELIVERY_HOUR);
const PUSH_DELIVERY_HOUR = Number.isInteger(parsedPushDeliveryHour) &&
  parsedPushDeliveryHour >= 0 && parsedPushDeliveryHour <= 23
    ? parsedPushDeliveryHour
    : 9;
const PUSH_CHECK_INTERVAL_MS = Math.max(
  30_000,
  Number(process.env.PUSH_CHECK_INTERVAL_MS) || 60_000
);
const MAX_PUSH_SUBSCRIPTIONS_PER_USER = 8;
const PUSH_CONFIGURED = Boolean(
  VAPID_PUBLIC_KEY &&
  VAPID_PRIVATE_KEY &&
  VAPID_SUBJECT
);

if (PUSH_CONFIGURED) {
  webpush.setVapidDetails(
    VAPID_SUBJECT,
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
}

const STATUS_COLORS = {
  pending: '#d9d9d9',
  current: '#b8b8b8',
  pendingFinal: '#929292',
  promoted: '#6f6f6f',
  approvedFinal: '#4a4a4a',
  retake: '#242424'
};

const initialState = {
  version: 1,
  updatedAt: new Date().toISOString(),

  career: {
    name: '',
    institution: '',
    periodLabel: 'Período',
    periodType: 'personalizado',
    promotionThreshold: null,
    passingMinimum: 4,
    finalMinimum: 4
  },

  settings: {
    statusColors: STATUS_COLORS
  },

  activeStudyId: 'study-primary',
  studyPlans: [
    {
      id: 'study-primary',
      type: 'career',
      title: '',
      career: {
        name: '',
        institution: '',
        periodLabel: 'Período',
        periodType: 'personalizado',
        promotionThreshold: null,
        passingMinimum: 4,
        finalMinimum: 4
      },
      subjects: [],
      events: [],
      notes: [],
      folders: [],
      projects: [],
      schedule: [],
      partials: [],
      shares: []
    }
  ],

  subjects: [],
  events: [],
  notes: [],
  folders: [],
  projects: [],
  schedule: [],
  shares: []
};

let users = [];
let userStates = {};
let passwordResets = [];
let pushSubscriptions = [];
let pushCheckRunning = false;

const sessions = new Map();
const revokedSessions = new Set();

async function supabaseRequest(pathname, options = {}) {
  if (!SUPABASE_CONFIGURED) {
    throw new Error('Supabase no está configurado.');
  }

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/${pathname}`,
    {
      ...options,
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'content-type': 'application/json',
        ...(options.headers || {})
      }
    }
  );

  const text = await response.text();
  let body = null;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!response.ok) {
    const detail =
      typeof body === 'string'
        ? body
        : body?.message || body?.hint || body?.details || 'Error de Supabase';

    throw new Error(`Supabase respondió ${response.status}: ${detail}`);
  }

  return body;
}

async function supabaseStorageRequest(pathname, options = {}) {
  if (!STORAGE_CONFIGURED) {
    throw new Error('Supabase Storage no estÃ¡ configurado.');
  }

  const response = await fetch(
    `${SUPABASE_URL}/storage/v1/${pathname}`,
    {
      ...options,
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        ...(options.headers || {})
      }
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Supabase Storage respondiÃ³ ${response.status}: ${detail || 'Error de almacenamiento.'}`
    );
  }

  return response;
}

function userFromSupabaseRow(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.password_hash,
    avatarData: row.avatar_data || '',
    createdAt: row.created_at || new Date().toISOString()
  };
}

function userToSupabaseRow(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    password_hash: user.passwordHash,
    avatar_data: user.avatarData || '',
    created_at: user.createdAt
  };
}

function pushSubscriptionFromSupabaseRow(row) {
  const subscription = normalizePushSubscription(row?.subscription);

  return {
    userId: row?.user_id || '',
    endpoint: subscription?.endpoint || '',
    subscription: subscription || {},
    sentKeys: Array.isArray(row?.sent_keys) ? row.sent_keys : [],
    createdAt: row?.created_at || new Date().toISOString(),
    updatedAt: row?.updated_at || new Date().toISOString()
  };
}

function pushSubscriptionToSupabaseRow(record) {
  return {
    user_id: record.userId,
    endpoint: record.endpoint,
    subscription: record.subscription,
    sent_keys: Array.isArray(record.sentKeys) ? record.sentKeys : [],
    created_at: record.createdAt,
    updated_at: record.updatedAt
  };
}

async function loadSupabasePushSubscriptions() {
  if (!PUSH_CONFIGURED) {
    pushSubscriptions = [];
    return;
  }

  try {
    const rows = await supabaseRequest(
      'mifacu_push_subscriptions?select=user_id,endpoint,subscription,sent_keys,created_at,updated_at'
    );

    pushSubscriptions = Array.isArray(rows)
      ? rows.map(pushSubscriptionFromSupabaseRow).filter((item) => item.userId && item.endpoint)
      : [];
  } catch (error) {
    pushSubscriptions = [];
    console.warn(
      'No se pudo cargar la tabla de Web Push. Ejecutá la migración correspondiente.',
      error.message
    );
  }
}

async function loadSupabaseStores() {
  const remoteUsers = await supabaseRequest(
    'mifacu_users?select=id,email,name,password_hash,avatar_data,created_at'
  );

  if (!remoteUsers?.length) {
    const localAuth = await readJson(USERS_FILE, {
      version: 1,
      users: []
    });
    const localStates = await readJson(STATES_FILE, {});
    const localUsers = Array.isArray(localAuth?.users)
      ? localAuth.users
      : [];

    if (localUsers.length) {
      users = localUsers;
      userStates =
        localStates &&
        typeof localStates === 'object' &&
        !Array.isArray(localStates)
          ? localStates
          : {};

      await Promise.all([
        saveUsers(),
        saveStates()
      ]);

      console.log(
        'Datos locales migrados a Supabase correctamente.'
      );

      return;
    }
  }

  users = Array.isArray(remoteUsers)
    ? remoteUsers.map(userFromSupabaseRow)
    : [];

  const remoteStates = await supabaseRequest(
    'mifacu_states?select=user_id,state,updated_at'
  );

  userStates = {};

  if (Array.isArray(remoteStates)) {
    for (const row of remoteStates) {
      userStates[row.user_id] = normalizeState({
        ...(row.state || {}),
        updatedAt: row.updated_at || row.state?.updatedAt
      });
    }
  }

  try {
    const remoteResets = await supabaseRequest(
      'mifacu_password_resets?select=token_hash,user_id,expires_at,used_at'
    );

    passwordResets = Array.isArray(remoteResets)
      ? remoteResets.map((item) => ({
          tokenHash: item.token_hash,
          userId: item.user_id,
          expiresAt: new Date(item.expires_at).getTime(),
          usedAt: item.used_at || ''
        }))
      : [];
  } catch (error) {
    passwordResets = [];
    console.warn(
      'No se pudo cargar la tabla de recuperación de contraseña. Ejecutá el SQL de migración.',
      error.message
    );
  }

  await loadSupabasePushSubscriptions();
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function writeJson(file, value) {
  return writeFile(
    `${file}.tmp`,
    JSON.stringify(value, null, 2),
    'utf8'
  ).then(() => rename(`${file}.tmp`, file));
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function loadStores() {
  if (SUPABASE_CONFIGURED) {
    await loadSupabaseStores();
    return;
  }

  await mkdir(DATA_DIR, { recursive: true });

  const auth = await readJson(USERS_FILE, {
    version: 1,
    users: []
  });

  users = Array.isArray(auth?.users)
    ? auth.users
    : [];

  const savedStates = await readJson(STATES_FILE, {});
  const savedResets = await readJson(PASSWORD_RESETS_FILE, []);
  const savedPushSubscriptions = await readJson(PUSH_SUBSCRIPTIONS_FILE, []);

  passwordResets = Array.isArray(savedResets)
    ? savedResets
    : [];

  pushSubscriptions = Array.isArray(savedPushSubscriptions)
    ? savedPushSubscriptions.map((item) => {
        const subscription = normalizePushSubscription(item?.subscription);
        if (!item?.userId || !subscription) return null;

        return {
          ...item,
          endpoint: subscription.endpoint,
          subscription,
          sentKeys: Array.isArray(item.sentKeys) ? item.sentKeys : []
        };
      }).filter(Boolean)
    : [];
  userStates =
    savedStates &&
    typeof savedStates === 'object' &&
    !Array.isArray(savedStates)
      ? savedStates
      : {};

  if (!Object.keys(userStates).length) {
    const legacy = await readJson(LEGACY_STATE_FILE, null);

    if (legacy?.subjects) {
      userStates.__legacy__ = legacy;
    }
  }
}

function saveUsers() {
  if (SUPABASE_CONFIGURED) {
    if (!users.length) return Promise.resolve();

    return supabaseRequest(
      'mifacu_users?on_conflict=id',
      {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify(users.map(userToSupabaseRow))
      }
    ).then(() => undefined);
  }

  return writeJson(USERS_FILE, {
    version: 1,
    users
  });
}

function saveStates() {
  if (SUPABASE_CONFIGURED) {
    const rows = Object.entries(userStates)
      .filter(([userId]) => userId !== '__legacy__')
      .map(([userId, state]) => ({
        user_id: userId,
          state: normalizeState(state),
        updated_at: state?.updatedAt || new Date().toISOString()
      }));

    if (!rows.length) return Promise.resolve();

    return supabaseRequest(
      'mifacu_states?on_conflict=user_id',
      {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify(rows)
      }
    ).then(() => undefined);
  }

  return writeJson(STATES_FILE, userStates);
}

function savePasswordResets() {
  if (SUPABASE_CONFIGURED) {
    const rows = passwordResets.map((item) => ({
      token_hash: item.tokenHash,
      user_id: item.userId,
      expires_at: new Date(item.expiresAt).toISOString(),
      used_at: item.usedAt || null
    }));

    if (!rows.length) return Promise.resolve();

    return supabaseRequest(
      'mifacu_password_resets?on_conflict=token_hash',
      {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify(rows)
      }
    ).then(() => undefined);
  }

  return writeJson(PASSWORD_RESETS_FILE, passwordResets);
}

async function persistPushSubscription(record) {
  if (SUPABASE_CONFIGURED) {
    await supabaseRequest(
      'mifacu_push_subscriptions?on_conflict=endpoint',
      {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify([pushSubscriptionToSupabaseRow(record)])
      }
    );

    return;
  }

  await writeJson(PUSH_SUBSCRIPTIONS_FILE, pushSubscriptions);
}

async function removePushSubscriptions(endpoints) {
  const targets = [...new Set(
    (endpoints || []).map((endpoint) => String(endpoint || '')).filter(Boolean)
  )];

  if (!targets.length) return;

  const targetSet = new Set(targets);
  pushSubscriptions = pushSubscriptions.filter(
    (item) => !targetSet.has(item.endpoint)
  );

  if (SUPABASE_CONFIGURED) {
    await Promise.all(
      targets.map((endpoint) =>
        supabaseRequest(
          `mifacu_push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`,
          { method: 'DELETE' }
        )
      )
    );

    return;
  }

  await writeJson(PUSH_SUBSCRIPTIONS_FILE, pushSubscriptions);
}

function resetTokenHash(token) {
  return createHash('sha256')
    .update(String(token))
    .digest('hex');
}

function cleanPasswordResets() {
  const now = Date.now();
  passwordResets = passwordResets.filter(
    (item) => item.expiresAt > now && !item.usedAt
  );
}

async function sendPasswordResetEmail({ email, token, baseUrl }) {
  const resetUrl = `${baseUrl || APP_URL || 'http://localhost:3030'}/#reset-password=${encodeURIComponent(token)}`;

  if (!BREVO_API_KEY || !BREVO_FROM_EMAIL) {
    console.log(`Recuperación local para ${email}: ${resetUrl}`);
    return { delivered: false, resetUrl };
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': BREVO_API_KEY,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      sender: {
        name: BREVO_FROM_NAME,
        email: BREVO_FROM_EMAIL
      },
      to: [{ email }],
      subject: 'Recuperá tu contraseña de MiFacu',
      textContent: `Usá este enlace para crear una contraseña nueva. Vence en 30 minutos:\n\n${resetUrl}`
    })
  });

  if (!response.ok) {
    throw new Error('No se pudo enviar el correo de recuperación.');
  }

  return { delivered: true };
}

function normalizeState(value) {
  const source =
    value && typeof value === 'object'
      ? value
      : {};

  const base = {
    ...clone(source),

    version: 1,

    updatedAt:
      source.updatedAt ||
      new Date().toISOString(),

    career: {
      name: '',
      institution: '',
      periodLabel: 'Período',
      periodType: 'personalizado',
      promotionThreshold: null,
      passingMinimum: 4,
      finalMinimum: 4,

      ...(source.career &&
      typeof source.career === 'object'
        ? source.career
        : {})
    },

    settings: {
      statusColors: STATUS_COLORS,

      ...(source.settings &&
      typeof source.settings === 'object'
        ? source.settings
        : {})
    },

    subjects: Array.isArray(source.subjects)
      ? source.subjects
      : [],

    events: Array.isArray(source.events)
      ? source.events
      : [],

    notes: Array.isArray(source.notes)
      ? source.notes
      : [],

    folders: Array.isArray(source.folders)
      ? source.folders
      : [],

    projects: Array.isArray(source.projects)
      ? source.projects
      : [],

    schedule: Array.isArray(source.schedule)
      ? source.schedule
      : [],

    partials: Array.isArray(source.partials)
      ? source.partials
      : [],

    shares: Array.isArray(source.shares)
      ? source.shares
      : []
  };

  const legacyCareer = base.career || {};
  const legacyStudy = {
    id: 'study-primary',
    type: 'career',
    title:
      legacyCareer.name ||
      legacyCareer.careerName ||
      '',
    career: legacyCareer,
    subjects: base.subjects,
    events: base.events,
    notes: base.notes,
    folders: base.folders,
    projects: base.projects,
    schedule: base.schedule,
    partials: base.partials,
    shares: base.shares
  };

  const activeStudyIdHint = source.activeStudyId ||
    source.studyPlans?.[0]?.id ||
    'study-primary';

  const studyPlans = Array.isArray(source.studyPlans) && source.studyPlans.length
    ? source.studyPlans.map((study, index) => ({
        id: study?.id || `study-${index + 1}`,
        type: study?.type || 'career',
        title: study?.title || study?.career?.name || '',
        career: {
          ...legacyCareer,
          ...(study?.career && typeof study.career === 'object'
            ? study.career
            : {})
        },
        subjects: Array.isArray(study?.subjects)
          ? study.subjects
          : [],
        events: Array.isArray(study?.events)
          ? study.events
          : [],
        notes: Array.isArray(study?.notes)
          ? study.notes
          : [],
        folders: Array.isArray(study?.folders)
          ? study.folders
          : [],
        projects: Array.isArray(study?.projects)
          ? study.projects
          : [],
        schedule: Array.isArray(study?.schedule)
          ? study.schedule
          : study?.id === activeStudyIdHint
          ? base.schedule
          : [],
        partials: Array.isArray(study?.partials)
          ? study.partials
          : [],
        shares: Array.isArray(study?.shares)
          ? study.shares
          : []
      }))
    : [legacyStudy];

  const activeStudyId = studyPlans.some(
    (study) => study.id === source.activeStudyId
  )
    ? source.activeStudyId
    : studyPlans[0].id;

  const activeStudy = studyPlans.find(
    (study) => study.id === activeStudyId
  ) || studyPlans[0];

  return {
    ...base,
    activeStudyId,
    studyPlans,
    // Legacy fields stay synchronized so older frontend code keeps working.
    career: activeStudy.career,
    subjects: activeStudy.subjects,
    events: activeStudy.events,
    notes: activeStudy.notes,
    folders: activeStudy.folders,
    projects: activeStudy.projects,
    schedule: activeStudy.schedule,
    partials: activeStudy.partials || base.partials,
    shares: activeStudy.shares || base.shares
  };
}

function stateFor(userId) {
  const current =
    userStates[userId] ||
    (
      userStates.__legacy__
        ? clone(userStates.__legacy__)
        : clone(initialState)
    );

  userStates[userId] = normalizeState(current);

  if (userStates.__legacy__) {
    delete userStates.__legacy__;
  }

  return userStates[userId];
}

function safeUser(user) {
  return user
    ? {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarData: user.avatarData || '',
        createdAt: user.createdAt
      }
    : null;
}

function hashPassword(
  password,
  salt = randomBytes(16).toString('hex')
) {
  return `${salt}:${scryptSync(
    password,
    salt,
    64
  ).toString('hex')}`;
}

function verifyPassword(password, stored) {
  try {
    const [salt, hash] = stored.split(':');

    const actual = scryptSync(
      password,
      salt,
      64
    );

    return timingSafeEqual(
      actual,
      Buffer.from(hash, 'hex')
    );
  } catch {
    return false;
  }
}

function cookieValue(req, name) {
  const cookie = req.headers.cookie || '';

  return cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

function createSession(userId) {
  const payload = Buffer.from(JSON.stringify({
    userId: String(userId),
    expiresAt: Date.now() + SESSION_TTL_MS,
    nonce: randomBytes(16).toString('base64url')
  }), 'utf8').toString('base64url');
  const signature = createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sid = `${payload}.${signature}`;

  revokedSessions.delete(sid);

  sessions.set(sid, {
    userId,
    expiresAt: Date.now() + SESSION_TTL_MS
  });

  return sid;
}

function sessionFromToken(value = '') {
  if (revokedSessions.has(value)) return null;

  const [payload, signature] = String(value).split('.');
  if (!payload || !signature) return null;

  const expected = createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  if (signature.length !== expected.length) return null;

  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    );

    return parsed?.userId && Number(parsed.expiresAt) > Date.now()
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function bufferFromDataUrl(dataUrl = '') {
  const value = String(dataUrl);
  const comma = value.indexOf(',');

  if (comma < 0) return null;

  const metadata = value.slice(0, comma);
  const data = value.slice(comma + 1);

  try {
    return /;base64/i.test(metadata)
      ? Buffer.from(data, 'base64')
      : Buffer.from(decodeURIComponent(data), 'utf8');
  } catch {
    return null;
  }
}

function fileDownloadHeaders(file, fileName) {
  const originalName = Array.from(String(fileName || 'archivo'))
    .slice(0, 180)
    .join('')
    .replace(/[\u0000-\u001f\u007f]/g, '_');
  const fallbackName = originalName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, '_')
    .replace(/["\\]/g, '_') ||
    'archivo';
  const rawContentType = String(file.contentType || '').trim();
  const contentType = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+(?:\s*;\s*[a-z0-9!#$&^_.+-]+=[a-z0-9!#$&^_.+-]+)*$/i.test(
    rawContentType
  )
    ? rawContentType
    : 'application/octet-stream';
  const encodedName = encodeURIComponent(originalName || fallbackName)
    .replace(/['()*]/g, (character) =>
      `%${character.charCodeAt(0).toString(16).toUpperCase()}`
    );

  return {
    'content-type': contentType,
    'content-length': file.buffer.length,
    'content-disposition': `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodedName}`,
    'cache-control': 'private, no-store'
  };
}

const PUSH_SERVICE_HOSTS = new Set([
  'fcm.googleapis.com',
  'android.googleapis.com',
  'updates.push.services.mozilla.com',
  'web.push.apple.com'
]);

function allowedPushEndpoint(endpoint) {
  try {
    const url = new URL(endpoint);
    const hostname = url.hostname.toLowerCase();
    const knownHost = PUSH_SERVICE_HOSTS.has(hostname) ||
      hostname.endsWith('.notify.windows.com');

    return url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      (!url.port || url.port === '443') &&
      knownHost;
  } catch {
    return false;
  }
}

function normalizePushSubscription(value) {
  const endpoint = String(value?.endpoint || '').trim();
  const p256dh = String(value?.keys?.p256dh || '').trim();
  const auth = String(value?.keys?.auth || '').trim();

  if (!allowedPushEndpoint(endpoint) || endpoint.length > 4096) return null;
  if (!p256dh || !auth || p256dh.length > 512 || auth.length > 512) return null;
  if (!/^[a-z0-9_-]+$/i.test(p256dh) || !/^[a-z0-9_-]+$/i.test(auth)) return null;

  return {
    endpoint,
    keys: { p256dh, auth }
  };
}

function pushDateParts(value = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: PUSH_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(value);
    const part = (type) => parts.find((item) => item.type === type)?.value || '';

    return {
      year: part('year'),
      month: part('month'),
      day: part('day'),
      hour: Number(part('hour') || 0)
    };
  } catch {
    const [year, month, day] = value.toISOString().slice(0, 10).split('-');
    return { year, month, day, hour: value.getUTCHours() };
  }
}

function pushToday(value = new Date()) {
  const parts = pushDateParts(value);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function pushDaysUntil(date, today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) return null;

  const targetTime = Date.parse(`${date}T00:00:00Z`);
  const todayTime = Date.parse(`${today}T00:00:00Z`);

  if (!Number.isFinite(targetTime) || !Number.isFinite(todayTime)) return null;
  return Math.round((targetTime - todayTime) / 86400000);
}

function pushReminderKeysForUser(userId, today) {
  const current = userStates[userId];
  if (!current) return [];

  const normalized = normalizeState(current);
  const keys = new Set();

  for (const study of normalized.studyPlans || []) {
    for (const event of study.events || []) {
      const days = pushDaysUntil(event?.date, today);
      if (days === null || days < 0 || days > 14) continue;

      const source = String(
        event?.id || `${event?.date || ''}:${event?.time || ''}:${event?.title || ''}`
      );
      const eventHash = createHash('sha256').update(source).digest('hex').slice(0, 24);
      keys.add(`${eventHash}:${today}`);
    }
  }

  return [...keys];
}

function genericPushPayload(today) {
  return {
    title: 'MiFacu',
    body: 'Tenés recordatorios académicos pendientes. Abrí MiFacu para verlos.',
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: `mifacu-recordatorios-${today}`,
    url: '/#calendar'
  };
}

async function sendPushMessage(record, payload) {
  try {
    await webpush.sendNotification(
      record.subscription,
      JSON.stringify(payload),
      {
        TTL: 60 * 60 * 24,
        urgency: 'normal'
      }
    );

    return true;
  } catch (error) {
    const statusCode = Number(error?.statusCode || 0);

    if (statusCode === 404 || statusCode === 410) {
      await removePushSubscriptions([record.endpoint]);
    } else {
      console.warn(
        `No se pudo enviar un aviso Web Push al usuario ${record.userId}:`,
        error?.message || error
      );
    }

    return false;
  }
}

async function registerPushSubscription(userId, value) {
  const subscription = normalizePushSubscription(value);
  if (!subscription) return null;

  const now = new Date().toISOString();
  const existing = pushSubscriptions.find(
    (item) => item.endpoint === subscription.endpoint
  );
  const record = {
    userId,
    endpoint: subscription.endpoint,
    subscription,
    sentKeys: existing?.userId === userId && Array.isArray(existing.sentKeys)
      ? existing.sentKeys.slice(-300)
      : [],
    createdAt: existing?.userId === userId ? existing.createdAt : now,
    updatedAt: now
  };

  pushSubscriptions = [
    record,
    ...pushSubscriptions.filter((item) => item.endpoint !== record.endpoint)
  ];

  const overflow = pushSubscriptions
    .filter((item) => item.userId === userId)
    .slice(MAX_PUSH_SUBSCRIPTIONS_PER_USER)
    .map((item) => item.endpoint);

  if (overflow.length) {
    await removePushSubscriptions(overflow);
  }

  await persistPushSubscription(record);
  return record;
}

async function sendDuePushNotifications() {
  if (!PUSH_CONFIGURED || pushCheckRunning) return;

  pushCheckRunning = true;

  try {
    const nowParts = pushDateParts();
    if (nowParts.hour < PUSH_DELIVERY_HOUR) return;
    const today = `${nowParts.year}-${nowParts.month}-${nowParts.day}`;

    for (const record of [...pushSubscriptions]) {
      const sentKeys = new Set(
        Array.isArray(record.sentKeys) ? record.sentKeys : []
      );
      const pendingKeys = pushReminderKeysForUser(record.userId, today)
        .filter((key) => !sentKeys.has(key));

      if (!pendingKeys.length) continue;

      const delivered = await sendPushMessage(
        record,
        genericPushPayload(today)
      );

      if (!delivered) continue;

      pendingKeys.forEach((key) => sentKeys.add(key));
      record.sentKeys = [...sentKeys].slice(-300);
      record.updatedAt = new Date().toISOString();
      await persistPushSubscription(record);
    }
  } finally {
    pushCheckRunning = false;
  }
}

function startPushScheduler() {
  if (!PUSH_CONFIGURED) return;

  const run = () => {
    sendDuePushNotifications().catch((error) => {
      console.warn('Falló la revisión de avisos Web Push:', error.message);
    });
  };
  const startupTimer = setTimeout(run, 3000);
  const intervalTimer = setInterval(run, PUSH_CHECK_INTERVAL_MS);

  startupTimer.unref?.();
  intervalTimer.unref?.();
}

function storageObjectPath(userId, fileName = '') {
  const safeName = String(fileName || 'archivo')
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'archivo';

  return `${userId}/${randomUUID()}-${safeName}`;
}

async function ensureStorageBucket() {
  if (!STORAGE_CONFIGURED) return;

  try {
    await supabaseStorageRequest('bucket', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        id: SUPABASE_STORAGE_BUCKET,
        name: SUPABASE_STORAGE_BUCKET,
        public: false,
        file_size_limit: 10 * 1024 * 1024
      })
    });
  } catch (error) {
    // Si ya existe, Storage responde con conflicto. Cualquier otro error se
    // informa, pero no impide que la aplicación arranque para conservar el
    // funcionamiento de los materiales antiguos.
    if (!String(error.message).includes('409')) {
      console.warn('No se pudo preparar Supabase Storage:', error.message);
    }
  }
}

async function uploadStorageObject({ userId, fileData, fileName, fileType }) {
  if (!STORAGE_CONFIGURED) return null;

  const buffer = bufferFromDataUrl(fileData);
  if (!buffer) throw new Error('No se pudo leer el archivo.');
  if (buffer.length > 10 * 1024 * 1024) {
    throw new Error('El archivo supera 10 MB.');
  }

  const objectPath = storageObjectPath(userId, fileName);
  const encodedPath = objectPath
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  await supabaseStorageRequest(
    `object/${encodeURIComponent(SUPABASE_STORAGE_BUCKET)}/${encodedPath}`,
    {
      method: 'POST',
      headers: {
        'content-type': fileType || 'application/octet-stream',
        'x-upsert': 'false'
      },
      body: buffer
    }
  );

  return {
    storagePath: objectPath,
    fileName: String(fileName || 'archivo'),
    fileType: String(fileType || 'application/octet-stream'),
    fileSize: buffer.length
  };
}

async function deleteStorageObject(storagePath) {
  if (!STORAGE_CONFIGURED || !storagePath) return;

  const encodedPath = String(storagePath)
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  try {
    await supabaseStorageRequest(
      `object/${encodeURIComponent(SUPABASE_STORAGE_BUCKET)}/${encodedPath}`,
      { method: 'DELETE' }
    );
  } catch (error) {
    console.warn('No se pudo eliminar el archivo de Storage:', error.message);
  }
}

async function storageFileResponse(storagePath) {
  if (!STORAGE_CONFIGURED || !storagePath) return null;

  const encodedPath = String(storagePath)
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  const signResponse = await supabaseStorageRequest(
    `object/sign/${encodeURIComponent(SUPABASE_STORAGE_BUCKET)}/${encodedPath}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ expiresIn: 60 })
    }
  );
  const signed = await signResponse.json();
  const signedUrl = signed?.signedURL || signed?.signedUrl || '';

  if (!signedUrl) throw new Error('No se pudo generar el enlace seguro.');

  const absoluteUrl = signedUrl.startsWith('http')
    ? signedUrl
    : `${SUPABASE_URL}/storage/v1${signedUrl}`;
  const response = await fetch(absoluteUrl);

  if (!response.ok) {
    throw new Error(`No se pudo descargar el archivo (${response.status}).`);
  }

  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    contentType: response.headers.get('content-type') || 'application/octet-stream'
  };
}

const ASSISTANT_ACTIONS = new Set([
  'summarize',
  'explain',
  'questions',
  'flashcards',
  'adapt'
]);

function assistantInstruction(action) {
  return {
    summarize:
      'Resumí el apunte en español con títulos breves y viñetas. Conservá definiciones, fechas, fórmulas y ejemplos importantes. No inventes información.',
    explain:
      'Explicá el apunte en español como si ayudaras a una estudiante que recién está aprendiendo. Usá ejemplos sencillos y aclarà los conceptos difíciles. No inventes información.',
    questions:
      'Creá diez preguntas de estudio en español sobre el apunte y debajo de cada una escribí una respuesta breve basada únicamente en el texto.',
    flashcards:
      'Creá tarjetas de estudio en español con el formato "Pregunta — Respuesta". Priorizá los conceptos que más probablemente se evalúen.',
    adapt:
      'Convertí el contenido en una guía de estudio clara en español, con objetivos, conceptos clave, pasos para repasar y una autoevaluación final. No inventes información.'
  }[action];
}

function responseText(payload) {
  if (typeof payload?.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  return (payload?.output || [])
    .flatMap((item) => item?.content || [])
    .filter((item) => item?.type === 'output_text' && item.text)
    .map((item) => item.text)
    .join('\n')
    .trim();
}

async function runAssistant({ action, title, text }) {
  if (!OPENAI_API_KEY) {
    const error = new Error(
      'El asistente todavía no está configurado. Agregá OPENAI_API_KEY en Render para activarlo.'
    );
    error.statusCode = 503;
    throw error;
  }

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${OPENAI_API_KEY}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      store: false,
      input: [
        {
          role: 'system',
          content: [
            {
              type: 'input_text',
              text: 'Sos el asistente académico de MiFacu. Respondé siempre en español, de forma clara y útil. Trabajá únicamente con el contenido proporcionado y avisá si falta información.'
            }
          ]
        },
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: `${assistantInstruction(action)}\n\nTítulo: ${title || 'Sin título'}\n\nApunte:\n${text}`
            }
          ]
        }
      ]
    })
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = payload?.error?.message || 'No se pudo consultar el asistente.';
    const error = new Error(`El asistente no está disponible: ${detail}`);
    error.statusCode = 502;
    throw error;
  }

  const output = responseText(payload);

  if (!output) {
    const error = new Error('El asistente no devolvió una respuesta.');
    error.statusCode = 502;
    throw error;
  }

  return output;
}

function currentUser(req) {
  const cookie = cookieValue(req, 'mifacu_sid') || '';
  const session = sessions.get(cookie);

  if (session && session.expiresAt <= Date.now()) {
    sessions.delete(cookie);
  }

  const token = sessionFromToken(cookie);
  const userId = session?.expiresAt > Date.now()
    ? session.userId
    : token?.userId || '';

  if (!userId) return null;

  return users.find(
    (user) => user.id === userId
  ) || null;
}

function sessionCookie(
  value,
  maxAge = 60 * 60 * 24 * 30
) {
  return [
    `mifacu_sid=${value}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${maxAge}`,
    ...(SESSION_COOKIE_SECURE ? ['Secure'] : [])
  ].join('; ');
}

function sendJson(
  res,
  status,
  body,
  headers = {}
) {
  const payload = JSON.stringify(body);

  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...headers
  });

  res.end(payload);
}

function sendText(
  res,
  status,
  body,
  contentType = 'text/plain; charset=utf-8'
) {
  res.writeHead(status, {
    'content-type': contentType,
    'cache-control': 'no-store'
  });

  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;

    if (size > MAX_BODY_BYTES) {
      throw Object.assign(
        new Error('Payload demasiado grande'),
        { statusCode: 413 }
      );
    }

    chunks.push(chunk);
  }

  return chunks.length
    ? JSON.parse(
        Buffer.concat(chunks).toString('utf8')
      )
    : {};
}

function validState(value) {
  return Boolean(
    value &&
    typeof value === 'object' &&
    Array.isArray(value.subjects) &&
    Array.isArray(value.events) &&
    Array.isArray(value.notes) &&
    (
      !value.partials ||
      Array.isArray(value.partials)
    ) &&
    Array.isArray(value.studyPlans) &&
    (
      !value.settings ||
      typeof value.settings === 'object'
    ) &&
    (
      !value.career ||
      typeof value.career === 'object'
    )
  );
}

function careerForShare(career = {}) {
  return {
    name: career.name || career.careerName || '',
    institution: career.institution || career.universityName || '',
    facultyName: career.facultyName || '',
    periodLabel: career.periodLabel || '',
    periodType: career.periodType || ''
  };
}

const SHARE_DURATION_DAYS = new Set([7, 30, 90]);

function shareIsActive(share, now = Date.now()) {
  if (!share?.expiresAt) return true;

  const expiresAt = Date.parse(share.expiresAt);
  return Number.isFinite(expiresAt) && expiresAt > now;
}

function sharedPayload(state, share) {
  const study = state.studyPlans?.find(
    (item) => item.id === share.studyId
  );

  if (!study) {
    return null;
  }

  const career = careerForShare(study.career);

  if (share.kind === 'material') {
    const note = (study.notes || []).find(
      (item) => item?.id === share.noteId
    );

    if (!note) return null;

    const subject = (study.subjects || []).find(
      (item) => item?.id === note.subjectId
    );

    return {
      kind: 'material',
      title: note.title || note.fileName || 'Material compartido',
      career,
      subjectName: subject?.name || 'Sin materia',
      folder: note.folder || '',
      tags: Array.isArray(note.tags) ? note.tags : [],
      body: note.body || '',
      noteType: note.type || 'text',
      fileName: note.fileName || '',
      fileType: note.fileType || '',
      hasFile: Boolean(note.fileData || note.storagePath)
    };
  }

  if (share.kind === 'plan') {
    return {
      kind: 'plan',
      title: study.title || career.name || 'Plan de estudios',
      career,
      subjects: (study.subjects || []).map((subject) => ({
        name: subject.name || 'Materia sin nombre',
        code: subject.code || '',
        teacher: subject.teacher || '',
        year: subject.year || '',
        term: subject.term || ''
      }))
    };
  }

  const subjectsById = new Map(
    (study.subjects || []).map((subject) => [subject.id, subject.name])
  );

  return {
    kind: 'schedule',
    title: study.title || career.name || 'Horario semanal',
    career,
    schedule: (study.schedule || []).map((item) => ({
      day: Number(item.day || 0),
      start: item.start || '',
      end: item.end || '',
      title: subjectsById.get(item.subjectId) || item.title || 'Clase',
      teacher: item.teacher || '',
      room: item.room || ''
    }))
  };
}

function findSharedMaterial(token) {
  for (const [userId, currentState] of Object.entries(userStates)) {
    if (userId === '__legacy__') continue;

    const state = normalizeState(currentState);
    for (const study of state.studyPlans || []) {
      const share = Array.isArray(study.shares)
        ? study.shares.find(
            (item) =>
              item?.token === token &&
              item.kind === 'material' &&
              shareIsActive(item)
          )
        : null;

      if (!share) continue;

      const note = (study.notes || []).find(
        (item) => item?.id === share.noteId
      );

      if (!note) continue;
      if (
        note.storagePath &&
        !String(note.storagePath).startsWith(`${userId}/`)
      ) continue;

      return { userId, note };
    }
  }

  return null;
}

function findPublicShare(token) {
  for (const [userId, currentState] of Object.entries(userStates)) {
    if (userId === '__legacy__') {
      continue;
    }

    const state = normalizeState(currentState);
    for (const study of state.studyPlans || []) {
      const share = Array.isArray(study.shares)
        ? study.shares.find((item) => item?.token === token)
        : null;

      if (
        !share ||
        !shareIsActive(share) ||
        !['plan', 'schedule', 'material'].includes(share.kind)
      ) continue;

      const payload = sharedPayload(state, share);

      if (payload) {
        return {
          ...payload,
          createdAt: share.createdAt || '',
          expiresAt: share.expiresAt || ''
        };
      }
    }
  }

  return null;
}

function safeFrontendPath(urlPath) {
  const requested =
    urlPath === '/'
      ? 'index.html'
      : decodeURIComponent(urlPath.slice(1));

  const resolved = path.resolve(
    FRONTEND_DIR,
    requested
  );

  return (
    resolved === FRONTEND_DIR ||
    resolved.startsWith(`${FRONTEND_DIR}${path.sep}`)
  )
    ? resolved
    : null;
}

async function serveStatic(res, pathname) {
  const filePath = safeFrontendPath(pathname);

  if (!filePath) {
    return sendText(res, 403, 'Forbidden');
  }

  try {
    const data = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();

    const types = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.webmanifest': 'application/manifest+json; charset=utf-8',
      '.json': 'application/json; charset=utf-8'
    };

    res.writeHead(200, {
      'content-type':
        types[ext] ||
        'application/octet-stream',
      'cache-control': 'no-cache'
    });

    res.end(data);
  } catch (error) {
    return sendText(
      res,
      error.code === 'ENOENT' ? 404 : 500,
      error.code === 'ENOENT'
        ? 'Not found'
        : 'Could not read file'
    );
  }
}

function requireUser(req, res) {
  const user = currentUser(req);

  if (!user) {
    sendJson(res, 401, {
      error: 'Necesitás iniciar sesión.'
    });

    return null;
  }

  return user;
}

const server = http.createServer(
  async (req, res) => {
    try {
      const url = new URL(
        req.url,
        `http://${req.headers.host || 'localhost'}`
      );

      if (req.method === 'OPTIONS') {
        return sendJson(res, 204, {});
      }

      if (
        url.pathname === '/api/health' &&
        req.method === 'GET'
      ) {
        return sendJson(res, 200, {
          ok: true,
          service: 'mifacu-api',
          storage: SUPABASE_CONFIGURED ? 'supabase' : 'local',
          push: PUSH_CONFIGURED ? 'configured' : 'disabled'
        });
      }

      if (
        url.pathname === '/api/auth/status' &&
        req.method === 'GET'
      ) {
        const user = currentUser(req);

        return sendJson(res, 200, {
          authenticated: Boolean(user),
          setupRequired: users.length === 0,
          user: safeUser(user)
        });
      }

      if (
        url.pathname === '/api/push/config' &&
        req.method === 'GET'
      ) {
        const user = requireUser(req, res);
        if (!user) return;

        return sendJson(res, 200, {
          enabled: PUSH_CONFIGURED,
          publicKey: PUSH_CONFIGURED ? VAPID_PUBLIC_KEY : '',
          timeZone: PUSH_TIME_ZONE,
          deliveryHour: PUSH_DELIVERY_HOUR
        });
      }

      if (
        url.pathname === '/api/push/subscriptions' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);
        if (!user) return;

        if (!PUSH_CONFIGURED) {
          return sendJson(res, 503, {
            error: 'Web Push todavía no está configurado en el servidor.'
          });
        }

        const body = await readBody(req);
        const record = await registerPushSubscription(
          user.id,
          body.subscription || body
        );

        if (!record) {
          return sendJson(res, 400, {
            error: 'La suscripción no es válida o el proveedor Push no es compatible.'
          });
        }

        return sendJson(res, 201, { subscribed: true });
      }

      if (
        url.pathname === '/api/push/subscriptions' &&
        req.method === 'DELETE'
      ) {
        const user = requireUser(req, res);
        if (!user) return;

        const body = await readBody(req);
        const endpoint = String(body.endpoint || '').trim();
        const owned = pushSubscriptions.some(
          (item) => item.userId === user.id && item.endpoint === endpoint
        );

        if (owned) {
          await removePushSubscriptions([endpoint]);
        }

        return sendJson(res, 200, { subscribed: false });
      }

      if (
        url.pathname === '/api/push/test' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);
        if (!user) return;

        if (!PUSH_CONFIGURED) {
          return sendJson(res, 503, {
            error: 'Web Push todavía no está configurado en el servidor.'
          });
        }

        const body = await readBody(req);
        const endpoint = String(body.endpoint || '').trim();
        const record = pushSubscriptions.find(
          (item) => item.userId === user.id && item.endpoint === endpoint
        );

        if (!record) {
          return sendJson(res, 404, {
            error: 'Este dispositivo no tiene una suscripción activa.'
          });
        }

        const delivered = await sendPushMessage(record, {
          ...genericPushPayload(pushToday()),
          body: 'Las notificaciones de MiFacu están activadas.',
          tag: 'mifacu-prueba'
        });

        if (!delivered) {
          return sendJson(res, 502, {
            error: 'El proveedor Push no pudo entregar el aviso de prueba.'
          });
        }

        return sendJson(res, 200, { delivered: true });
      }

      if (
        url.pathname === '/api/auth/register' &&
        req.method === 'POST'
      ) {
        const body = await readBody(req);

        const email = String(
          body.email || ''
        ).trim().toLowerCase();

        const password = String(
          body.password || ''
        );

        const name = String(
          body.name || ''
        ).trim();

        if (
          !email ||
          !email.includes('@') ||
          password.length < 8 ||
          !name
        ) {
          return sendJson(res, 400, {
            error:
              'Completá nombre, email y una contraseña de al menos 8 caracteres.'
          });
        }

        if (
          users.some(
            (user) => user.email === email
          )
        ) {
          return sendJson(res, 409, {
            error:
              'Ese email ya está registrado.'
          });
        }

        const user = {
          id: randomUUID(),
          email,
          name,
          passwordHash: hashPassword(password),
          avatarData: '',
          createdAt: new Date().toISOString()
        };

        users.push(user);

        stateFor(user.id);

        delete userStates.__legacy__;

        await Promise.all([
          saveUsers(),
          saveStates()
        ]);

        const sid = createSession(user.id);

        return sendJson(
          res,
          201,
          {
            user: safeUser(user)
          },
          {
            'set-cookie': sessionCookie(sid)
          }
        );
      }

      if (
        url.pathname === '/api/auth/login' &&
        req.method === 'POST'
      ) {
        const body = await readBody(req);

        const user = users.find(
          (candidate) =>
            candidate.email === String(
              body.email || ''
            ).trim().toLowerCase()
        );

        if (
          !user ||
          !verifyPassword(
            String(body.password || ''),
            user.passwordHash
          )
        ) {
          return sendJson(res, 401, {
            error:
              'Email o contraseña incorrectos.'
          });
        }

        const sid = createSession(user.id);

        return sendJson(
          res,
          200,
          {
            user: safeUser(user)
          },
          {
            'set-cookie': sessionCookie(sid)
          }
        );
      }

      if (
        url.pathname === '/api/auth/forgot-password' &&
        req.method === 'POST'
      ) {
        const body = await readBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const user = users.find((candidate) => candidate.email === email);

        cleanPasswordResets();

        // La respuesta es igual exista o no la cuenta para no revelar emails.
        if (user) {
          const token = randomBytes(32).toString('base64url');
          passwordResets.push({
            tokenHash: resetTokenHash(token),
            userId: user.id,
            expiresAt: Date.now() + 30 * 60 * 1000
          });
          await savePasswordResets();
          const requestBaseUrl = APP_URL || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host || 'localhost:3030'}`;
          const delivery = await sendPasswordResetEmail({
            email,
            token,
            baseUrl: requestBaseUrl
          });

          return sendJson(res, 200, {
            ok: true,
            delivered: delivery.delivered,
            ...(!delivery.delivered && !IS_PRODUCTION
              ? { developmentResetUrl: delivery.resetUrl }
              : {})
          });
        }

        return sendJson(res, 200, { ok: true, delivered: false });
      }

      if (
        url.pathname === '/api/auth/reset-password' &&
        req.method === 'POST'
      ) {
        const body = await readBody(req);
        const token = String(body.token || '');
        const password = String(body.password || '');

        if (password.length < 8) {
          return sendJson(res, 400, {
            error: 'La contraseña debe tener al menos 8 caracteres.'
          });
        }

        cleanPasswordResets();
        const reset = passwordResets.find(
          (item) => item.tokenHash === resetTokenHash(token)
        );

        if (!reset || reset.expiresAt <= Date.now()) {
          return sendJson(res, 400, {
            error: 'El enlace de recuperación venció o ya fue utilizado.'
          });
        }

        const user = users.find((candidate) => candidate.id === reset.userId);

        if (!user) {
          return sendJson(res, 400, {
            error: 'No se encontró la cuenta.'
          });
        }

        user.passwordHash = hashPassword(password);
        reset.usedAt = new Date().toISOString();
        await Promise.all([saveUsers(), savePasswordResets()]);
        passwordResets = passwordResets.filter((item) => item !== reset);

        for (const [sid, session] of sessions.entries()) {
          if (session.userId === user.id) sessions.delete(sid);
        }

        return sendJson(res, 200, { ok: true });
      }

      if (
        url.pathname === '/api/auth/logout' &&
        req.method === 'POST'
      ) {
        const sid = cookieValue(req, 'mifacu_sid') || '';
        sessions.delete(sid);
        if (sid) revokedSessions.add(sid);

        return sendJson(
          res,
          200,
          { ok: true },
          {
            'set-cookie': sessionCookie('', 0)
          }
        );
      }

      if (
        url.pathname === '/api/me' &&
        req.method === 'GET'
      ) {
        const user = requireUser(req, res);

        return user
          ? sendJson(res, 200, {
              user: safeUser(user)
            })
          : undefined;
      }

      if (
        url.pathname === '/api/profile' &&
        req.method === 'PUT'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const body = await readBody(req);

        const name = String(
          body.name || ''
        ).trim();

        const avatarData = String(
          body.avatarData || ''
        );

        if (!name) {
          return sendJson(res, 400, {
            error:
              'El nombre no puede estar vacío.'
          });
        }

        if (
          Buffer.byteLength(
            avatarData,
            'utf8'
          ) > MAX_AVATAR_BYTES * 1.4
        ) {
          return sendJson(res, 413, {
            error:
              'La foto supera el tamaño permitido.'
          });
        }

        user.name = name;
        user.avatarData = avatarData;

        await saveUsers();

        return sendJson(res, 200, {
          user: safeUser(user)
        });
      }

      if (
        url.pathname === '/api/state' &&
        req.method === 'GET'
      ) {
        const user = requireUser(req, res);

        return user
          ? sendJson(
              res,
              200,
              clone(stateFor(user.id))
            )
          : undefined;
      }

      if (
        url.pathname === '/api/assistant' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const body = await readBody(req);
        const action = String(body.action || '').trim();
        const title = String(body.title || '').trim().slice(0, 240);
        const text = String(body.text || '').trim();

        if (!ASSISTANT_ACTIONS.has(action)) {
          return sendJson(res, 400, {
            error: 'Elegí una acción válida para el asistente.'
          });
        }

        if (!text) {
          return sendJson(res, 400, {
            error: 'Seleccioná un apunte que tenga contenido.'
          });
        }

        if (text.length > 60000) {
          return sendJson(res, 413, {
            error: 'El apunte es demasiado largo. Probá con una parte más breve.'
          });
        }

        const output = await runAssistant({ action, title, text });

        return sendJson(res, 200, {
          action,
          output
        });
      }

      if (
        url.pathname === '/api/state' &&
        req.method === 'PUT'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const candidate = await readBody(req);

        if (!validState(candidate)) {
          return sendJson(res, 400, {
            error:
              'La estructura de datos no es válida.'
          });
        }

        userStates[user.id] = normalizeState({
          ...stateFor(user.id),
          ...candidate,
          updatedAt: new Date().toISOString()
        });

        await saveStates();

        return sendJson(
          res,
          200,
          clone(userStates[user.id])
        );
      }

      if (
        url.pathname === '/api/material/upload' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const body = await readBody(req);
        const fileData = String(body.fileData || '');
        const fileName = String(body.fileName || 'archivo');
        const fileType = String(body.fileType || 'application/octet-stream');

        if (!fileData) {
          return sendJson(res, 400, {
            error: 'No se recibió ningún archivo.'
          });
        }

        let uploaded = null;

        try {
          uploaded = await uploadStorageObject({
            userId: user.id,
            fileData,
            fileName,
            fileType
          });
        } catch (error) {
          console.warn(
            'No se pudo guardar el archivo en Supabase Storage; se usará el respaldo compatible.',
            error.message
          );
        }

        return sendJson(res, 201, {
          storageEnabled: Boolean(uploaded),
          ...(uploaded || {
            storagePath: '',
            fileName,
            fileType,
            fileSize: bufferFromDataUrl(fileData)?.length || 0
          })
        });
      }

      if (
        url.pathname.startsWith('/api/material/') &&
        req.method === 'GET'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const materialId = decodeURIComponent(
          url.pathname.slice('/api/material/'.length)
        );
        const current = stateFor(user.id);
        const note = (current.notes || []).find(
          (item) => item?.id === materialId
        );

        if (!note) {
          return sendJson(res, 404, {
            error: 'No se encontró el material.'
          });
        }

        let file = null;

        if (note.storagePath) {
          if (!String(note.storagePath).startsWith(`${user.id}/`)) {
            return sendJson(res, 403, {
              error: 'No tenés permiso para acceder a este archivo.'
            });
          }

          file = await storageFileResponse(note.storagePath);
        } else if (note.fileData) {
          const buffer = bufferFromDataUrl(note.fileData);
          file = buffer
            ? {
                buffer,
                contentType: note.fileType || 'application/octet-stream'
              }
            : null;
        }

        if (!file) {
          return sendJson(res, 404, {
            error: 'No se encontró el archivo.'
          });
        }

        res.writeHead(200, fileDownloadHeaders(file, note.fileName));
        res.end(file.buffer);
        return;
      }

      if (
        url.pathname.startsWith('/api/material/') &&
        req.method === 'DELETE'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const materialId = decodeURIComponent(
          url.pathname.slice('/api/material/'.length)
        );
        const current = stateFor(user.id);
        const material = (current.notes || []).find(
          (note) => note?.id === materialId
        );

        if (!material) {
          return sendJson(res, 404, {
            error: 'No se encontró el material.'
          });
        }

        userStates[user.id] = normalizeState({
          ...current,
          notes: (current.notes || []).filter(
            (note) => note?.id !== materialId
          ),
          studyPlans: (current.studyPlans || []).map((study) => ({
            ...study,
            notes: (study.notes || []).filter(
              (note) => note?.id !== materialId
            )
          })),
          updatedAt: new Date().toISOString()
        });

        await saveStates();

        await deleteStorageObject(material.storagePath);

        return sendJson(
          res,
          200,
          clone(userStates[user.id])
        );
      }

      if (
        url.pathname === '/api/material/docx/read' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const body = await readBody(req);
        const fileBuffer = bufferFromDataUrl(body.fileData);

        if (!fileBuffer) {
          return sendJson(res, 400, {
            error: 'No se encontró el archivo de Word.'
          });
        }

        const result = await mammoth.extractRawText({ buffer: fileBuffer });

        return sendJson(res, 200, {
          text: result.value || ''
        });
      }

      if (
        url.pathname === '/api/material/docx/write' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const body = await readBody(req);
        const text = String(body.text || '');
        const paragraphs = text.split(/\r?\n/).map(
          (line) => new Paragraph({
            children: [new TextRun({ text: line })]
          })
        );

        const document = new Document({
          sections: [{ children: paragraphs.length ? paragraphs : [new Paragraph('')] }]
        });
        const fileBuffer = await Packer.toBuffer(document);

        return sendJson(res, 200, {
          fileData: `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${fileBuffer.toString('base64')}`
        });
      }

      if (
        url.pathname === '/api/reset' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        userStates[user.id] =
          clone(initialState);

        await saveStates();

        return sendJson(
          res,
          200,
          clone(userStates[user.id])
        );
      }

      if (
        /^\/api\/share\/[^/]+\/file$/.test(url.pathname) &&
        req.method === 'GET'
      ) {
        const token = decodeURIComponent(
          url.pathname.slice('/api/share/'.length, -'/file'.length)
        );
        const shared = findSharedMaterial(token);

        if (!shared) {
          return sendJson(res, 404, {
            error: 'El archivo compartido no existe o ya no está disponible.'
          });
        }

        const note = shared.note;
        let file = null;

        if (note.storagePath) {
          file = await storageFileResponse(note.storagePath);
        } else if (note.fileData) {
          const buffer = bufferFromDataUrl(note.fileData);
          file = buffer
            ? {
                buffer,
                contentType: note.fileType || 'application/octet-stream'
              }
            : null;
        }

        if (!file) {
          return sendJson(res, 404, {
            error: 'El archivo compartido no está disponible.'
          });
        }

        res.writeHead(200, fileDownloadHeaders(file, note.fileName));
        res.end(file.buffer);
        return;
      }

      if (
        url.pathname.startsWith('/api/share/') &&
        req.method === 'GET'
      ) {
        const token = decodeURIComponent(
          url.pathname.slice('/api/share/'.length)
        );
        const shared = findPublicShare(token);

        if (!shared) {
          return sendJson(res, 404, {
            error: 'El enlace compartido no existe o ya no está disponible.'
          });
        }

        return sendJson(res, 200, shared);
      }

      if (
        /^\/api\/share\/[^/]+$/.test(url.pathname) &&
        req.method === 'DELETE'
      ) {
        const user = requireUser(req, res);
        if (!user) return;

        const token = decodeURIComponent(
          url.pathname.slice('/api/share/'.length)
        );
        const currentState = stateFor(user.id);
        let revoked = false;

        for (const study of currentState.studyPlans || []) {
          const previous = Array.isArray(study.shares) ? study.shares : [];
          const next = previous.filter((share) => share?.token !== token);

          if (next.length !== previous.length) revoked = true;
          study.shares = next;
        }

        if (!revoked) {
          return sendJson(res, 404, {
            error: 'No se encontr? ese enlace en tu cuenta.'
          });
        }

        userStates[user.id] = normalizeState(currentState);
        await saveStates();
        return sendJson(res, 200, { revoked: true });
      }

      if (
        url.pathname === '/api/share' &&
        req.method === 'POST'
      ) {
        const user = requireUser(req, res);

        if (!user) return;

        const body = await readBody(req);
        const kind = String(body.kind || '');
        const durationDays = Number(body.durationDays || 30);

        if (!['plan', 'schedule', 'material'].includes(kind)) {
          return sendJson(res, 400, {
            error: 'Elegí si querés compartir el plan, el horario o un material.'
          });
        }

        if (!Number.isInteger(durationDays) || !SHARE_DURATION_DAYS.has(durationDays)) {
          return sendJson(res, 400, {
            error: 'Eleg\u00ed una vigencia v\u00e1lida para el enlace.'
          });
        }

        const currentState = stateFor(user.id);
        const study = currentState.studyPlans?.find(
          (item) => item.id === body.studyId
        ) || currentState.studyPlans?.find(
          (item) => item.id === currentState.activeStudyId
        );

        if (!study) {
          return sendJson(res, 400, {
            error: 'No hay un estudio disponible para compartir.'
          });
        }

        const noteId = String(body.noteId || '');
        const note = kind === 'material'
          ? (study.notes || []).find((item) => item?.id === noteId)
          : null;

        if (kind === 'material' && !note) {
          return sendJson(res, 400, {
            error: 'No se encontró el material para compartir.'
          });
        }

        const share = {
          token: randomBytes(24).toString('base64url'),
          kind,
          studyId: study.id,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(
            Date.now() + durationDays * 24 * 60 * 60 * 1000
          ).toISOString(),
          ...(kind === 'material' ? { noteId } : {})
        };

        study.shares = Array.isArray(study.shares)
          ? study.shares.filter((item) => item?.token)
          : [];
        study.shares.unshift(share);
        study.shares = study.shares.slice(0, 20);

        userStates[user.id] = normalizeState(currentState);
        await saveStates();

        return sendJson(res, 201, {
          token: share.token,
          kind: share.kind,
          path: `/shared/${share.token}`,
          expiresAt: share.expiresAt,
          share: clone(share)
        });

      }

      if (url.pathname.startsWith('/api/')) {
        return sendJson(res, 404, {
          error: 'Endpoint no encontrado.'
        });
      }

      if (url.pathname.startsWith('/shared/')) {
        return serveStatic(res, '/');
      }

      return serveStatic(res, url.pathname);
    } catch (error) {
      console.error(error);

      return sendJson(
        res,
        error.statusCode || 500,
        {
          error:
            error.message ||
            'Error interno del servidor.'
        }
      );
    }
  }
);

await loadStores();
await ensureStorageBucket();
startPushScheduler();

server.listen(PORT, HOST, () => {
  console.log(
    `MiFacu listo en http://${HOST}:${PORT} · almacenamiento: ${
      STORAGE_CONFIGURED ? 'Supabase + Storage' : SUPABASE_CONFIGURED ? 'Supabase' : 'local'
    }`
  );
});
