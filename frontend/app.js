const STATUS = {
  pending: { label: 'Pendiente', color: '#d9d9d9' },
  current: { label: 'Cursando', color: '#b8b8b8' },
  pendingFinal: { label: 'Pendiente de final', color: '#929292' },
  promoted: { label: 'Promocionada', color: '#6f6f6f' },
  approvedFinal: { label: 'Aprobada por final', color: '#4a4a4a' },
  retake: { label: 'Recursar', color: '#242424' }
};

const CALENDAR_CATEGORIES = {
  parcial: { label: 'Parciales', color: '#e4572e' },
  final: { label: 'Finales', color: '#8f2d56' },
  entrega: { label: 'Entregas', color: '#2f6fed' },
  otro: { label: 'Otros', color: '#2a9d8f' }
};

const defaultCalendarColors = () =>
  Object.fromEntries(
    Object.entries(CALENDAR_CATEGORIES).map(
      ([key, category]) => [key, category.color]
    )
  );

const PERIOD_TYPES = [
  ['cuatrimestre', 'Cuatrimestre'],
  ['semestre', 'Semestre'],
  ['año', 'Año'],
  ['ciclo', 'Ciclo'],
  ['rotación', 'Rotación'],
  ['curso', 'Curso'],
  ['personalizado', 'Personalizado']
];

function defaultStatusDefinitions() {
  return Object.entries(STATUS).map(
    ([id, status]) => ({
      id,
      label: status.label,
      color: status.color,
      system: true
    })
  );
}

const GRAYS = [
  '#f0f0f0',
  '#d9d9d9',
  '#b8b8b8',
  '#929292',
  '#6f6f6f',
  '#4a4a4a',
  '#242424'
];

const OTHER = '__other__';

const PARTIAL_TYPES = [
  ['partial1', 'Parcial 1'],
  ['partial2', 'Parcial 2'],
  ['recovery1', 'Recuperatorio 1'],
  ['recovery2', 'Recuperatorio 2'],
  ['flotante', 'Flotante'],
  ['tp', 'Entrega de TP'],
  ['oral', 'Oral'],
  ['other', 'Otra evaluación']
];

const COURSEWORK_TYPES = new Set(['tp', 'oral']);

const ACADEMIC_CATALOG = [
  {
    id: 'uba',
    name: 'Universidad de Buenos Aires',
    faculties: [
      {
        id: 'uba-medicina',
        name: 'Facultad de Medicina',
        careers: [
          'Medicina',
          'Licenciatura en Enfermería',
          'Licenciatura en Nutrición',
          'Kinesiología y Fisiatría'
        ]
      },
      {
        id: 'uba-derecho',
        name: 'Facultad de Derecho',
        careers: ['Abogacía', 'Traductorado Público']
      },
      {
        id: 'uba-exactas',
        name: 'Facultad de Ciencias Exactas y Naturales',
        careers: [
          'Licenciatura en Ciencias de la Computación',
          'Licenciatura en Matemática',
          'Licenciatura en Física',
          'Licenciatura en Química',
          'Licenciatura en Biología'
        ]
      },
      {
        id: 'uba-ingenieria',
        name: 'Facultad de Ingeniería',
        careers: [
          'Ingeniería Civil',
          'Ingeniería Industrial',
          'Ingeniería Informática',
          'Ingeniería Electrónica'
        ]
      },
      {
        id: 'uba-economicas',
        name: 'Facultad de Ciencias Económicas',
        careers: [
          'Contador Público',
          'Licenciatura en Administración',
          'Licenciatura en Economía'
        ]
      }
    ]
  },
  {
    id: 'unlp',
    name: 'Universidad Nacional de La Plata',
    faculties: [
      {
        id: 'unlp-medicina',
        name: 'Facultad de Ciencias Médicas',
        careers: [
          'Medicina',
          'Licenciatura en Nutrición',
          'Licenciatura en Obstetricia'
        ]
      },
      {
        id: 'unlp-informatica',
        name: 'Facultad de Informática',
        careers: [
          'Licenciatura en Informática',
          'Licenciatura en Sistemas',
          'Analista Programador Universitario'
        ]
      },
      {
        id: 'unlp-ingenieria',
        name: 'Facultad de Ingeniería',
        careers: [
          'Ingeniería Industrial',
          'Ingeniería Civil',
          'Ingeniería Electrónica'
        ]
      }
    ]
  },
  {
    id: 'unc',
    name: 'Universidad Nacional de Córdoba',
    faculties: [
      {
        id: 'unc-medicina',
        name: 'Facultad de Ciencias Médicas',
        careers: [
          'Medicina',
          'Licenciatura en Enfermería',
          'Licenciatura en Nutrición'
        ]
      },
      {
        id: 'unc-derecho',
        name: 'Facultad de Derecho',
        careers: ['Abogacía', 'Notariado']
      },
      {
        id: 'unc-exactas',
        name: 'Facultad de Ciencias Exactas, Físicas y Naturales',
        careers: [
          'Ingeniería Civil',
          'Ingeniería Electrónica',
          'Ingeniería en Computación',
          'Ingeniería Industrial'
        ]
      }
    ]
  },
  {
    id: 'unr',
    name: 'Universidad Nacional de Rosario',
    faculties: [
      {
        id: 'unr-medicas',
        name: 'Facultad de Ciencias Médicas',
        careers: [
          'Medicina',
          'Licenciatura en Enfermería',
          'Fonoaudiología'
        ]
      },
      {
        id: 'unr-derecho',
        name: 'Facultad de Derecho',
        careers: ['Abogacía', 'Notariado']
      }
    ]
  },
  {
    id: 'utn',
    name: 'Universidad Tecnológica Nacional',
    faculties: [
      {
        id: 'utn-regional',
        name: 'Facultad Regional',
        careers: [
          'Ingeniería en Sistemas de Información',
          'Ingeniería Industrial',
          'Ingeniería Civil',
          'Ingeniería Electrónica',
          'Ingeniería Mecánica'
        ]
      }
    ]
  }
];

let state = null;
let user = null;
let authMode = 'register';
let editingSubjectId = null;
let editingStudyId = null;
let editingProjectId = null;
let editingScheduleId = null;
let editingNoteId = null;
let notificationTimer = null;
let pushConfig = null;
let pushSubscriptionActive = false;
let pushStatusLoading = false;
let pushStatusError = '';
let sharedPayloadForImport = null;
let shareDraft = null;
let pomodoroTimer = null;
let pomodoroAudioContext = null;
let deferredInstallPrompt = null;
const pomodoroRuntime = {
  phase: 'study',
  seconds: 25 * 60,
  cycle: 1,
  running: false,
  totalSeconds: null,
  elapsedSeconds: 0
};

const PAGE_NAMES = new Set([
  'dashboard',
  'plan',
  'calendar',
  'pomodoro',
  'partials',
  'schedule',
  'notes',
  'assistant',
  'projects',
  'stats',
  'settings',
  'profile'
]);

const WEEK_DAYS = [
  'Lunes',
  'Martes',
  'Miercoles',
  'Jueves',
  'Viernes',
  'Sabado',
  'Domingo'
];

let calendarCursor = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1
);

let selectedCalendarDate = new Date()
  .toISOString()
  .slice(0, 10);

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[character]));

const safeExternalUrl = (value = '') => {
  const url = String(value).trim();
  return /^https?:\/\//i.test(url) ? url : '';
};

function sharedTokenFromLocation() {
  const match = window.location.pathname.match(
    /^\/shared\/([A-Za-z0-9_-]+)$/
  );

  return match?.[1] ||
    new URLSearchParams(window.location.search).get('share') ||
    '';
}

function sharedViewElement() {
  let view = $('#shared-view');

  if (!view) {
    view = document.createElement('section');
    view.id = 'shared-view';
    view.className = 'shared-view hidden';
    document.body.append(view);
  }

  return view;
}

function renderSharedError(message) {
  const view = sharedViewElement();

  $('#auth-view')?.classList.add('hidden');
  $('#app-view')?.classList.add('hidden');
  view.classList.remove('hidden');
  view.innerHTML = `
    <div class="shared-shell">
      <div class="shared-brand">
        <span class="brand-mark">MF</span>
        <strong>MiFoco</strong>
      </div>
      <section class="shared-card shared-error">
        <h1>Enlace no disponible</h1>
        <p>${escapeHtml(message)}</p>
        <a class="button" href="/">Ir a MiFoco</a>
      </section>
    </div>
  `;
}

function renderSharedView(shared) {
  const view = sharedViewElement();
  const career = shared.career || {};
  const careerLine = [
    career.institution,
    career.facultyName,
    career.name,
    career.periodLabel
  ].filter(Boolean).join(' · ');

  const subjects = Array.isArray(shared.subjects)
    ? shared.subjects
    : [];

  const schedule = Array.isArray(shared.schedule)
    ? shared.schedule
    : [];

  const sharedFileUrl = shared.hasFile && shared.token
    ? `/api/share/${encodeURIComponent(shared.token)}/file`
    : '';

  sharedPayloadForImport = shared;

  const content = shared.kind === 'plan'
    ? `
      <section class="shared-card">
        <div class="shared-card-head">
          <div>
            <p class="eyebrow">Plan de estudios</p>
            <h2>${escapeHtml(shared.title || 'Plan de estudios')}</h2>
            <p class="muted">${escapeHtml(careerLine || 'Información académica')}</p>
          </div>
          <span class="shared-badge">Solo lectura</span>
        </div>
        <div class="shared-import-actions">
          <button class="button primary" type="button" data-action="save-shared">
            Guardar en mi MiFoco
          </button>
          <small id="shared-import-status" class="muted">Solo se compartirán las materias, sin notas ni estados.</small>
        </div>
        <div class="shared-table-wrap">
          <table class="shared-table">
            <thead>
              <tr>
                <th>Materia</th>
                <th>Año</th>
                <th>Período</th>
              </tr>
            </thead>
            <tbody>
              ${subjects.length
                ? subjects.map((subject) => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(subject.name)}</strong>
                      ${subject.code ? `<small>${escapeHtml(subject.code)}</small>` : ''}
                    </td>
                    <td>${escapeHtml(subject.year || '—')}</td>
                    <td>${escapeHtml(subject.term || '—')}</td>
                  </tr>
                `).join('')
                : '<tr><td colspan="3">Todavía no hay materias cargadas.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
    `
    : shared.kind === 'material'
    ? `
      <section class="shared-card">
        <div class="shared-card-head">
          <div>
            <p class="eyebrow">Material compartido</p>
            <h2>${escapeHtml(shared.title || 'Material')}</h2>
            <p class="muted">${escapeHtml(`${shared.subjectName || 'Sin materia'}${shared.folder ? ` · ${shared.folder}` : ''}`)}</p>
          </div>
          <span class="shared-badge">Solo lectura</span>
        </div>
        <div class="shared-import-actions">
          <button class="button primary" type="button" data-action="save-shared">
            Guardar en mi MiFoco
          </button>
          <small id="shared-import-status" class="muted">Se guardará como un apunte independiente, sin datos ni notas de la otra persona.</small>
        </div>
        ${(shared.tags || []).length ? `<div class="project-tags shared-material-tags">${shared.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
        ${shared.body ? `<div class="shared-material-body">${sanitizeRichText(shared.body)}</div>` : '<p class="muted">Este material no tiene contenido editable.</p>'}
        ${sharedFileUrl ? `<a class="button shared-material-download" href="${escapeHtml(sharedFileUrl)}">Descargar archivo${shared.fileName ? `: ${escapeHtml(shared.fileName)}` : ''}</a>` : ''}
      </section>
    `
    : `
      <section class="shared-card">
        <div class="shared-card-head">
          <div>
            <p class="eyebrow">Horario semanal</p>
            <h2>${escapeHtml(shared.title || 'Horario semanal')}</h2>
            <p class="muted">${escapeHtml(careerLine || 'Información académica')}</p>
          </div>
          <span class="shared-badge">Solo lectura</span>
        </div>
        <div class="shared-import-actions">
          <button class="button primary" type="button" data-action="save-shared">
            Guardar en mi MiFoco
          </button>
          <small id="shared-import-status" class="muted">Se agregará a tu estudio activo sin borrar tus datos.</small>
        </div>
        <div class="shared-schedule">
          ${WEEK_DAYS.map((day, dayIndex) => {
            const entries = schedule
              .filter((item) => Number(item.day) === dayIndex)
              .sort((a, b) => String(a.start).localeCompare(String(b.start)));

            return `
              <article class="shared-day">
                <h3>${day}</h3>
                ${entries.length
                  ? entries.map((item) => `
                    <div class="shared-class">
                      <strong>${escapeHtml(item.title)}</strong>
                      <span>${escapeHtml(item.start || '--:--')} - ${escapeHtml(item.end || '--:--')}</span>
                      ${item.teacher ? `<small>Docente: ${escapeHtml(item.teacher)}</small>` : ''}
                      ${item.room ? `<small>Aula: ${escapeHtml(item.room)}</small>` : ''}
                    </div>
                  `).join('')
                  : '<p class="shared-empty">Sin clases</p>'}
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;

  document.title = `${shared.title || 'Compartido'} · MiFoco`;
  $('#auth-view')?.classList.add('hidden');
  $('#app-view')?.classList.add('hidden');
  view.classList.remove('hidden');
  view.innerHTML = `
    <div class="shared-shell">
      <div class="shared-brand">
        <span class="brand-mark">MF</span>
        <strong>MiFoco</strong>
      </div>
      ${content}
      <p class="shared-footnote">Este contenido fue compartido como solo lectura.${shared.expiresAt ? ` Disponible hasta el ${escapeHtml(formatShareDate(shared.expiresAt))}.` : ''}</p>
    </div>
  `;
}

async function bootShared(token) {
  const view = sharedViewElement();
  view.classList.remove('hidden');
  view.innerHTML = '<div class="shared-shell"><p class="muted">Cargando contenido compartido...</p></div>';

  try {
    const shared = await api(`/api/share/${encodeURIComponent(token)}`);
    shared.token = token;
    renderSharedView(shared);
  } catch (error) {
    renderSharedError(error.message);
  }
}

function sharedCareerValues(career = {}) {
  return {
    universityName: career.institution || '',
    institution: career.institution || '',
    facultyName: career.facultyName || '',
    careerName: career.name || '',
    name: career.name || '',
    periodLabel: career.periodLabel || 'Período',
    periodType: career.periodType || 'personalizado'
  };
}

function importedSubjectId(subject) {
  const name = String(subject?.name || '').trim().toLowerCase();
  const code = String(subject?.code || '').trim().toLowerCase();

  const existing = state.subjects.find((item) => {
    const sameCode = code && String(item.code || '').trim().toLowerCase() === code;
    const sameName = name && String(item.name || '').trim().toLowerCase() === name;
    return sameCode || sameName;
  });

  if (existing) return existing.id;

  const created = {
    id: `s-${crypto.randomUUID()}`,
    name: subject?.name || 'Materia sin nombre',
    code: subject?.code || '',
    teacher: subject?.teacher || '',
    year: Number(subject?.year) || 1,
    term: subject?.term || '',
    courseGrade: null,
    finalGrade: null,
    status: 'pending'
  };

  state.subjects.push(created);
  return created.id;
}

async function importSharedPayload(shared) {
  if (!shared || !state) return;

  ensureCareer();
  const active = activeStudy();

  if (!active) {
    throw new Error('No hay un estudio activo para guardar este contenido.');
  }

  if (shared.kind === 'plan' && needsAcademicSetup() && shared.career) {
    state.career = {
      ...state.career,
      ...sharedCareerValues(shared.career)
    };
    active.career = state.career;
    active.title = state.career.name || active.title;
  }

  if (shared.kind === 'plan') {
    (shared.subjects || []).forEach((subject) => {
      importedSubjectId({
        ...subject,
        courseGrade: null,
        finalGrade: null,
        status: 'pending'
      });
    });
  }

  if (shared.kind === 'schedule') {
    (shared.schedule || []).forEach((item) => {
      const title = String(item.title || 'Clase').trim();
      const subjectId = importedSubjectId({ name: title });
      const duplicate = state.schedule.some((entry) =>
        Number(entry.day) === Number(item.day) &&
        String(entry.start || '') === String(item.start || '') &&
        String(entry.end || '') === String(item.end || '') &&
        scheduleSubjectName(entry).toLowerCase() === title.toLowerCase()
      );

      if (!duplicate) {
        state.schedule.push({
          id: `schedule-${crypto.randomUUID()}`,
          title,
          subjectId,
          day: Number(item.day) || 0,
          start: item.start || '08:00',
          end: item.end || '10:00',
          teacher: item.teacher || '',
          room: item.room || '',
          updatedAt: new Date().toISOString()
        });
      }
    });
  }

  if (shared.kind === 'material') {
    const subjectId = shared.subjectName
      ? importedSubjectId({ name: shared.subjectName })
      : '';
    const title = String(shared.title || 'Material compartido').trim();
    const duplicate = state.notes.some((note) =>
      String(note.title || '').trim().toLowerCase() === title.toLowerCase() &&
      String(note.folder || '') === String(shared.folder || '') &&
      String(note.subjectId || '') === String(subjectId || '')
    );

    if (!duplicate) {
      let fileFields = {};

      if (shared.hasFile && shared.token) {
        const response = await fetch(
          `/api/share/${encodeURIComponent(shared.token)}/file`
        );

        if (!response.ok) {
          const errorBody = await response.json().catch(() => ({}));
          throw new Error(
            errorBody.error || 'No se pudo descargar el archivo compartido.'
          );
        }

        const blob = await response.blob();
        const fileData = await readFileAsDataUrl(blob);
        const uploaded = await uploadMaterialFile(
          fileData,
          shared.fileName || 'material-compartido',
          shared.fileType || blob.type || 'application/octet-stream'
        );

        fileFields = {
          fileData: uploaded.storagePath ? '' : fileData,
          storagePath: uploaded.storagePath || '',
          fileName: uploaded.fileName || shared.fileName || 'material-compartido',
          fileType: uploaded.fileType || shared.fileType || blob.type || 'application/octet-stream',
          fileSize: uploaded.fileSize || blob.size
        };
      }

      state.notes.unshift({
        id: `note-${crypto.randomUUID()}`,
        type: shared.noteType === 'link' ? 'link' : shared.hasFile ? 'file' : 'text',
        title,
        subjectId,
        folder: shared.folder || '',
        tags: Array.isArray(shared.tags) ? shared.tags : [],
        body: shared.body || '',
        ...fileFields,
        updatedAt: new Date().toISOString()
      });
    }
  }

  await save();
  renderAll();
}

async function saveSharedToAccount() {
  if (!sharedPayloadForImport) return;

  const auth = await api('/api/auth/status');

  if (!auth.authenticated || !state) {
    localStorage.setItem(
      'mifacu-pending-share',
      JSON.stringify(sharedPayloadForImport)
    );
    window.location.href = '/';
    return;
  }

  await importSharedPayload(sharedPayloadForImport);
  const status = $('#shared-import-status');

  if (status) {
    status.textContent = 'Guardado correctamente en tu estudio activo.';
  }
}

async function consumePendingSharedPayload() {
  const raw = localStorage.getItem('mifacu-pending-share');

  if (!raw || !state) return;

  localStorage.removeItem('mifacu-pending-share');

  try {
    const shared = JSON.parse(raw);
    await importSharedPayload(shared);
    navigate(
      shared.kind === 'schedule'
        ? 'schedule'
        : shared.kind === 'material'
        ? 'notes'
        : 'plan'
    );
  } catch (error) {
    alert(`No se pudo guardar el contenido compartido: ${error.message}`);
  }
}

async function createShare(kind) {
  const result = await api('/api/share', {
    method: 'POST',
    body: JSON.stringify({
      kind,
      studyId: state.activeStudyId
    })
  });

  const link = new URL(result.path, window.location.origin).href;
  const label = kind === 'plan'
    ? 'plan de estudios'
    : 'horario semanal';

  openDialog(
    `Compartir ${label}`,
    `
      <p class="muted">Cualquiera que tenga este enlace podrá verlo, pero no podrá modificarlo.</p>
      <div class="share-link-row">
        <input class="input" id="share-link" readonly value="${escapeHtml(link)}">
        <button class="button" type="button" data-action="copy-share-link">Copiar</button>
      </div>
      <small class="muted">Solo incluye la estructura del plan: materias, códigos, docentes, año y período. No incluye notas, estados, parciales, apuntes, proyectos ni datos de acceso.</small>
    `
  );
}

async function createMaterialShare(noteId) {
  const note = state.notes.find((item) => item.id === noteId);

  if (!note) return;

  const result = await api('/api/share', {
    method: 'POST',
    body: JSON.stringify({
      kind: 'material',
      noteId,
      studyId: state.activeStudyId
    })
  });

  const link = new URL(result.path, window.location.origin).href;

  openDialog(
    'Compartir material',
    `
      <p class="muted">Cualquiera que tenga este enlace podrá leer el material, pero no podrá modificar tu cuenta ni tus apuntes.</p>
      <div class="share-link-row">
        <input class="input" id="share-link" readonly value="${escapeHtml(link)}">
        <button class="button" type="button" data-action="copy-share-link">Copiar</button>
      </div>
      <small class="muted">Se comparte únicamente este material, su unidad, etiquetas y, si tiene, el archivo adjunto.</small>
    `
  );
}

async function copyShareLink() {
  const input = $('#share-link');

  if (!input) {
    return;
  }

  try {
    await navigator.clipboard.writeText(input.value);
  } catch {
    input.select();
    document.execCommand('copy');
  }

  const button = document.querySelector('[data-action="copy-share-link"]');

  if (button) {
    button.textContent = 'Copiado';
    setTimeout(() => {
      button.textContent = 'Copiar';
    }, 1800);
  }
}

function shareKindLabel(kind) {
  return {
    plan: 'Plan de estudios',
    schedule: 'Horario semanal',
    material: 'Material'
  }[kind] || 'Contenido';
}

function formatShareDate(value) {
  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : '';
}

function shareIsExpired(share) {
  if (!share?.expiresAt) return false;

  const expiresAt = Date.parse(share.expiresAt);
  return !Number.isFinite(expiresAt) || expiresAt <= Date.now();
}

function shareTitle(share) {
  const study = (state.studyPlans || []).find(
    (item) => item.id === share.studyId
  ) || activeStudy();

  if (share.kind === 'material') {
    return (study?.notes || []).find((note) => note.id === share.noteId)
      ?.title || 'Material eliminado';
  }

  return share.kind === 'schedule'
    ? study?.title || 'Horario semanal'
    : study?.title || study?.career?.name || 'Plan de estudios';
}

function openShareForm(kind, noteId = '') {
  const note = kind === 'material'
    ? state.notes.find((item) => item.id === noteId)
    : null;

  if (kind === 'material' && !note) return;

  shareDraft = { kind, noteId };
  const label = kind === 'material'
    ? note.title || 'material'
    : kind === 'plan'
    ? 'plan de estudios'
    : 'horario semanal';
  const privacy = kind === 'material'
    ? 'Solo se incluir\u00e1 este material, su materia, unidad, etiquetas y archivo adjunto.'
    : kind === 'plan'
    ? 'Solo se incluir\u00e1n materias, c\u00f3digos, docentes, a\u00f1o y per\u00edodo. No se comparten notas, estados, parciales, apuntes, proyectos ni datos de acceso.'
    : 'Solo se incluir\u00e1n d\u00edas, horarios, materias, docentes y aulas. No se comparten eventos, apuntes, proyectos ni datos de acceso.';

  openDialog(
    `Compartir ${label}`,
    `
      <form id="share-form">
        <p class="muted">El enlace ser\u00e1 de solo lectura y dejar\u00e1 de funcionar autom\u00e1ticamente cuando venza.</p>
        <div class="field">
          <label for="share-duration">Vigencia del enlace</label>
          <select class="select" id="share-duration">
            <option value="7">7 d\u00edas</option>
            <option value="30" selected>30 d\u00edas</option>
            <option value="90">90 d\u00edas</option>
          </select>
        </div>
        <small class="muted">${escapeHtml(privacy)}</small>
        <div class="dialog-actions">
          <button type="button" class="button" data-action="close-dialog">Cancelar</button>
          <button class="button primary">Crear enlace</button>
        </div>
      </form>
    `
  );
}

async function submitShare() {
  if (!shareDraft) return;

  const draft = shareDraft;
  const durationDays = Number($('#share-duration')?.value || 30);
  const result = await api('/api/share', {
    method: 'POST',
    body: JSON.stringify({
      kind: draft.kind,
      noteId: draft.noteId,
      studyId: state.activeStudyId,
      durationDays
    })
  });

  state.shares = [
    result.share,
    ...(Array.isArray(state.shares)
      ? state.shares.filter((share) => share?.token !== result.share.token)
      : [])
  ].slice(0, 20);

  const study = activeStudy();
  if (study) study.shares = state.shares;

  shareDraft = null;
  renderSharedLinks();

  const link = new URL(result.path, window.location.origin).href;
  const expires = formatShareDate(result.expiresAt);

  openDialog(
    'Enlace creado',
    `
      <p class="muted">Cualquier persona que tenga el enlace podr\u00e1 ver \u00fanicamente el contenido indicado hasta el ${escapeHtml(expires)}.</p>
      <div class="share-link-row">
        <input class="input" id="share-link" readonly value="${escapeHtml(link)}">
        <button class="button" type="button" data-action="copy-share-link">Copiar</button>
      </div>
      <small class="muted">Pod\u00e9s revocarlo antes desde la secci\u00f3n Compartidos.</small>
    `
  );
}

function renderSharedLinks() {
  const page = $('#page-shared');
  let container = $('#shared-links-list');

  if (!container && page) {
    const lead = page.querySelector('.lead');
    const panel = page.querySelector('.panel');

    if (lead) {
      lead.textContent = 'Administr\u00e1 los enlaces que creaste y revocalos cuando quieras.';
    }

    if (panel) {
      panel.className = 'panel';
      panel.innerHTML = `
        <div class="panel-title">
          <div>
            <h3>Enlaces creados</h3>
            <small>Los enlaces nuevos vencen autom\u00e1ticamente.</small>
          </div>
        </div>
        <div class="shared-links-list" id="shared-links-list"></div>
      `;
      container = $('#shared-links-list');
    }
  }

  if (!container || !state) return;

  const shares = Array.isArray(state.shares) ? state.shares : [];

  container.innerHTML = shares.length
    ? shares.map((share) => {
        const expired = shareIsExpired(share);
        const created = formatShareDate(share.createdAt);
        const expires = share.expiresAt
          ? formatShareDate(share.expiresAt)
          : 'sin vencimiento';

        return `
          <article class="shared-link-item ${expired ? 'is-expired' : ''}">
            <div class="shared-link-copy">
              <span class="shared-link-kind">${escapeHtml(shareKindLabel(share.kind))}</span>
              <strong>${escapeHtml(shareTitle(share))}</strong>
              <small>Creado: ${escapeHtml(created || 'sin fecha')} \u00b7 ${expired ? 'Venci\u00f3' : 'Vence'}: ${escapeHtml(expires)}</small>
            </div>
            <div class="shared-link-actions">
              ${expired ? '<span class="shared-link-status">Vencido</span>' : `
                <button class="button" type="button" data-action="copy-managed-share" data-token="${escapeHtml(share.token)}">Copiar enlace</button>
              `}
              <button class="button danger" type="button" data-action="revoke-share" data-token="${escapeHtml(share.token)}">Revocar</button>
            </div>
          </article>
        `;
      }).join('')
    : '<div class="empty">Todav\u00eda no creaste enlaces. Pod\u00e9s compartir un plan, un horario o un material desde su secci\u00f3n.</div>';
}

async function copyManagedShareLink(token, button) {
  const link = new URL(
    '/shared/' + encodeURIComponent(token),
    window.location.origin
  ).href;

  try {
    await navigator.clipboard.writeText(link);
  } catch {
    window.prompt('Copi\u00e1 este enlace:', link);
  }

  if (button) {
    const previous = button.textContent;
    button.textContent = 'Copiado';
    setTimeout(() => {
      button.textContent = previous;
    }, 1800);
  }
}

async function revokeShare(token) {
  if (!token || !window.confirm('\u00bfQuer\u00e9s revocar este enlace? Dejar\u00e1 de funcionar inmediatamente.')) {
    return;
  }

  await api('/api/share/' + encodeURIComponent(token), {
    method: 'DELETE'
  });

  state.shares = (state.shares || []).filter(
    (share) => share?.token !== token
  );

  const study = activeStudy();
  if (study) study.shares = state.shares;

  renderSharedLinks();
}

function sanitizeRichText(value = '') {
  const parser = new DOMParser();
  const documentFragment = parser.parseFromString(
    String(value),
    'text/html'
  );
  const allowedTags = new Set([
    'B', 'STRONG', 'I', 'EM', 'U', 'S', 'P',
    'BR', 'DIV', 'UL', 'OL', 'LI', 'H2', 'H3',
    'BLOCKQUOTE', 'A'
  ]);

  documentFragment.body.querySelectorAll('*').forEach((element) => {
    if (!allowedTags.has(element.tagName)) {
      element.replaceWith(
        documentFragment.createTextNode(element.textContent || '')
      );
      return;
    }

    [...element.attributes].forEach((attribute) => {
      if (element.tagName !== 'A' || attribute.name !== 'href') {
        element.removeAttribute(attribute.name);
      }
    });

    if (element.tagName === 'A') {
      const href = safeExternalUrl(element.getAttribute('href'));

      if (!href) {
        element.replaceWith(
          documentFragment.createTextNode(element.textContent || '')
        );
      } else {
        element.setAttribute('href', href);
        element.setAttribute('target', '_blank');
        element.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });

  return documentFragment.body.innerHTML;
}

function plainTextToRichText(value = '') {
  return escapeHtml(String(value || '')).replace(/\r?\n/g, '<br>');
}

function richTextToPlainText(value = '') {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(
    sanitizeRichText(value),
    'text/html'
  );

  return String(
    parsed.body.innerText || parsed.body.textContent || ''
  )
    .replace(/\u00a0/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const numberOrNull = (value) => {
  const text = String(value ?? '').trim();

  if (!text) {
    return null;
  }

  const number = Number(text);
  return Number.isFinite(number) ? number : null;
};

const subjectById = (id) =>
  state?.subjects?.find((subject) => subject.id === id);

const subjectName = (id) =>
  subjectById(id)?.name || 'Sin materia';

const displayGrade = (subject) =>
  subject.finalGrade ?? subject.courseGrade;

const approved = (subject) =>
  ['promoted', 'approvedFinal'].includes(subject.status);

const statusColor = (key) =>
  state?.career?.statuses?.find(
    (status) => status.id === key
  )?.color ||
  state?.settings?.statusColors?.[key] ||
  STATUS[key]?.color ||
  '#929292';

const calendarColor = (type) => {
  const selected =
    state?.settings?.calendarColors?.[type];

  return /^#[0-9a-f]{6}$/i.test(selected || '')
    ? selected
    : CALENDAR_CATEGORIES[type]?.color ||
      CALENDAR_CATEGORIES.otro.color;
};

const eventColor = (event) => {
  const selected = event?.color;

  return /^#[0-9a-f]{6}$/i.test(selected || '')
    ? selected
    : calendarColor(event?.type);
};

function normalizeCalendarEvents(events) {
  const usedIds = new Set();

  return (Array.isArray(events) ? events : []).map((event) => {
    let id = String(event?.id || '').trim();

    if (!id || usedIds.has(id)) {
      id = `e-${crypto.randomUUID()}`;
    }

    usedIds.add(id);

    return {
      ...(event && typeof event === 'object' ? event : {}),
      id
    };
  });
}

function normalizePartials(partials) {
  const usedIds = new Set();

  return (Array.isArray(partials) ? partials : []).map((partial) => {
    let id = String(partial?.id || '').trim();

    if (!id || usedIds.has(id)) {
      id = `partial-${crypto.randomUUID()}`;
    }

    usedIds.add(id);

    return {
      ...(partial && typeof partial === 'object' ? partial : {}),
      id
    };
  });
}

function calendarColorRows() {
  return Object.entries(CALENDAR_CATEGORIES)
    .map(
      ([key, category]) => `
        <label class="color-row calendar-color-choice">
          <span class="color-name">
            <i
              class="color-preview"
              style="background:${calendarColor(key)}"
            ></i>
            ${escapeHtml(category.label)}
          </span>
          <input
            class="calendar-color-input"
            type="color"
            value="${calendarColor(key)}"
            data-calendar-color="${key}"
            aria-label="Color para ${escapeHtml(category.label)}"
          >
        </label>
      `
    )
    .join('');
}

function ensureCalendarColorControls() {
  if ($('#calendar-page-colors')) return;

  const toolbar = document.querySelector(
    '#page-calendar .calendar-toolbar'
  );

  toolbar?.insertAdjacentHTML(
    'afterend',
    `
      <section class="calendar-color-customizer" aria-labelledby="calendar-colors-title">
        <div class="calendar-color-heading">
          <div>
            <h3 id="calendar-colors-title">Colores del calendario</h3>
            <small>Elegí libremente un color para cada categoría.</small>
          </div>
          <button
            class="button"
            type="button"
            data-action="reset-calendar-colors"
          >
            Restaurar
          </button>
        </div>
        <div id="calendar-page-colors" class="calendar-color-grid"></div>
      </section>
    `
  );
}

function statusEntries() {
  const custom = state?.career?.statuses;

  return Array.isArray(custom) && custom.length
    ? custom.map((status) => [status.id, status])
    : Object.entries(STATUS);
}

function statusInfo(key) {
  return statusEntries().find(
    ([id]) => id === key
  )?.[1] || STATUS[key] || {
    label: key,
    color: '#929292'
  };
}

const isoDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const longDate = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

const daysUntil = (date) => {
  const now = new Date();

  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  return Math.round(
    (new Date(`${date}T00:00:00`) - today) / 86400000
  );
};

function upcomingEventTime(event) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(event?.date || '')) {
    return null;
  }

  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(event?.time || '')
    ? event.time
    : '23:59';
  const value = new Date(`${event.date}T${time}:59`).getTime();

  return Number.isFinite(value) ? value : null;
}

function isUpcomingEvent(event, now = new Date()) {
  const value = upcomingEventTime(event);
  return value !== null && value >= now.getTime();
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      'content-type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));

    // Las rutas de autenticación usan 401 para credenciales inválidas.
    // Solo una ruta protegida debe cerrar la sesión del frontend.
    const isAuthRoute = String(path).startsWith('/api/auth/');

    if (response.status === 401 && !isAuthRoute) {
      user = null;
      state = null;
      showAuth('login');
      throw new Error('La sesión expiró. Volvé a iniciar sesión para continuar.');
    }

    throw new Error(body.error || `HTTP ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}

async function save() {
  syncActiveStudy();

  state = await api('/api/state', {
    method: 'PUT',
    body: JSON.stringify(state)
  });

}

function ensureCareer() {
  if (!state) {
    return;
  }

  const previous = state.career || {};

  const normalizedCareer = {
    universityId: previous.universityId || '',
    universityName:
      previous.universityName ||
      previous.institution ||
      '',
    facultyId: previous.facultyId || '',
    facultyName: previous.facultyName || '',
    careerId: previous.careerId || '',
    careerName:
      previous.careerName ||
      previous.name ||
      '',
    name:
      previous.name ||
      previous.careerName ||
      '',
    institution:
      previous.institution ||
      previous.universityName ||
      '',
    periodLabel: previous.periodLabel || 'Período',
    periodType: previous.periodType || 'personalizado',
    promotionThreshold:
      previous.promotionThreshold ?? null,
    passingMinimum:
      previous.passingMinimum ?? 4,
    finalMinimum:
      previous.finalMinimum ?? 4,
    statuses: Array.isArray(previous.statuses) && previous.statuses.length
      ? previous.statuses
      : defaultStatusDefinitions()
  };

  normalizedCareer.name =
    normalizedCareer.careerName ||
    normalizedCareer.name ||
    '';

  normalizedCareer.careerName =
    normalizedCareer.name;

  normalizedCareer.institution =
    normalizedCareer.universityName ||
    normalizedCareer.institution ||
    '';

  normalizedCareer.universityName =
    normalizedCareer.institution;

  state.settings = state.settings || {};
  state.settings.statusColors =
    state.settings.statusColors || {};
  state.settings.calendarColors = {
    ...defaultCalendarColors(),
    ...(state.settings.calendarColors || {})
  };
  state.settings.notificationReadKeys = Array.isArray(
    state.settings.notificationReadKeys
  )
    ? state.settings.notificationReadKeys
        .filter((key) => typeof key === 'string')
        .slice(-300)
    : [];
  state.settings.pomodoro = {
    studyMinutes: 25,
    breakMinutes: 5,
    totalMinutes: 0,
    studyColor: '#222222',
    breakColor: '#777777',
    ...(state.settings.pomodoro || {})
  };

  const legacySubjects = Array.isArray(state.subjects)
    ? state.subjects
    : [];

  const legacyEvents = Array.isArray(state.events)
    ? state.events
    : [];

  const legacyNotes = Array.isArray(state.notes)
    ? state.notes
    : [];

  const legacySchedule = Array.isArray(state.schedule)
    ? state.schedule
    : [];

  const legacyPartials = Array.isArray(state.partials)
    ? state.partials
    : [];

  if (!Array.isArray(state.studyPlans) || !state.studyPlans.length) {
    state.studyPlans = [
      {
        id: state.activeStudyId || 'study-primary',
        type: 'career',
        title: normalizedCareer.name,
        career: normalizedCareer,
        subjects: legacySubjects,
        events: legacyEvents,
        notes: legacyNotes,
        folders: [],
    projects: [],
    schedule: legacySchedule,
    partials: legacyPartials,
    shares: []
      }
    ];
  }

  const activeStudyIdHint = state.activeStudyId ||
    state.studyPlans[0]?.id ||
    'study-primary';

  state.studyPlans = state.studyPlans.map((study, index) => ({
    id: study?.id || `study-${index + 1}`,
    type: study?.type || 'career',
    title:
      study?.title ||
      study?.career?.name ||
      'Sin nombre',
    career: {
      ...normalizedCareer,
      ...(study?.career || {})
    },
    subjects: Array.isArray(study?.subjects)
      ? study.subjects
      : [],
    events: normalizeCalendarEvents(study?.events),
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
      ? legacySchedule
      : [],
    partials: normalizePartials(study?.partials),
    shares: Array.isArray(study?.shares)
      ? study.shares
      : []
  }));

  state.studyPlans.forEach((study) => {
    study.career.periodType =
      study.career.periodType || 'personalizado';
    study.career.periodLabel =
      study.career.periodLabel || 'Período';
    study.career.passingMinimum =
      study.career.passingMinimum ?? 4;
    study.career.finalMinimum =
      study.career.finalMinimum ?? study.career.passingMinimum;
    study.career.statuses =
      Array.isArray(study.career.statuses) && study.career.statuses.length
        ? study.career.statuses
        : defaultStatusDefinitions();
  });

  if (!state.studyPlans.some(
    (study) => study.id === state.activeStudyId
  )) {
    state.activeStudyId = state.studyPlans[0].id;
  }

  const activeStudy = state.studyPlans.find(
    (study) => study.id === state.activeStudyId
  ) || state.studyPlans[0];

  state.activeStudyId = activeStudy.id;
  state.career = activeStudy.career;
  state.subjects = activeStudy.subjects;
  state.events = activeStudy.events;
  state.notes = activeStudy.notes;
  state.folders = activeStudy.folders;
  state.projects = activeStudy.projects;
  state.schedule = activeStudy.schedule;
  state.partials = activeStudy.partials || [];
  state.shares = activeStudy.shares || [];
}

function needsAcademicSetup() {
  if (!state?.career) {
    return true;
  }

  const university = String(
    state.career.universityName ||
    state.career.institution ||
    ''
  ).trim();

  const career = String(
    state.career.careerName ||
    state.career.name ||
    ''
  ).trim();

  return !university || !career;
}

function syncActiveStudy() {
  if (!state) {
    return;
  }

  ensureCareer();

  const activeStudy = state.studyPlans.find(
    (study) => study.id === state.activeStudyId
  );

  if (!activeStudy) {
    return;
  }

  activeStudy.title =
    state.career.name ||
    state.career.careerName ||
    activeStudy.title ||
    'Sin nombre';
  activeStudy.career = state.career;
  activeStudy.subjects = state.subjects;
  activeStudy.events = state.events;
  activeStudy.notes = state.notes;
  activeStudy.folders = state.folders;
  activeStudy.projects = state.projects;
  activeStudy.schedule = state.schedule;
  activeStudy.partials = state.partials || [];
  activeStudy.shares = state.shares || [];
}

function setActiveStudyCollection(key, items) {
  state[key] = items;

  const study = state.studyPlans.find(
    (item) => item.id === state.activeStudyId
  );

  if (study) {
    study[key] = items;
  }
}

function activeStudy() {
  ensureCareer();

  return state.studyPlans.find(
    (study) => study.id === state.activeStudyId
  );
}

function studyTypeLabel(type) {
  return {
    career: 'Carrera',
    course: 'Curso',
    certification: 'Certificación',
    diploma: 'Diplomatura',
    workshop: 'Taller',
    postgraduate: 'Posgrado',
    rotation: 'Rotación'
  }[type] || 'Estudio';
}

function findUniversity(id) {
  return ACADEMIC_CATALOG.find(
    (university) => university.id === id
  );
}

function universityValue() {
  ensureCareer();

  return (
    state.career.universityId ||
    ACADEMIC_CATALOG.find(
      (university) =>
        university.name.toLowerCase() ===
        state.career.institution.toLowerCase()
    )?.id ||
    OTHER
  );
}

function facultyValue(universityId) {
  const university = findUniversity(universityId);

  return (
    university?.faculties.find(
      (faculty) =>
        faculty.id === state.career.facultyId
    )?.id ||
    university?.faculties.find(
      (faculty) =>
        faculty.name === state.career.facultyName
    )?.id ||
    OTHER
  );
}

function careerValue(universityId, facultyId) {
  const university = findUniversity(universityId);

  const faculty = university?.faculties.find(
    (item) => item.id === facultyId
  );

  return faculty?.careers.includes(
    state.career.careerName
  )
    ? state.career.careerName
    : OTHER;
}

function optionList(items, selected) {
  const options = (items || [])
    .map((item) => {
      const value =
        typeof item === 'string'
          ? item
          : item.id;

      const label =
        typeof item === 'string'
          ? item
          : item.name;

      return `
        <option value="${escapeHtml(value)}" ${
          selected === value ? 'selected' : ''
        }>
          ${escapeHtml(label)}
        </option>
      `;
    })
    .join('');

  return `${options}
    <option value="${OTHER}" ${
      selected === OTHER ? 'selected' : ''
    }>
      Otra / escribir manualmente
    </option>`;
}

function careerFormHtml(prefix) {
  ensureCareer();

  const universityId = universityValue();
  const facultyId = facultyValue(universityId);
  const careerId = careerValue(
    universityId,
    facultyId
  );

  const university = findUniversity(universityId);

  const faculty = university?.faculties.find(
    (item) => item.id === facultyId
  );

  const hasPromotion =
    state.career.promotionThreshold !== null &&
    state.career.promotionThreshold !== '';

  return `
    <div class="field full">
      <label for="${prefix}-university">
        Universidad o institución
      </label>

      <select
        class="select"
        id="${prefix}-university"
        required
      >
        ${optionList(
          ACADEMIC_CATALOG,
          universityId
        )}
      </select>
    </div>

    <div
      class="field ${
        universityId === OTHER ? '' : 'hidden'
      }"
      id="${prefix}-university-manual"
    >
      <label for="${prefix}-university-name">
        Nombre de la universidad
      </label>

      <input
        class="input"
        id="${prefix}-university-name"
        value="${escapeHtml(
          state.career.institution
        )}"
        placeholder="Escribí la universidad"
      >
    </div>

    <div class="field">
      <label for="${prefix}-faculty">
        Facultad
      </label>

      <select
        class="select"
        id="${prefix}-faculty"
      >
        ${optionList(
          university?.faculties,
          facultyId
        )}
      </select>
    </div>

    <div
      class="field ${
        facultyId === OTHER ? '' : 'hidden'
      }"
      id="${prefix}-faculty-manual"
    >
      <label for="${prefix}-faculty-name">
        Nombre de la facultad
      </label>

      <input
        class="input"
        id="${prefix}-faculty-name"
        value="${escapeHtml(
          state.career.facultyName
        )}"
        placeholder="Escribí la facultad"
      >
    </div>

    <div class="field full">
      <label for="${prefix}-career">
        Carrera
      </label>

      <select
        class="select"
        id="${prefix}-career"
        required
      >
        ${optionList(
          faculty?.careers,
          careerId
        )}
      </select>
    </div>

    <div
      class="field ${
        careerId === OTHER ? '' : 'hidden'
      }"
      id="${prefix}-career-manual"
    >
      <label for="${prefix}-career-name">
        Nombre de la carrera
      </label>

      <input
        class="input"
        id="${prefix}-career-name"
        value="${escapeHtml(
          state.career.name
        )}"
        placeholder="Escribí la carrera"
      >
    </div>

    <div class="field">
      <label for="${prefix}-period-type">
        Tipo de período
      </label>

      <select class="select" id="${prefix}-period-type">
        ${PERIOD_TYPES.map(([value, label]) => `
          <option value="${escapeHtml(value)}" ${
            state.career.periodType === value ? 'selected' : ''
          }>
            ${escapeHtml(label)}
          </option>
        `).join('')}
      </select>
    </div>

    <div class="field">
      <label for="${prefix}-period-label">
        Nombre del período
      </label>

      <input
        class="input"
        id="${prefix}-period-label"
        value="${escapeHtml(
          state.career.periodLabel
        )}"
        placeholder="Cuatrimestre, semestre, año..."
      >
    </div>

    <div class="field">
      <label for="${prefix}-promotion-enabled">
        ¿Se puede promocionar?
      </label>

      <select
        class="select"
        id="${prefix}-promotion-enabled"
      >
        <option value="yes" ${
          hasPromotion ? 'selected' : ''
        }>
          Sí
        </option>

        <option value="no" ${
          !hasPromotion ? 'selected' : ''
        }>
          No
        </option>
      </select>
    </div>

    <div class="field full">
      <label for="${prefix}-promotion-threshold">
        Nota mínima para promocionar
      </label>

      <input
        class="input"
        id="${prefix}-promotion-threshold"
        type="number"
        min="0"
        max="10"
        step="0.1"
        value="${
          state.career.promotionThreshold ?? ''
        }"
        placeholder="Ej.: 6"
        ${hasPromotion ? '' : 'disabled'}
      >
    </div>

    <div class="field">
      <label for="${prefix}-passing-minimum">
        Nota mínima para aprobar la cursada
      </label>

      <input
        class="input"
        id="${prefix}-passing-minimum"
        type="number"
        min="0"
        max="10"
        step="0.1"
        value="${state.career.passingMinimum ?? 4}"
        placeholder="Ej.: 4"
      >
    </div>

    <div class="field">
      <label for="${prefix}-final-minimum">
        Nota mínima para aprobar el final
      </label>

      <input
        class="input"
        id="${prefix}-final-minimum"
        type="number"
        min="0"
        max="10"
        step="0.1"
        value="${state.career.finalMinimum ?? 4}"
        placeholder="Ej.: 4"
      >
    </div>
  `;
}

function updateCatalogFields(prefix) {
  const university = $(
    `#${prefix}-university`
  );

  const faculty = $(`#${prefix}-faculty`);
  const career = $(`#${prefix}-career`);

  if (!university || !faculty || !career) {
    return;
  }

  const universityId = university.value;
  const previousFaculty = faculty.value;

  const facultyList =
    findUniversity(universityId)?.faculties || [];

  faculty.innerHTML = optionList(
    facultyList,
    previousFaculty
  );

  if (
    ![...faculty.options].some(
      (option) =>
        option.value === previousFaculty
    )
  ) {
    faculty.value =
      facultyList[0]?.id || OTHER;
  }

  const previousCareer = career.value;

  const careerList =
    findUniversity(universityId)
      ?.faculties.find(
        (item) => item.id === faculty.value
      )?.careers || [];

  career.innerHTML = optionList(
    careerList,
    previousCareer
  );

  if (
    ![...career.options].some(
      (option) =>
        option.value === previousCareer
    )
  ) {
    career.value = OTHER;
  }

  $(`#${prefix}-university-manual`)
    ?.classList.toggle(
      'hidden',
      universityId !== OTHER
    );

  $(`#${prefix}-faculty-manual`)
    ?.classList.toggle(
      'hidden',
      faculty.value !== OTHER
    );

  $(`#${prefix}-career-manual`)
    ?.classList.toggle(
      'hidden',
      career.value !== OTHER
    );
}

function getCareerFormValues(prefix) {
  const universityId =
    $(`#${prefix}-university`).value;

  const facultyId =
    $(`#${prefix}-faculty`).value;

  const careerId =
    $(`#${prefix}-career`).value;

  const university =
    findUniversity(universityId);

  const faculty =
    university?.faculties.find(
      (item) => item.id === facultyId
    );

  const universityName =
    universityId === OTHER
      ? $(`#${prefix}-university-name`)
          .value
          .trim()
      : university?.name || '';

  const facultyName =
    facultyId === OTHER
      ? $(`#${prefix}-faculty-name`)
          .value
          .trim()
      : faculty?.name || '';

  const careerName =
    careerId === OTHER
      ? $(`#${prefix}-career-name`)
          .value
          .trim()
      : careerId;

  return {
    universityId:
      universityId === OTHER
        ? ''
        : universityId,

    universityName,
    institution: universityName,

    facultyId:
      facultyId === OTHER
        ? ''
        : facultyId,

    facultyName,

    careerId:
      careerId === OTHER
        ? ''
        : careerId,

    careerName,
    name: careerName,

    periodType:
      $(`#${prefix}-period-type`).value,

    passingMinimum:
      numberOrNull(
        $(`#${prefix}-passing-minimum`).value
      ) ?? 4,

    finalMinimum:
      numberOrNull(
        $(`#${prefix}-final-minimum`).value
      ) ?? 4,

    periodLabel:
      $(`#${prefix}-period-label`)
        .value
        .trim() || 'Período',

    promotionThreshold:
      $(`#${prefix}-promotion-enabled`)
        .value === 'yes'
        ? numberOrNull(
            $(`#${prefix}-promotion-threshold`)
              .value
          )
        : null
  };
}

function avatarMarkup(person) {
  const initials = (
    person?.name || 'Mi perfil'
  )
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return person?.avatarData
    ? `<img src="${escapeHtml(
        person.avatarData
      )}" alt="Foto de perfil">`
    : initials;
}

function setProfileAvatar(person) {
  const avatar = $('#profile-avatar');

  if (!avatar) {
    return;
  }

  avatar.className =
    'avatar large profile-avatar-edit';

  avatar.type = 'button';
  avatar.dataset.action = 'change-photo';
  avatar.setAttribute(
    'aria-label',
    'Cambiar foto'
  );

  avatar.innerHTML = `
    ${avatarMarkup(person)}
    <span class="avatar-hover-label">
      Cambiar foto
    </span>
  `;
}

function paintIdentity() {
  if (!user) {
    return;
  }

  if ($('#welcome-name')) {
    $('#welcome-name').textContent =
      user.name || 'estudiante';
  }

  if ($('#top-profile-name')) {
    $('#top-profile-name').textContent =
      user.name || 'Mi perfil';
  }

  if ($('#top-avatar')) {
    $('#top-avatar').innerHTML =
      avatarMarkup(user);
  }

  setProfileAvatar(user);
}

function showAuth(mode = 'login') {
  authMode = mode;
  $('#auth-form').dataset.authMode = mode;

  $('#auth-view').classList.remove('hidden');
  $('#app-view').classList.add('hidden');

  $('#auth-name-field').classList.toggle(
    'hidden',
    mode === 'login'
  );

  $('#auth-password').closest('.field').classList.remove('hidden');
  $('#auth-password').required = true;

  $('#auth-name').required =
    mode === 'register';

  $('#auth-password').autocomplete =
    mode === 'register'
      ? 'new-password'
      : 'current-password';

  $('#auth-title').textContent =
    mode === 'register'
      ? 'Crear tu cuenta'
      : 'Iniciar sesión';

  $('#auth-description').textContent =
    mode === 'register'
      ? 'Guardá tu plan de estudios y accedé desde cualquiera de tus dispositivos.'
      : 'Entrá a tu espacio académico desde cualquier dispositivo.';

  $('#auth-submit').textContent =
    mode === 'register'
      ? 'Crear cuenta'
      : 'Iniciar sesión';

  $('#password-help').textContent =
    mode === 'register'
      ? 'Mínimo 8 caracteres.'
      : '';

  $('#auth-error').textContent = '';

  $$('.auth-tab').forEach((tab) => {
    tab.classList.toggle(
      'active',
      tab.dataset.authMode === mode
    );
  });
}

function showApp() {
  $('#auth-view').classList.add('hidden');
  $('#app-view').classList.remove('hidden');
  paintIdentity();
}

async function submitAuth() {
  const email =
    $('#auth-email').value.trim();

  const password =
    $('#auth-password').value;

  const payload =
    authMode === 'register'
      ? {
          name: $('#auth-name').value.trim(),
          email,
          password
        }
      : {
          email,
          password
        };

  const result = await api(
    `/api/auth/${authMode}`,
    {
      method: 'POST',
      body: JSON.stringify(payload)
    }
  );

  user = result.user;
  state = await api('/api/state');

  ensureCareer();
  resetPomodoroRuntime();
  const academicSetupRequired =
    needsAcademicSetup();
  showApp();
  ensureSchedulePage();
  navigate(
    academicSetupRequired
      ? 'profile'
      : pageFromLocation(),
    {
      updateUrl: academicSetupRequired
    }
  );
  renderAll();
  await consumePendingSharedPayload();
  await refreshPushNotificationSettings();
  checkNotifications();

  clearInterval(notificationTimer);
  notificationTimer =
    setInterval(checkNotifications, 60000);
}

async function logout() {
  clearInterval(notificationTimer);
  await disableNotifications({ quiet: true }).catch(() => {});


  await api('/api/auth/logout', {
    method: 'POST'
  });

  user = null;
  state = null;
  pushConfig = null;
  pushSubscriptionActive = false;
  pushStatusError = '';
  localStorage.removeItem('mifacu-page');
  history.replaceState(null, '', '#dashboard');
  showAuth('login');
}

function pageFromLocation() {
  const hashPage = window.location.hash
    .replace(/^#/, '')
    .trim();

  if (PAGE_NAMES.has(hashPage)) {
    return hashPage;
  }

  const savedPage = localStorage.getItem(
    'mifacu-page'
  );

  return PAGE_NAMES.has(savedPage)
    ? savedPage
    : 'dashboard';
}

function navigate(page, { updateUrl = true } = {}) {
  if (!user) {
    return;
  }

  if (!PAGE_NAMES.has(page)) {
    page = 'dashboard';
  }

  if (updateUrl) {
    localStorage.setItem('mifacu-page', page);

    if (window.location.hash !== `#${page}`) {
      window.history.pushState(
        { page },
        '',
        `#${page}`
      );
    }
  }

  $$('.page').forEach((section) => {
    section.classList.toggle(
      'active',
      section.id === `page-${page}`
    );
  });

  $$('[data-page]').forEach((button) => {
    button.classList.toggle(
      'active',
      button.dataset.page === page
    );
  });

  $('#page-title').textContent =
    {
      dashboard: 'Inicio',
      plan: 'Plan de estudios',
      calendar: 'Calendario',
      pomodoro: 'Pomodoro',
      partials: 'Parciales',
      schedule: 'Horario semanal',
      notes: 'Apuntes',
      assistant: 'Asistente de apuntes',
      projects: 'Proyectos',
      stats: 'Estadísticas',
      settings: 'Configuración',
      profile: 'Mi perfil'
    }[page] || 'MiFoco';

  renderAll();
}

window.addEventListener('popstate', () => {
  if (user) {
    navigate(pageFromLocation(), {
      updateUrl: false
    });
  }
});

window.addEventListener('hashchange', () => {
  if (user) {
    navigate(pageFromLocation(), {
      updateUrl: false
    });
  }
});

function ensureSchedulePage() {
  const content = $('.content');

  if (!content) {
    return;
  }

  if (!$('#page-schedule')) {
    content.insertAdjacentHTML(
      'beforeend',
      `
        <section class="page" id="page-schedule">
          <div class="page-head">
            <div>
              <p class="eyebrow">Organizacion</p>
              <h2>Horario semanal</h2>
              <p class="lead">Organiza tus clases por dia y horario.</p>
            </div>
            <div class="page-head-actions">
              <button class="button" data-action="share-schedule">
                Compartir horario
              </button>
              <button class="button primary" data-action="new-schedule-item">
                + Agregar clase
              </button>
            </div>
          </div>

          <section class="panel weekly-schedule-panel">
            <div class="weekly-schedule-toolbar">
              <div>
                <h3>Esta semana</h3>
                <small id="schedule-summary" class="muted"></small>
              </div>
              <span class="muted">Podes editar o quitar cada clase cuando quieras.</span>
            </div>
            <div id="weekly-schedule" class="weekly-schedule"></div>
          </section>
        </section>
      `
    );
  }

  const organizeGroup = $$('.top-menu .menu-group')[0];
  const submenu = organizeGroup?.querySelector('.submenu');

  if (submenu && !submenu.querySelector('[data-page="schedule"]')) {
    submenu.insertAdjacentHTML(
      'beforeend',
      '<button data-page="schedule">Horario semanal</button>'
    );
  }
}

function ensurePartialsPage() {
  const content = $('.content');

  if (!content) return;

  if (!$('#page-partials')) {
    content.insertAdjacentHTML('beforeend', `
      <section class="page" id="page-partials">
        <div class="page-head">
          <div>
            <p class="eyebrow">Evaluaciones</p>
            <h2>Parciales</h2>
            <p class="lead">Organizá parciales, recuperatorios, entregas y orales por materia.</p>
          </div>
          <button class="button primary" data-action="new-partial">+ Agregar parcial</button>
        </div>
        <div class="evaluation-sections">
          <section class="panel">
            <div class="panel-title">
              <div>
                <h3>Parciales y recuperatorios</h3>
                <small>Las notas más altas aparecen primero.</small>
              </div>
            </div>
            <div id="partials-list" class="partials-list"></div>
          </section>
          <section class="panel">
            <div class="panel-title">
              <div>
                <h3>Trabajos prácticos y orales</h3>
                <small>Registrá entregas, exposiciones y sus notas.</small>
              </div>
              <button class="button" data-action="new-coursework">+ Agregar TP u oral</button>
            </div>
            <div id="coursework-list" class="partials-list"></div>
          </section>
        </div>
      </section>
    `);
  }

  const organizeGroup = $$('.top-menu .menu-group')[0];
  const submenu = organizeGroup?.querySelector('.submenu');

  if (submenu && !submenu.querySelector('[data-page="partials"]')) {
    submenu.insertAdjacentHTML(
      'beforeend',
      '<button data-page="partials">Parciales</button>'
    );
  }
}

function sortedPartials(partials) {
  return [...partials].sort((a, b) => {
    const gradeA = numberOrNull(a.grade);
    const gradeB = numberOrNull(b.grade);

    if (gradeA !== null || gradeB !== null) {
      if (gradeA === null) return 1;
      if (gradeB === null) return -1;
      if (gradeA !== gradeB) return gradeB - gradeA;
    }

    return String(b.date || '').localeCompare(String(a.date || ''));
  });
}

function partialCard(partial) {
  return `
    <article class="partial-card">
      <div class="partial-card-main">
        <p class="eyebrow">${escapeHtml(partial.title || 'Evaluación')}</p>
        <h3>${escapeHtml(subjectName(partial.subjectId))}</h3>
        <div class="partial-meta">
          <span>${partial.date ? escapeHtml(longDate(partial.date)) : 'Sin fecha'}</span>
          ${partial.note ? `<span>${escapeHtml(partial.note)}</span>` : ''}
        </div>
      </div>
      <div class="partial-card-grade">
        <small>Nota</small>
        <strong>${partial.grade ?? '—'}</strong>
      </div>
      <div class="partial-card-actions">
        <button class="text-button" data-action="edit-partial" data-id="${escapeHtml(partial.id)}">Editar</button>
        <button class="text-button danger-button" data-action="delete-partial" data-id="${escapeHtml(partial.id)}">Eliminar</button>
      </div>
    </article>
  `;
}

function renderEvaluationList(list, partials, emptyMessage) {
  list.innerHTML = partials.length
    ? partials.map(partialCard).join('')
    : `<div class="empty">${escapeHtml(emptyMessage)}</div>`;
}

function renderPartials() {
  const partialsList = $('#partials-list');
  const courseworkList = $('#coursework-list');

  if (!partialsList || !courseworkList || !state) return;

  const partials = sortedPartials(
    Array.isArray(state.partials) ? state.partials : []
  );
  const coursework = partials.filter(
    (partial) => COURSEWORK_TYPES.has(partialTypeValue(partial))
  );
  const exams = partials.filter(
    (partial) => !COURSEWORK_TYPES.has(partialTypeValue(partial))
  );

  renderEvaluationList(
    partialsList,
    exams,
    'Todavía no hay parciales cargados.'
  );
  renderEvaluationList(
    courseworkList,
    coursework,
    'Todavía no hay trabajos prácticos ni orales cargados.'
  );
}

function partialTypeValue(partial = {}) {
  if (PARTIAL_TYPES.some(([value]) => value === partial.type)) {
    return partial.type;
  }

  const title = String(partial.title || '').toLowerCase();

  if (title.includes('oral')) return 'oral';
  if (title.includes('trabajo práctico') || title.includes('trabajo practico') || /\btp\b/.test(title)) return 'tp';
  if (title.includes('flotant')) return 'flotante';
  if (title.includes('recuper') && title.includes('2')) return 'recovery2';
  if (title.includes('recuper')) return 'recovery1';
  if (title.includes('tercer') || title.includes('3')) return 'other';
  if (title.includes('segund') || title.includes('2')) return 'partial2';
  if (title.includes('primer') || title.includes('1')) return 'partial1';

  return 'other';
}

function openPartialForm(id = null, defaultType = 'partial1') {
  const defaultTitle =
    PARTIAL_TYPES.find(([value]) => value === defaultType)?.[1] ||
    'Evaluación';
  const partial = id
    ? state.partials.find((item) => item.id === id)
    : {
        title: defaultTitle,
        type: defaultType,
        subjectId: '',
        date: '',
        attempt: defaultTitle,
        grade: '',
        note: ''
      };

  if (!partial) return;

  openDialog(
    id
      ? 'Editar evaluación'
      : COURSEWORK_TYPES.has(defaultType)
      ? 'Agregar trabajo u oral'
      : 'Agregar evaluación',
    `
      <form id="partial-form">
        <div class="field">
          <label for="partial-type">Tipo de evaluación</label>
          <select class="select" id="partial-type">
            ${PARTIAL_TYPES.map(([value, label]) => `
              <option value="${value}" ${partialTypeValue(partial) === value ? 'selected' : ''}>${label}</option>
            `).join('')}
          </select>
        </div>
        <div class="field ${partialTypeValue(partial) === 'other' ? '' : 'hidden'}" id="partial-custom-title-field">
          <label for="partial-title">Título personalizado</label>
          <input class="input" id="partial-title" value="${escapeHtml(partial.title || '')}" placeholder="Por ejemplo: Trabajo práctico evaluativo">
        </div>
        <div class="field">
          <label for="partial-subject">Materia</label>
          <select class="select" id="partial-subject" required>
            <option value="">Elegí una materia</option>
            ${subjectOptions(partial.subjectId || '')}
          </select>
        </div>
        <div class="field">
          <label for="partial-date">Fecha (opcional)</label>
          <input class="input" id="partial-date" type="date" value="${escapeHtml(partial.date || '')}">
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="partial-grade">Nota</label>
            <input class="input" id="partial-grade" type="number" min="0" max="10" step="0.01" value="${escapeHtml(partial.grade ?? '')}" placeholder="Todavía no cargada">
          </div>
          <div class="field">
            <label for="partial-note">Observación (opcional)</label>
            <input class="input" id="partial-note" value="${escapeHtml(partial.note || '')}" placeholder="Temas o comentarios">
          </div>
        </div>
        <div class="dialog-actions">
          <button type="button" class="button" data-action="close-dialog">Cancelar</button>
          <button class="button primary">Guardar evaluación</button>
        </div>
      </form>
    `
  );

  $('#partial-form').dataset.id = id || '';
}

async function submitPartial() {
  const gradeValue = $('#partial-grade').value.trim();
  const grade = gradeValue === '' ? null : numberOrNull(gradeValue);

  if (gradeValue !== '' && (grade === null || grade < 0 || grade > 10)) {
    throw new Error('La nota debe estar entre 0 y 10.');
  }

  const id = $('#partial-form').dataset.id;
  const type = $('#partial-type').value;
  const defaultTitle = PARTIAL_TYPES.find(([value]) => value === type)?.[1] || 'Evaluación';
  const customTitle = $('#partial-title').value.trim();

  if (type === 'other' && !customTitle) {
    throw new Error('Escribí un título para la evaluación.');
  }

  const partial = {
    id: id || `partial-${crypto.randomUUID()}`,
    type,
    title: type === 'other' ? customTitle : defaultTitle,
    subjectId: $('#partial-subject').value,
    date: $('#partial-date').value,
    attempt: defaultTitle,
    grade,
    note: $('#partial-note').value.trim()
  };

  const index = state.partials.findIndex((item) => item.id === id);

  if (index >= 0) {
    state.partials[index] = partial;
  } else {
    state.partials.unshift(partial);
  }

  await save();
  closeDialog();
  renderAll();
  navigate('partials');
}

async function deletePartial(id) {
  const normalizedId = String(id || '');
  const partial = state.partials.find(
    (item) => String(item.id) === normalizedId
  );

  if (!partial) {
    throw new Error('No se encontró el parcial que querés eliminar.');
  }

  if (!window.confirm(`¿Querés eliminar "${partial.title || 'este parcial'}"?`)) {
    return;
  }

  const previousPartials = state.partials;
  const nextPartials = state.partials.filter(
    (item) => String(item.id) !== normalizedId
  );

  setActiveStudyCollection('partials', nextPartials);

  try {
    await save();

    if (state.partials.some(
      (item) => String(item.id) === normalizedId
    )) {
      throw new Error('El servidor no confirmó la eliminación del parcial.');
    }

    renderAll();
  } catch (error) {
    setActiveStudyCollection('partials', previousPartials);
    renderAll();
    throw error;
  }
}


function ensureShareControls() {
  const pageHead = $('#page-plan .page-head');
  const newSubjectButton = pageHead?.querySelector(
    '[data-action="new-subject"]'
  );

  if (
    pageHead &&
    newSubjectButton &&
    !pageHead.querySelector('[data-action="share-plan"]')
  ) {
    const actions = document.createElement('div');
    actions.className = 'page-head-actions';

    const shareButton = document.createElement('button');
    shareButton.className = 'button';
    shareButton.dataset.action = 'share-plan';
    shareButton.textContent = 'Compartir plan';

    pageHead.append(actions);
    actions.append(shareButton, newSubjectButton);
  }
}

function scheduleSubjectName(item) {
  const subject = item.subjectId
    ? subjectById(item.subjectId)
    : null;

  return subject?.name || item.title || 'Clase sin materia';
}

function renderSchedule() {
  const container = $('#weekly-schedule');

  if (!container || !state) {
    return;
  }

  const entries = Array.isArray(state.schedule)
    ? state.schedule
    : [];

  const sortedEntries = [...entries].sort((a, b) => {
    const dayDifference = Number(a.day || 0) - Number(b.day || 0);

    if (dayDifference !== 0) {
      return dayDifference;
    }

    return String(a.start || '').localeCompare(String(b.start || ''));
  });

  const summary = $('#schedule-summary');

  if (summary) {
    summary.textContent = entries.length === 1
      ? '1 clase cargada'
      : `${entries.length} clases cargadas`;
  }

  container.innerHTML = WEEK_DAYS.map((dayName, dayIndex) => {
    const dayEntries = sortedEntries.filter(
      (item) => Number(item.day) === dayIndex
    );

    return `
      <article class="schedule-day">
        <header class="schedule-day-head">
          <strong>${dayName}</strong>
          <span>${dayEntries.length}</span>
        </header>
        <div class="schedule-day-list">
          ${dayEntries.length
            ? dayEntries.map((item) => `
              <div class="schedule-item">
                <div class="schedule-item-time">
                  ${escapeHtml(item.start || '--:--')} - ${escapeHtml(item.end || '--:--')}
                </div>
                <strong class="schedule-item-title">
                  ${escapeHtml(scheduleSubjectName(item))}
                </strong>
                ${item.teacher
                  ? `<small class="schedule-item-meta">Docente: ${escapeHtml(item.teacher)}</small>`
                  : ''}
                ${item.room
                  ? `<small class="schedule-item-meta">Aula: ${escapeHtml(item.room)}</small>`
                  : ''}
                <div class="schedule-item-actions">
                  <button class="link" data-action="edit-schedule-item" data-id="${escapeHtml(item.id)}">Editar</button>
                  <button class="link danger-link" data-action="delete-schedule-item" data-id="${escapeHtml(item.id)}">Eliminar</button>
                </div>
              </div>
            `).join('')
            : '<p class="schedule-empty">Sin clases</p>'}
        </div>
      </article>
    `;
  }).join('');
}

function openScheduleForm(id = null) {
  editingScheduleId = id;

  const item = id
    ? state.schedule.find((entry) => entry.id === id)
    : {
        title: '',
        subjectId: '',
        day: 0,
        start: '08:00',
        end: '10:00',
        teacher: '',
        room: ''
      };

  if (!item) {
    return;
  }

  openDialog(
    id ? 'Editar clase' : 'Agregar clase',
    `
      <form id="schedule-form">
        <div class="field full">
          <label for="schedule-subject">Título de la clase</label>
          <select class="select" id="schedule-subject" required>
            <option value="">Elegí una materia del plan de estudios</option>
            ${subjectOptions()}
          </select>
        </div>

        <div class="form-grid">
          <div class="field">
            <label for="schedule-day">Día</label>
            <select class="select" id="schedule-day">
              ${WEEK_DAYS.map((day, index) => `
                <option value="${index}">${day}</option>
              `).join('')}
            </select>
          </div>

          <div class="field">
            <label for="schedule-start">Desde</label>
            <input class="input" id="schedule-start" type="time" required value="${escapeHtml(item.start || '08:00')}">
          </div>

          <div class="field">
            <label for="schedule-end">Hasta</label>
            <input class="input" id="schedule-end" type="time" required value="${escapeHtml(item.end || '10:00')}">
          </div>

          <div class="field">
            <label for="schedule-teacher">Docente (opcional)</label>
            <input class="input" id="schedule-teacher" value="${escapeHtml(item.teacher || '')}">
          </div>

          <div class="field">
            <label for="schedule-room">Aula o enlace (opcional)</label>
            <input class="input" id="schedule-room" value="${escapeHtml(item.room || '')}">
          </div>
        </div>

        <div class="dialog-actions">
          <button type="button" class="button" data-action="close-dialog">Cancelar</button>
          <button class="button primary">Guardar clase</button>
        </div>
      </form>
    `
  );

  const subjectId = item.subjectId ||
    state.subjects.find((subject) => subject.name === item.title)?.id ||
    '';

  $('#schedule-subject').value = subjectId;
  $('#schedule-day').value = String(item.day ?? 0);
}

function timeToMinutes(value) {
  const [hours, minutes] = String(value || '').split(':').map(Number);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return NaN;
  }

  return hours * 60 + minutes;
}

async function submitScheduleItem() {
  const subjectId = $('#schedule-subject').value;
  const start = $('#schedule-start').value;
  const end = $('#schedule-end').value;
  const subject = subjectById(subjectId);

  if (!subject) {
    throw new Error('Elegí una materia del plan de estudios.');
  }

  if (timeToMinutes(end) <= timeToMinutes(start)) {
    throw new Error('La hora de finalización debe ser posterior a la de inicio.');
  }

  const item = {
    id: editingScheduleId || `schedule-${crypto.randomUUID()}`,
    title: subject.name,
    subjectId,
    day: Number($('#schedule-day').value),
    start,
    end,
    teacher: $('#schedule-teacher').value.trim(),
    room: $('#schedule-room').value.trim(),
    updatedAt: new Date().toISOString()
  };

  state.schedule = Array.isArray(state.schedule)
    ? state.schedule
    : [];

  const index = state.schedule.findIndex(
    (entry) => entry.id === editingScheduleId
  );

  if (index >= 0) {
    state.schedule[index] = item;
  } else {
    state.schedule.push(item);
  }

  await save();
  editingScheduleId = null;
  closeDialog();
  renderAll();
  navigate('schedule');
}

async function deleteScheduleItem(id) {
  const item = state.schedule.find((entry) => entry.id === id);

  if (!item || !window.confirm(`Queres eliminar la clase "${scheduleSubjectName(item)}"?`)) {
    return;
  }

  state.schedule = state.schedule.filter((entry) => entry.id !== id);
  await save();
  renderAll();
}

function renderAll() {
  if (!state) {
    return;
  }

  renderSharedLinks();
  ensureSchedulePage();
  ensurePartialsPage();
  ensureShareControls();
  ensureCareer();
  paintIdentity();
  renderDashboard();
  renderPlan();
  renderCalendar();
  renderPomodoro();
  renderPartials();
  renderSchedule();
  renderNotes();
  renderAssistant();
  renderProjects();
  renderStats();
  renderSettings();
  renderProfile();
  renderNotifications();
}

function renderDashboard() {
  const total = state.subjects.length;

  const done =
    state.subjects.filter(approved).length;

  const current =
    state.subjects.filter(
      (item) => item.status === 'current'
    ).length;

  const finals =
    state.subjects.filter(
      (item) => item.status === 'pendingFinal'
    ).length;

  const percentage = total
    ? Math.round((done / total) * 100)
    : 0;

  $('#metrics').innerHTML = [
    [
      'Avance total',
      `${percentage}%`,
      `${done} de ${total} materias`
    ],
    ['Aprobadas', done, 'promoción o final'],
    ['Cursando', current, 'materias activas'],
    ['Finales pendientes', finals, 'para rendir']
  ]
    .map(
      ([label, value, note]) => `
        <div class="metric">
          <div class="metric-label">${label}</div>
          <div class="metric-value">${value}</div>
          <div class="metric-note">${note}</div>
        </div>
      `
    )
    .join('');

  $('#progress-value').textContent =
    `${percentage}%`;

  $('#progress-bar').style.width =
    `${percentage}%`;

  $('#progress-note').textContent =
    `${done} aprobadas de ${total} materias`;

  const active =
    state.subjects.filter(
      (item) => item.status === 'current'
    );

  $('#current-subjects').innerHTML =
    active.length
      ? active
          .map(
            (item) => `
              <div class="mini-row">
                <span
                  class="color-bar"
                  style="background:${statusColor(
                    item.status
                  )}"
                ></span>

                <div class="row-main">
                  <strong>
                    ${escapeHtml(item.name)}
                  </strong>

                  <small>
                    ${escapeHtml(
                      item.teacher || 'Sin docente'
                    )}
                    -
                    ${escapeHtml(
                      item.term || 'Sin período'
                    )}
                  </small>
                </div>
              </div>
            `
          )
          .join('')
      : '<div class="empty">No hay materias marcadas como cursando.</div>';

  const now = new Date();
  const events = state.events
    .filter((event) => isUpcomingEvent(event, now))
    .sort((a, b) =>
      upcomingEventTime(a) - upcomingEventTime(b)
    )
    .slice(0, 3);

  $('#upcoming-events').innerHTML =
    events.length
      ? events.map(eventRow).join('')
      : '<div class="empty">No hay eventos próximos.</div>';
}

function eventRow(event) {
  const date = new Date(`${event.date}T12:00:00`);

  return `
    <div
      class="event-row"
      style="--event-color:${eventColor(event)}"
    >
      <div class="date-tile">
        <b>${String(date.getDate()).padStart(2, '0')}</b>
        ${date
          .toLocaleDateString('es-AR', {
            month: 'short'
          })
          .replace('.', '')
          .toUpperCase()}
      </div>

      <div class="row-main">
        <strong>${escapeHtml(event.title)}</strong>

        <small>
          ${escapeHtml(subjectName(event.subjectId))}
          - ${event.time || 'sin horario'}
          - ${escapeHtml(
            event.reminder || 'sin recordatorio'
          )}
        </small>
      </div>
    </div>
  `;
}

function renderPlan() {
  const search =
    ($('#subject-search')?.value || '')
      .toLowerCase();

  const filter =
    $('#subject-filter')?.value || 'all';

  const filtered = state.subjects.filter(
    (item) =>
      (
        !search ||
        `${item.name} ${item.code}`
          .toLowerCase()
          .includes(search)
      ) &&
      (
        filter === 'all' ||
        item.status === filter
      )
  );

  const select = $('#subject-filter');

  if (select) {
    const selectedFilter = select.value || 'all';

    select.innerHTML = `
      <option value="all">Todos los estados</option>
      ${statusEntries()
        .map(
          ([key, value]) =>
            `<option value="${escapeHtml(key)}">${escapeHtml(value.label)}</option>`
        )
        .join('')}
    `;

    if (
      [...select.options].some(
        (option) => option.value === selectedFilter
      )
    ) {
      select.value = selectedFilter;
    }
  }

  $('#legend').innerHTML =
    statusEntries()
      .map(
        ([key, value]) => `
          <span class="legend-item">
            <i
              class="legend-dot"
              style="background:${statusColor(key)}"
            ></i>
            ${escapeHtml(value.label)}
          </span>
        `
      )
      .join('');

  const years = [
    ...new Set(
      filtered.map((item) => item.year)
    )
  ].sort((a, b) => a - b);

  $('#plan-list').innerHTML =
    years.length
      ? years
          .map((year) => {
            const subjects =
              filtered.filter(
                (subject) =>
                  subject.year === year
              );

            return `
              <section class="year-section">
                <div class="year-heading">
                  <strong>Nivel ${year}</strong>

                  <span>
                    ${subjects.filter(approved).length}/${subjects.length}
                    aprobadas
                  </span>
                </div>

                <div class="subject-grid">
                  ${subjects
                    .map(subjectCard)
                    .join('')}
                </div>
              </section>
            `;
          })
          .join('')
      : '<div class="empty">No encontramos materias con ese filtro.</div>';
}

function subjectCard(subject) {
  const grade = displayGrade(subject);

  return `
    <article
      class="subject-card"
      style="--subject-color:${statusColor(
        subject.status
      )}"
    >
      <div class="subject-top">
        <div>
          <div class="subject-code">
            ${escapeHtml(subject.code || '')}
          </div>

          <h4>${escapeHtml(subject.name)}</h4>
        </div>

        <span class="chip">
          ${escapeHtml(statusInfo(subject.status).label)}
        </span>
      </div>

      <div class="subject-bottom">
        <div class="grade">
          ${grade ?? '—'}

          <small>
            ${
              subject.finalGrade != null
                ? 'nota final'
                : subject.courseGrade != null
                ? 'cursada'
                : 'sin nota'
            }
          </small>
        </div>

        <button
          class="text-button"
          data-action="edit-subject"
          data-id="${subject.id}"
        >
          Editar →
        </button>
      </div>
    </article>
  `;
}

function renderCalendar() {
  ensureCalendarColorControls();

  const filter =
    $('#event-filter')?.value || 'all';

  $('#calendar-page-colors').innerHTML =
    calendarColorRows();

  const year =
    calendarCursor.getFullYear();

  const month =
    calendarCursor.getMonth();

  const firstWeekday =
    (new Date(year, month, 1).getDay() + 6) % 7;

  const today = isoDate(new Date());
  const cells = [];

  $('#calendar-month-label').textContent =
    calendarCursor
      .toLocaleDateString('es-AR', {
        month: 'long',
        year: 'numeric'
      })
      .replace(/^./, (letter) =>
        letter.toUpperCase()
      );

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(
      year,
      month,
      index - firstWeekday + 1
    );

    const key = isoDate(date);
    const outside = date.getMonth() !== month;

    const events = state.events.filter(
      (event) =>
        event.date === key &&
        (
          filter === 'all' ||
          event.type === filter
        )
    );

    cells.push(`
      <button
        class="month-day ${outside ? 'outside' : ''} ${
          key === selectedCalendarDate ? 'selected' : ''
        } ${key === today ? 'today' : ''}"
        data-calendar-date="${key}"
        aria-label="${longDate(key)}"
      >
        <span class="day-number">
          ${date.getDate()}
        </span>

        <span class="day-events">
          ${events
            .slice(0, 3)
            .map(
              (event) =>
                `<i
                  class="day-event-line"
                  style="background:${eventColor(event)}"
                ></i>`
            )
            .join('')}
        </span>
      </button>
    `);
  }

  $('#month-grid').innerHTML =
    cells.join('');

  const selected = state.events
    .filter(
      (event) =>
        event.date === selectedCalendarDate &&
        (
          filter === 'all' ||
          event.type === filter
        )
    )
    .sort((a, b) =>
      (a.time || '').localeCompare(
        b.time || ''
      )
    );

  $('#selected-day-label').textContent =
    longDate(selectedCalendarDate)
      .replace(/^./, (letter) =>
        letter.toUpperCase()
      );

  $('#event-count').textContent =
    `${selected.length} evento${
      selected.length === 1 ? '' : 's'
    }`;

  $('#calendar-list').innerHTML =
    selected.length
      ? selected
          .map(
            (event) => `
              ${eventRow(event)}

              <button
                class="text-button calendar-delete"
                data-action="delete-event"
                data-id="${escapeHtml(event.id)}"
              >
                Eliminar
              </button>
            `
          )
          .join('')
      : '<div class="empty">No hay eventos para este día.</div>';
}

function renderNotes() {
  ensureNotesActions();

  const search =
    ($('#note-search')?.value || '')
      .toLowerCase();

  const filter =
    $('#note-filter')?.value || 'all';

  const noteFilter = $('#note-filter');

  if (
    noteFilter &&
    noteFilter.options.length !== state.subjects.length + 1
  ) {
    noteFilter.innerHTML = '<option value="all">Todas las materias</option>';
    noteFilter.insertAdjacentHTML(
      'beforeend',
      state.subjects
        .map(
          (subject) =>
            `<option value="${subject.id}">${escapeHtml(
              subject.name
            )}</option>`
        )
        .join('')
    );
  }

  const notes = state.notes.filter(
    (note) =>
      (
        !search ||
        `${note.title} ${note.body || ''} ${
          (note.tags || []).join(' ')
        }`
          .toLowerCase()
          .includes(search)
      ) &&
      (
        filter === 'all' ||
        note.subjectId === filter
      )
  );

  const noteMarkup = (note) => `
    <article class="note-card">
      <div class="note-type">${note.type === 'file' ? '▣' : note.type === 'link' ? '↗' : '✎'}</div>
      <div class="row-main">
        <h4>${escapeHtml(note.title)}</h4>
        <div class="note-rich-preview">${noteContentMarkup(note)}</div>
        <div class="note-meta">
          ${note.folder ? `<span class="note-path">${escapeHtml(subjectName(note.subjectId))} &gt; ${escapeHtml(note.folder)}</span>` : escapeHtml(subjectName(note.subjectId))}
          ${(note.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
          <button class="text-button" data-action="edit-note" data-id="${note.id}">Editar información</button>
          ${note.type !== 'link' ? `<button class="text-button" data-action="edit-content" data-id="${note.id}">Editar contenido</button>` : ''}
          ${note.type === 'file' && (note.fileData || note.storagePath) ? `<button class="text-button" data-action="download-note" data-id="${note.id}">Descargar archivo</button>` : ''}
          <button class="text-button" data-action="share-note" data-id="${note.id}">Compartir</button>
          <button class="text-button" data-action="delete-note" data-id="${note.id}">Eliminar</button>
        </div>
      </div>
    </article>
  `;

  const grouped = new Map();
  notes.forEach((note) => {
    const subject = subjectName(note.subjectId);
    if (!grouped.has(subject)) grouped.set(subject, new Map());
    const units = grouped.get(subject);
    const unit = note.folder || 'Sin unidad';
    if (!units.has(unit)) units.set(unit, []);
    units.get(unit).push(note);
  });

  $('#notes-list').innerHTML = grouped.size
    ? [...grouped.entries()].map(([subject, units]) => `
        <section class="material-subject-folder">
          <h3>Materia: ${escapeHtml(subject)}</h3>
          ${[...units.entries()].map(([unit, unitNotes]) => `
            <div class="material-unit-folder">
              <h4>Unidad: ${escapeHtml(unit)}</h4>
              ${unitNotes.map(noteMarkup).join('')}
            </div>
          `).join('')}
        </section>
      `).join('')
    : '<div class="empty">Todavía no hay apuntes.</div>';
}

const ASSISTANT_ACTION_LABELS = {
  summarize: 'Resumen',
  explain: 'Explicación',
  questions: 'Preguntas de estudio',
  flashcards: 'Tarjetas de estudio',
  adapt: 'Guía de estudio'
};

function assistantNotes() {
  return (state?.notes || []).filter((note) => {
    const text = String(note.body || '').trim();
    return note.type !== 'link' && (text || note.fileData || note.storagePath);
  });
}

function assistantSearchText(note) {
  return [
    note.title,
    note.body,
    note.fileName,
    note.folder,
    subjectName(note.subjectId),
    ...(note.tags || [])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function assistantSearchSnippet(note, query) {
  const source = String(
    note.body || note.title || note.fileName || 'Material sin texto'
  ).replace(/\s+/g, ' ').trim();

  if (!query) return source.slice(0, 150);

  const index = source.toLowerCase().indexOf(query);
  if (index < 0) return source.slice(0, 150);

  const start = Math.max(0, index - 55);
  const end = Math.min(source.length, index + query.length + 95);
  return `${start > 0 ? '…' : ''}${source.slice(start, end)}${end < source.length ? '…' : ''}`;
}

function renderAssistantSearch() {
  const container = $('#assistant-search-results');
  if (!container || !state) return;

  const query = ($('#assistant-search')?.value || '').trim().toLowerCase();
  if (!query) {
    container.innerHTML = '<div class="assistant-search-hint">Escribí algo para buscar en tus apuntes.</div>';
    return;
  }

  const matches = assistantNotes()
    .filter((note) => assistantSearchText(note).includes(query))
    .slice(0, 12);

  container.innerHTML = matches.length
    ? matches.map((note) => `
        <button class="assistant-search-result" type="button" data-action="assistant-select-note" data-id="${escapeHtml(note.id)}">
          <span>
            <strong>${escapeHtml(note.title || note.fileName || 'Apunte sin título')}</strong>
            <small>${escapeHtml(`${subjectName(note.subjectId)}${note.folder ? ` · ${note.folder}` : ''}`)}</small>
          </span>
          <em>${escapeHtml(assistantSearchSnippet(note, query))}</em>
        </button>
      `).join('')
    : '<div class="assistant-search-empty">No encontramos apuntes que coincidan con la búsqueda.</div>';
}

function renderAssistant() {
  const select = $('#assistant-note');

  if (!select || !state) return;

  const previous = select.value;
  const notes = assistantNotes();

  select.innerHTML = '<option value="">Elegí un apunte</option>' +
    notes.map((note) => `
      <option value="${escapeHtml(note.id)}">${escapeHtml(
        `${note.title || 'Sin título'}${note.subjectId ? ` · ${subjectName(note.subjectId)}` : ''}`
      )}</option>
    `).join('');

  if (notes.some((note) => note.id === previous)) {
    select.value = previous;
  }

  renderAssistantSearch();
}

function assistantNote() {
  const id = $('#assistant-note')?.value;
  return (state?.notes || []).find((note) => note.id === id) || null;
}

async function askAssistant(action) {
  const note = assistantNote();

  if (!note) {
    throw new Error('Elegí un apunte antes de usar el asistente.');
  }

  let text = String(note.body || '').trim();

  if (!text && (note.fileData || note.storagePath)) {
    const dataUrl = await materialFileDataUrl(note);
    if (isEditableTextMaterial(note)) {
      text = decodeTextDataUrl(dataUrl);
    } else if (isEditableWordMaterial(note)) {
      text = await readWordContent(dataUrl);
    }
  }

  if (!text) {
    throw new Error('Ese material todavía no tiene contenido de texto para analizar.');
  }

  const result = await api('/api/assistant', {
    method: 'POST',
    body: JSON.stringify({
      action,
      title: note.title || '',
      text
    })
  });

  const resultBox = $('#assistant-result');
  const resultContent = $('#assistant-result-content');
  const resultTitle = $('#assistant-result-title');

  if (resultBox && resultContent && resultTitle) {
    resultTitle.textContent = ASSISTANT_ACTION_LABELS[action] || 'Resultado';
    resultContent.textContent = result.output || '';
    resultBox.classList.remove('hidden');
  }
}

async function copyAssistantResult() {
  const text = $('#assistant-result-content')?.textContent || '';
  if (!text) return;

  await navigator.clipboard.writeText(text);
  alert('Resultado copiado.');
}

function materialUnitOptions() {
  const defaults = [
    'Primera Unidad',
    'Segunda Unidad',
    'Tercera Unidad',
    'Cuarta Unidad',
    'Trabajos prácticos',
    'Resúmenes'
  ];
  const values = [...new Set([...defaults, ...(state.folders || [])])];

  return values.map((folder) => `
    <option value="${escapeHtml(folder)}"></option>
  `).join('');
}

function exportMaterials() {
  const materials = (state.notes || []).filter(
    (note) => note.type === 'file' && (note.fileData || note.storagePath)
  );
  const textNotes = (state.notes || []).filter(
    (note) => note.type === 'text' && note.body
  );

  [...materials, ...textNotes].forEach((note, index) => {
    window.setTimeout(async () => {
      try {
        if (note.type === 'file') {
          await downloadNoteFile(note.id);
          return;
        }
        const link = document.createElement('a');
        link.href = textDataUrl(note.body, 'text/plain');
        link.download = `${note.title || `apunte-${index + 1}`}.txt`;
        link.rel = 'noopener';
        document.body.append(link);
        link.click();
        link.remove();
      } catch (error) {
        alert(error.message);
      }
    }, (index + 1) * 250);
  });

  if (!materials.length && !textNotes.length) {
    throw new Error('No hay materiales para descargar.');
  }
}

function noteContentMarkup(note) {
  if (note.type === 'file') {
    const fileName = note.fileName || 'Archivo adjunto';
    const fileUrl = materialFileUrl(note);
    const fileLink = fileUrl
      ? `<a class="note-file-link" href="${escapeHtml(fileUrl)}" download="${escapeHtml(fileName)}">${escapeHtml(fileName)} - Descargar</a>`
      : escapeHtml(fileName);
    const editableContent = note.body
      ? `<div class="note-file-content">${sanitizeRichText(note.body)}</div>`
      : '';

    return `${fileLink}${editableContent}`;
  }

  if (note.type === 'link') {
    const link = safeExternalUrl(note.body);

    return link
      ? `<a class="note-file-link" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Abrir enlace</a>`
      : escapeHtml(note.body || '');
  }

  return sanitizeRichText(note.body || '');
}

async function downloadNoteFile(id) {
  const note = state.notes.find((item) => item.id === id);

  if (!note?.fileData && !note?.storagePath) {
    throw new Error('No se encontró el archivo para exportar.');
  }

  if (note.storagePath) {
    const response = await fetch(
      `/api/material/${encodeURIComponent(id)}`,
      { credentials: 'same-origin' }
    );

    if (!response.ok) {
      throw new Error('No se pudo descargar el archivo.');
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const storageLink = document.createElement('a');
    storageLink.href = objectUrl;
    storageLink.download = note.fileName || 'archivo-mifoco';
    storageLink.rel = 'noopener';
    document.body.append(storageLink);
    storageLink.click();
    storageLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return;
  }

  const link = document.createElement('a');
  link.href = note.fileData;
  link.download = note.fileName || 'archivo-mifoco';
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
}

async function deleteNote(id) {
  const note = state.notes.find((item) => item.id === id);

  if (!note) return;

  if (!window.confirm(`¿Querés eliminar «${note.title || 'este material'}»?`)) {
    return;
  }

  // El borrado se hace en un endpoint específico para que también se
  // elimine de la carrera activa y quede persistido en la base de datos.
  state = await api(
    `/api/material/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );

  renderAll();
}

function ensureNotesActions() {
  const header = $('#page-notes .page-head');

  if (!header || header.querySelector('[data-action="new-material"]')) {
    return;
  }

  const newNoteButton = header.querySelector('[data-action="new-note"]');

  if (!newNoteButton) {
    return;
  }

  const lead = header.querySelector('.lead');

  if (lead) {
    lead.textContent =
      'Escribí tus apuntes o agregá material desde tu computadora.';
  }

  const actions = document.createElement('div');
  actions.className = 'page-head-actions';

  const materialButton = document.createElement('button');
  materialButton.className = 'button';
  materialButton.type = 'button';
  materialButton.dataset.action = 'new-material';
  materialButton.textContent = 'Agregar material';

  const exportButton = document.createElement('button');
  exportButton.className = 'button';
  exportButton.type = 'button';
  exportButton.dataset.action = 'export-materials';
  exportButton.textContent = 'Descargar materiales';

  newNoteButton.classList.remove('primary');
  newNoteButton.classList.add('primary');
  newNoteButton.textContent = 'Nuevo apunte';

  newNoteButton.replaceWith(actions);
  actions.append(materialButton, exportButton, newNoteButton);
}

function renderProjects() {
  const list = $('#projects-list');

  if (!list || !state) {
    return;
  }

  const search = ($('#project-search')?.value || '')
    .trim()
    .toLowerCase();

  const projects = state.projects.filter((project) =>
    !search ||
    `${project.title} ${project.description} ${(project.technologies || []).join(' ')}`
      .toLowerCase()
      .includes(search)
  );

  list.innerHTML = projects.length
    ? projects.map((project) => {
        const links = [
          ['Repositorio', project.repositoryUrl],
          ['Demo', project.demoUrl],
          ['Portfolio', project.portfolioUrl]
        ]
          .map(([label, value]) => [label, safeExternalUrl(value)])
          .filter(([, value]) => value);

        return `
          <article class="project-card">
            <div class="project-card-head">
              <div>
                <p class="eyebrow">Proyecto</p>
                <h3>${escapeHtml(project.title)}</h3>
              </div>
              <button
                class="text-button"
                data-action="edit-project"
                data-id="${escapeHtml(project.id)}"
              >
                Editar
              </button>
            </div>

            <p class="project-description">
              ${escapeHtml(project.description || 'Sin descripción.')}
            </p>

            <div class="project-tags">
              ${(project.technologies || []).map((technology) => `
                <span class="tag">${escapeHtml(technology)}</span>
              `).join('')}
            </div>

            <div class="project-card-footer">
              <div class="project-links">
                ${links.map(([label, value]) => `
                  <a href="${escapeHtml(value)}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(label)}
                  </a>
                `).join('')}
              </div>
              <button
                class="text-button danger-button"
                data-action="delete-project"
                data-id="${escapeHtml(project.id)}"
              >
                Eliminar
              </button>
            </div>
          </article>
        `;
      }).join('')
    : '<div class="empty">Todavía no hay proyectos cargados.</div>';
}

function openProjectForm(id = null) {
  editingProjectId = id;

  const project = id
    ? state.projects.find((item) => item.id === id)
    : {
        title: '',
        description: '',
        technologies: [],
        repositoryUrl: '',
        demoUrl: '',
        portfolioUrl: ''
      };

  if (!project) {
    return;
  }

  openDialog(
    id ? 'Editar proyecto' : 'Nuevo proyecto',
    `
      <form id="project-form">
        <div class="field">
          <label for="project-title">Nombre del proyecto</label>
          <input
            class="input"
            id="project-title"
            value="${escapeHtml(project.title)}"
            required
          >
        </div>

        <div class="field">
          <label for="project-description">Descripción</label>
          <textarea
            class="textarea"
            id="project-description"
            rows="4"
            placeholder="Qué hiciste, qué problema resolviste y cuál fue tu aporte."
          >${escapeHtml(project.description)}</textarea>
        </div>

        <div class="field">
          <label for="project-technologies">Tecnologías</label>
          <input
            class="input"
            id="project-technologies"
            value="${escapeHtml((project.technologies || []).join(', '))}"
            placeholder="JavaScript, Node.js, SQL"
          >
        </div>

        <div class="form-grid">
          <div class="field">
            <label for="project-repository">Repositorio</label>
            <input
              class="input"
              id="project-repository"
              type="url"
              value="${escapeHtml(project.repositoryUrl)}"
              placeholder="https://github.com/..."
            >
          </div>

          <div class="field">
            <label for="project-demo">Demo o enlace</label>
            <input
              class="input"
              id="project-demo"
              type="url"
              value="${escapeHtml(project.demoUrl)}"
              placeholder="https://..."
            >
          </div>
        </div>

        <div class="field">
          <label for="project-portfolio">Portfolio</label>
          <input
            class="input"
            id="project-portfolio"
            type="url"
            value="${escapeHtml(project.portfolioUrl)}"
            placeholder="https://..."
          >
        </div>

        <div class="dialog-actions">
          <button type="button" class="button" data-action="close-dialog">
            Cancelar
          </button>
          <button class="button primary">Guardar proyecto</button>
        </div>
      </form>
    `
  );
}

async function submitProject() {
  const title = $('#project-title').value.trim();

  if (!title) {
    throw new Error('Escribí un nombre para el proyecto.');
  }

  const project = {
    id: editingProjectId || `project-${crypto.randomUUID()}`,
    title,
    description: $('#project-description').value.trim(),
    technologies: $('#project-technologies').value
      .split(',')
      .map((technology) => technology.trim())
      .filter(Boolean),
    repositoryUrl: safeExternalUrl($('#project-repository').value),
    demoUrl: safeExternalUrl($('#project-demo').value),
    portfolioUrl: safeExternalUrl($('#project-portfolio').value),
    updatedAt: new Date().toISOString()
  };

  const existing = editingProjectId
    ? state.projects.find((item) => item.id === editingProjectId)
    : null;

  if (existing) {
    Object.assign(existing, project);
  } else {
    state.projects.unshift(project);
  }

  await save();
  editingProjectId = null;
  closeDialog();
  renderAll();
  navigate('projects');
}

async function deleteProject(id) {
  const project = state.projects.find((item) => item.id === id);

  if (!project || !window.confirm(`¿Querés eliminar "${project.title}"?`)) {
    return;
  }

  state.projects = state.projects.filter((item) => item.id !== id);
  await save();
  renderAll();
}

function renderStats() {
  const total = state.subjects.length;

  const counts = Object.fromEntries(
    statusEntries().map(([key]) => [
      key,
      state.subjects.filter(
        (item) => item.status === key
      ).length
    ])
  );

  const completed =
    counts.promoted +
    counts.approvedFinal;

  $('#approved-percent').textContent =
    `${total ? Math.round((completed / total) * 100) : 0}%`;

  $('#stat-total').textContent =
    `${total} materias`;

  $('#stat-legend').innerHTML =
    statusEntries()
      .filter(([key]) => counts[key])
      .map(
        ([key, value]) => `
          <div class="stat-line">
            <span>
              <i
                class="legend-dot"
                style="background:${statusColor(key)}"
              ></i>
              ${escapeHtml(value.label)}
            </span>

            <strong>${counts[key]}</strong>
          </div>
        `
      )
      .join('');

  const years = [
    ...new Set(
      state.subjects.map((item) => item.year)
    )
  ].sort((a, b) => a - b);

  $('#year-bars').innerHTML =
    years
      .map((year) => {
        const subjects =
          state.subjects.filter(
            (item) => item.year === year
          );

        const done =
          subjects.filter(approved).length;

        return `
          <div class="bar-row">
            <span>Nivel ${year}</span>

            <div class="bar-track">
              <div
                class="bar-fill"
                style="width:${
                  subjects.length
                    ? (done / subjects.length) * 100
                    : 0
                }%"
              ></div>
            </div>

            <span class="bar-value">
              ${done}/${subjects.length}
            </span>
          </div>
        `;
      })
      .join('');

  const graded = state.subjects.filter(
    (item) => displayGrade(item) != null
  );

  const average = graded.length
    ? (
        graded.reduce(
          (sum, item) =>
            sum + Number(displayGrade(item)),
          0
        ) / graded.length
      ).toFixed(1)
    : '—';

  $('#average-note').textContent =
    `Promedio cargado: ${average}`;

  $('#grade-bars').innerHTML =
    graded
      .map(
        (item) => `
          <div class="bar-row">
            <span>${escapeHtml(item.name)}</span>

            <div class="bar-track">
              <div
                class="bar-fill"
                style="width:${
                  Number(displayGrade(item)) * 10
                }%"
              ></div>
            </div>

            <span class="bar-value">
              ${displayGrade(item)}/10
            </span>
          </div>
        `
      )
      .join('');
}

function renderSettings() {
  $('#colors').innerHTML =
    statusEntries()
      .map(
        ([key, value]) => `
          <div class="color-row">
            <span class="color-name">
              <i
                class="color-preview"
                style="background:${statusColor(key)}"
              ></i>

              ${escapeHtml(value.label)}
            </span>

            <select
              class="select color-select"
              data-status-color="${key}"
            >
              ${GRAYS.map(
                (color) => `
                  <option value="${color}" ${
                    statusColor(key).toLowerCase() === color
                      ? 'selected'
                      : ''
                  }>
                    ${color}
                  </option>
                `
              ).join('')}
            </select>
          </div>
        `
      )
      .join('');

  if (!$('#calendar-color-settings')) {
    $('#colors').insertAdjacentHTML(
      'afterend',
      `
        <div id="calendar-color-settings">
          <div class="settings-divider"></div>
          <div class="panel-title">
            <div>
              <h3>Colores del calendario</h3>
              <small>Eleg\u00ed un color para cada categor\u00eda.</small>
            </div>
            <button
              class="button"
              type="button"
              data-action="reset-calendar-colors"
            >
              Restaurar
            </button>
          </div>
          <div id="calendar-colors"></div>
        </div>
      `
    );
  }

  $('#calendar-colors').innerHTML =
    Object.entries(CALENDAR_CATEGORIES)
      .map(
        ([key, category]) => `
          <label class="color-row">
            <span class="color-name">
              <i
                class="color-preview"
                style="background:${calendarColor(key)}"
              ></i>
              ${escapeHtml(category.label)}
            </span>
            <input
              class="calendar-color-input"
              type="color"
              value="${calendarColor(key)}"
              data-calendar-color="${key}"
              aria-label="Color para ${escapeHtml(category.label)}"
            >
          </label>
        `
      )
      .join('');

  ensureInstallButton();
  updateInstallButton();
  paintPushNotificationSettings();
}

function ensureInstallButton() {
  if ($('#install-app-button')) return;

  const notificationMenu = document.querySelector(
    '.topbar .notification-menu'
  );

  if (!notificationMenu) return;

  const button = document.createElement('button');
  button.id = 'install-app-button';
  button.type = 'button';
  button.className = 'install-app-button';
  button.dataset.action = 'install-app';
  button.title = 'Instalar MiFoco como aplicación';
  button.setAttribute('aria-label', 'Instalar MiFoco como aplicación');
  button.innerHTML = '<span class="install-app-icon" aria-hidden="true">⇩</span><span>Instalar</span>';
  notificationMenu.insertAdjacentElement('beforebegin', button);
}

function updateInstallButton() {
  const button = $('#install-app-button');
  if (!button) return;

  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  button.classList.toggle('hidden', standalone);
}

function setupInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallButton();
  });

  updateInstallButton();
}

async function installApp() {
  if (!deferredInstallPrompt) {
    const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    const isAndroid = /Android/i.test(navigator.userAgent);

    if (isIos) {
      alert(
        'En iPhone: abr\u00ed MiFoco en Safari, toc\u00e1 Compartir y eleg\u00ed \u00abAgregar a Inicio\u00bb.'
      );
      return;
    }

    if (isAndroid) {
      alert(
        'En Android: abr\u00ed el men\u00fa de Chrome y eleg\u00ed \u00abInstalar aplicaci\u00f3n\u00bb o \u00abAgregar a pantalla principal\u00bb.'
      );
      return;
    }
    alert('En el navegador, abrí el menú y elegí «Instalar MiFoco» o «Agregar a pantalla de inicio».');
    return;
  }

  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  updateInstallButton();
}

function pomodoroSettings() {
  ensureCareer();
  return state.settings.pomodoro;
}

function pomodoroClockValue(seconds) {
  const safeSeconds = Math.max(0, Math.round(seconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

function renderPomodoro() {
  const panel = $('#pomodoro-panel');
  if (!panel || !state) return;

  const settings = pomodoroSettings();

  if (!pomodoroRuntime.running) {
    $('#pomodoro-study-minutes').value = settings.studyMinutes;
    $('#pomodoro-break-minutes').value = settings.breakMinutes;
    $('#pomodoro-total-minutes').value = settings.totalMinutes || '';
    $('#pomodoro-study-color').value = settings.studyColor;
    $('#pomodoro-break-color').value = settings.breakColor;
  }

  const color = pomodoroRuntime.phase === 'study'
    ? settings.studyColor
    : settings.breakColor;

  panel.style.setProperty('--pomodoro-accent', color);
  panel.dataset.phase = pomodoroRuntime.phase;
  $('#pomodoro-phase').textContent = pomodoroRuntime.phase === 'study'
    ? 'Tiempo de estudio'
    : 'Tiempo de descanso';
  $('#pomodoro-clock').textContent = pomodoroClockValue(pomodoroRuntime.seconds);
  $('#pomodoro-cycle').textContent = `Ciclo ${pomodoroRuntime.cycle}`;
  $('#pomodoro-toggle').textContent = pomodoroRuntime.running ? 'Pausar' : 'Iniciar';
  $('#pomodoro-hint').textContent = settings.totalMinutes
    ? `Objetivo total: ${settings.totalMinutes} minutos. Al terminar cada bloque sonará un aviso.`
    : 'Al terminar cada bloque sonará un aviso.';
}

function resetPomodoroRuntime() {
  const settings = pomodoroSettings();
  window.clearInterval(pomodoroTimer);
  pomodoroTimer = null;
  pomodoroRuntime.phase = 'study';
  pomodoroRuntime.seconds = settings.studyMinutes * 60;
  pomodoroRuntime.cycle = 1;
  pomodoroRuntime.running = false;
  pomodoroRuntime.totalSeconds = settings.totalMinutes > 0
    ? settings.totalMinutes * 60
    : null;
  pomodoroRuntime.elapsedSeconds = 0;
  renderPomodoro();
}

function playPomodoroSound() {
  try {
    pomodoroAudioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const context = pomodoroAudioContext;
    [0, 0.22, 0.44].forEach((delay) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, context.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + delay + 0.18);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(context.currentTime + delay);
      oscillator.stop(context.currentTime + delay + 0.2);
    });
  } catch {
    // Algunos navegadores pueden bloquear el audio hasta una interacción del usuario.
  }
}

function finishPomodoroPhase() {
  playPomodoroSound();

  if (
    pomodoroRuntime.totalSeconds &&
    pomodoroRuntime.elapsedSeconds >= pomodoroRuntime.totalSeconds
  ) {
    pomodoroRuntime.running = false;
    window.clearInterval(pomodoroTimer);
    pomodoroTimer = null;
    renderPomodoro();
    return;
  }

  if (pomodoroRuntime.phase === 'study') {
    pomodoroRuntime.phase = 'break';
    pomodoroRuntime.seconds = pomodoroSettings().breakMinutes * 60;
  } else {
    pomodoroRuntime.phase = 'study';
    pomodoroRuntime.seconds = pomodoroSettings().studyMinutes * 60;
    pomodoroRuntime.cycle += 1;
  }

  renderPomodoro();
}

function tickPomodoro() {
  if (!pomodoroRuntime.running) return;

  pomodoroRuntime.seconds -= 1;
  pomodoroRuntime.elapsedSeconds += 1;

  if (pomodoroRuntime.seconds <= 0) {
    finishPomodoroPhase();
  } else {
    renderPomodoro();
  }
}

function togglePomodoro() {
  if (pomodoroRuntime.running) {
    pomodoroRuntime.running = false;
    window.clearInterval(pomodoroTimer);
    pomodoroTimer = null;
  } else {
    pomodoroRuntime.running = true;
    pomodoroTimer = window.setInterval(tickPomodoro, 1000);
  }

  renderPomodoro();
}

async function savePomodoroSettings() {
  const studyMinutes = Number($('#pomodoro-study-minutes').value);
  const breakMinutes = Number($('#pomodoro-break-minutes').value);
  const totalMinutes = Number($('#pomodoro-total-minutes').value || 0);

  if (!Number.isInteger(studyMinutes) || studyMinutes < 1 || studyMinutes > 240) {
    throw new Error('Los minutos de estudio deben estar entre 1 y 240.');
  }

  if (!Number.isInteger(breakMinutes) || breakMinutes < 1 || breakMinutes > 120) {
    throw new Error('Los minutos de descanso deben estar entre 1 y 120.');
  }

  if (!Number.isInteger(totalMinutes) || totalMinutes < 0 || totalMinutes > 1440) {
    throw new Error('El tiempo total debe estar entre 0 y 1440 minutos.');
  }

  state.settings.pomodoro = {
    ...pomodoroSettings(),
    studyMinutes,
    breakMinutes,
    totalMinutes,
    studyColor: $('#pomodoro-study-color').value,
    breakColor: $('#pomodoro-break-color').value
  };

  await save();
  resetPomodoroRuntime();
}

function renderProfile() {
  if (!user || !state) {
    return;
  }

  ensureCareer();

  const preview = $('.profile-preview');

  if (!preview) {
    return;
  }

  preview.innerHTML = `
    <div class="profile-photo-column">
      <button
        type="button"
        class="avatar large profile-avatar-edit"
        id="profile-avatar"
        data-action="change-photo"
        aria-label="Cambiar foto"
      ></button>

      <small class="profile-photo-hint">
        Cambiar foto <br>
        Formatos permitidos: JPG, PNG o WEBP - máximo 2 MB
      </small>
    </div>

    <div class="profile-identity">
      <h3 id="profile-preview-name">
        ${escapeHtml(user.name || 'Mi perfil')}
      </h3>

      <small id="profile-preview-email">
        ${escapeHtml(user.email || '')}
      </small>
    </div>
  `;

  setProfileAvatar(user);

  $('#profile-form').innerHTML = `
    <input
      id="profile-photo"
      type="file"
      accept="image/*"
      hidden
    >

    <div class="field">
      <label for="profile-name">
        Nombre
      </label>

      <input
        class="input"
        id="profile-name"
        required
        value="${escapeHtml(user.name || '')}"
      >
    </div>

    <div class="settings-divider"></div>

    <h3>Información académica</h3>

    <p class="muted">
      Estos datos forman parte de tu perfil.
    </p>

    <div class="form-grid">
      ${careerFormHtml('profile')}
    </div>

    <section class="study-manager" aria-labelledby="study-manager-title">
      <div class="study-manager-head">
        <div>
          <h3 id="study-manager-title">Mis estudios</h3>
          <p class="muted">
            Agrega carreras, cursos, certificaciones o talleres sin mezclar sus datos.
          </p>
        </div>

        <button
          class="button"
          type="button"
          data-action="new-study"
        >
          + Agregar estudio
        </button>
      </div>

      <div id="study-list" class="study-list"></div>
    </section>

    <section class="status-manager" aria-labelledby="status-manager-title">
      <div class="status-manager-head">
        <div>
          <h3 id="status-manager-title">Estados académicos</h3>
          <p class="muted">
            Personalizá los estados que aparecen en tu plan de estudios.
          </p>
        </div>

        <button
          class="button"
          type="button"
          data-action="new-status"
        >
          + Agregar estado
        </button>
      </div>

      <div id="career-status-list" class="career-status-list"></div>
    </section>

    <p
      class="form-error"
      id="profile-error"
    ></p>

    <div class="dialog-actions">
      <button class="button primary">
        Guardar perfil
      </button>
    </div>
  `;

  updateCatalogFields('profile');
  renderStudyManager();
  renderStatusManager();
}

function renderStatusManager() {
  const list = $('#career-status-list');

  if (!list || !state) {
    return;
  }

  list.innerHTML = statusEntries()
    .map(([id, status]) => `
      <div class="career-status-row">
        <input
          class="input"
          value="${escapeHtml(status.label)}"
          data-career-status-label="${escapeHtml(id)}"
          aria-label="Nombre del estado"
        >

        <select
          class="select"
          data-career-status-color="${escapeHtml(id)}"
          aria-label="Color del estado"
        >
          ${GRAYS.map((color) => `
            <option value="${color}" ${
              status.color.toLowerCase() === color
                ? 'selected'
                : ''
            }>
              ${color}
            </option>
          `).join('')}
        </select>

        <button
          class="button danger-button"
          type="button"
          data-action="delete-status"
          data-id="${escapeHtml(id)}"
          ${status.system ? 'disabled' : ''}
        >
          Eliminar
        </button>
      </div>
    `)
    .join('');
}

function openStatusForm() {
  openDialog(
    'Agregar estado académico',
    `
      <form id="status-form">
        <div class="field">
          <label for="status-label">Nombre del estado</label>
          <input
            class="input"
            id="status-label"
            placeholder="Por ejemplo: Regularizada"
            required
          >
        </div>

        <div class="field">
          <label for="status-color">Color</label>
          <select class="select" id="status-color">
            ${GRAYS.map((color) => `
              <option value="${color}">${color}</option>
            `).join('')}
          </select>
        </div>

        <div class="dialog-actions">
          <button
            type="button"
            class="button"
            data-action="close-dialog"
          >
            Cancelar
          </button>
          <button class="button primary">
            Guardar estado
          </button>
        </div>
      </form>
    `
  );
}

async function submitStatus() {
  const label = $('#status-label').value.trim();

  if (!label) {
    throw new Error('Escribí un nombre para el estado.');
  }

  ensureCareer();

  state.career.statuses.push({
    id: `custom-${crypto.randomUUID()}`,
    label,
    color: $('#status-color').value,
    system: false
  });

  await save();
  closeDialog();
  renderAll();
  navigate('profile');
}

async function deleteStatus(id) {
  ensureCareer();

  const status = state.career.statuses.find(
    (item) => item.id === id
  );

  if (!status || status.system) {
    return;
  }

  if (!window.confirm(`¿Querés eliminar el estado "${status.label}"?`)) {
    return;
  }

  state.career.statuses = state.career.statuses.filter(
    (item) => item.id !== id
  );

  state.subjects.forEach((subject) => {
    if (subject.status === id) {
      subject.status = 'pending';
    }
  });

  await save();
  renderAll();
  navigate('profile');
}

function renderStudyManager() {
  const list = $('#study-list');

  if (!list || !state) {
    return;
  }

  ensureCareer();

  list.innerHTML = state.studyPlans
    .map((study) => {
      const career = study.career || {};
      const institution =
        career.institution ||
        career.universityName ||
        'Institución sin cargar';
      const title =
        study.title ||
        career.name ||
        career.careerName ||
        'Estudio sin nombre';
      const isActive =
        study.id === state.activeStudyId;

      return `
        <article class="study-card ${isActive ? 'active' : ''}">
          <div class="study-card-copy">
            <div class="study-card-title-row">
              <h4>${escapeHtml(title)}</h4>
              <span class="tag">${escapeHtml(
                studyTypeLabel(study.type)
              )}</span>
            </div>
            <p>${escapeHtml(institution)}</p>
            <small>
              ${isActive ? 'Estudio activo' : 'No activo'}
              - ${study.subjects.length} materia(s)
            </small>
          </div>

          <div class="study-card-actions">
            ${isActive ? '' : `
              <button
                class="button"
                type="button"
                data-action="activate-study"
                data-id="${escapeHtml(study.id)}"
              >
                Usar este
              </button>
            `}
            <button
              class="button"
              type="button"
              data-action="edit-study"
              data-id="${escapeHtml(study.id)}"
            >
              Editar
            </button>
            <button
              class="button danger-button"
              type="button"
              data-action="delete-study"
              data-id="${escapeHtml(study.id)}"
              ${state.studyPlans.length === 1 ? 'disabled' : ''}
            >
              Eliminar
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

function openStudyForm(id = null) {
  ensureCareer();
  editingStudyId = id;

  const study = id
    ? state.studyPlans.find((item) => item.id === id)
    : {
        id: null,
        type: 'career',
        title: '',
        career: {
          universityId: '',
          universityName: '',
          institution: '',
          facultyId: '',
          facultyName: '',
          careerId: '',
          careerName: '',
          name: '',
          periodLabel: 'Período',
          periodType: 'personalizado',
          promotionThreshold: null,
          passingMinimum: 4,
          finalMinimum: 4,
          statuses: defaultStatusDefinitions()
        }
      };

  if (!study) {
    return;
  }

  const previousCareer = state.career;
  const currentActiveStudy = state.studyPlans.find(
    (item) => item.id === state.activeStudyId
  );
  const previousActiveCareer = currentActiveStudy?.career;

  state.career = {
    ...previousCareer,
    ...(study.career || {})
  };

  if (currentActiveStudy) {
    currentActiveStudy.career = state.career;
  }

  openDialog(
    id ? 'Editar estudio' : 'Agregar estudio',
    `
      <form id="study-form">
        <div class="field">
          <label for="study-type">Tipo de estudio</label>
          <select class="select" id="study-type">
            ${[
              ['career', 'Carrera'],
              ['course', 'Curso'],
              ['certification', 'Certificación'],
              ['diploma', 'Diplomatura'],
              ['workshop', 'Taller'],
              ['postgraduate', 'Posgrado'],
              ['rotation', 'Rotación']
            ].map(([value, label]) => `
              <option value="${value}" ${study.type === value ? 'selected' : ''}>
                ${label}
              </option>
            `).join('')}
          </select>
        </div>

        <div class="form-grid">
          ${careerFormHtml('study')}
        </div>

        <p class="muted study-form-help">
          Para cursos y talleres, usá "Otra" en universidad, facultad o carrera cuando corresponda.
        </p>

        <div class="dialog-actions">
          <button
            type="button"
            class="button"
            data-action="close-dialog"
          >
            Cancelar
          </button>
          <button class="button primary">
            Guardar estudio
          </button>
        </div>
      </form>
    `
  );

  updateCatalogFields('study');
  $('#study-type').value = study.type || 'career';
  state.career = previousCareer;

  if (currentActiveStudy) {
    currentActiveStudy.career = previousActiveCareer;
  }
}

async function activateStudy(id) {
  ensureCareer();
  syncActiveStudy();

  const study = state.studyPlans.find(
    (item) => item.id === id
  );

  if (!study) {
    return;
  }

  state.activeStudyId = study.id;
  state.career = study.career;
  state.subjects = study.subjects;
  state.events = study.events;
  state.notes = study.notes;
  state.folders = study.folders;
  state.projects = study.projects;
  state.schedule = study.schedule;

  await save();
  renderAll();
  navigate('profile');
}

async function deleteStudy(id) {
  ensureCareer();

  if (state.studyPlans.length <= 1) {
    throw new Error(
      'Necesitás conservar al menos un estudio.'
    );
  }

  const study = state.studyPlans.find(
    (item) => item.id === id
  );

  if (!study) {
    return;
  }

  const confirmed = window.confirm(
    `¿Queres eliminar "${study.title || 'este estudio'}"? También se quitaran sus materias, eventos y apuntes.`
  );

  if (!confirmed) {
    return;
  }

  const wasActive = state.activeStudyId === id;
  state.studyPlans = state.studyPlans.filter(
    (item) => item.id !== id
  );

  if (wasActive) {
    const next = state.studyPlans[0];
    state.activeStudyId = next.id;
    state.career = next.career;
    state.subjects = next.subjects;
    state.events = next.events;
    state.notes = next.notes;
    state.folders = next.folders;
    state.projects = next.projects;
    state.schedule = next.schedule;
  }

  await save();
  renderAll();
  navigate('profile');
}

function openDialog(title, html) {
  $('#dialog-title').textContent = title;
  $('#dialog-body').innerHTML = html;
  $('#dialog').showModal();
}

function closeDialog() {
  if ($('#dialog').open) {
    $('#dialog').close();
  }
}

function subjectOptions(selectedId = '') {
  return state.subjects
    .map((subject, index) => ({ subject, index }))
    .sort((a, b) => {
      const currentDifference =
        Number(b.subject.status === 'current') -
        Number(a.subject.status === 'current');

      return currentDifference || a.index - b.index;
    })
    .map(
      ({ subject }) =>
        `<option value="${subject.id}" ${subject.id === selectedId ? 'selected' : ''}>${escapeHtml(
          subject.name
        )}</option>`
    )
    .join('');
}

function openSubjectForm(id = null) {
  editingSubjectId = id;

  const subject = id
    ? subjectById(id)
    : {
        name: '',
        code: '',
        year: 1,
        term: '',
        status: 'pending',
        courseGrade: '',
        finalGrade: '',
        teacher: ''
      };

  openDialog(
    id ? 'Editar materia' : 'Nueva materia',
    `
      <form id="subject-form">
        <div class="form-grid">
          <div class="field full">
            <label for="subject-name">
              Nombre de la materia
            </label>

            <input
              class="input"
              id="subject-name"
              required
              value="${escapeHtml(subject.name)}"
            >
          </div>

          <div class="field">
            <label for="subject-code">
              Código
            </label>

            <input
              class="input"
              id="subject-code"
              value="${escapeHtml(subject.code || '')}"
            >
          </div>

          <div class="field">
            <label for="subject-teacher">
              Docente
            </label>

            <input
              class="input"
              id="subject-teacher"
              value="${escapeHtml(subject.teacher || '')}"
            >
          </div>

          <div class="field">
            <label for="subject-year">
              Año o nivel
            </label>

            <input
              class="input"
              id="subject-year"
              type="number"
              min="1"
              value="${subject.year || 1}"
            >
          </div>

          <div class="field">
            <label for="subject-term">
              ${escapeHtml(state.career.periodLabel)}
            </label>

            <input
              class="input"
              id="subject-term"
              required
              value="${escapeHtml(subject.term || '')}"
              placeholder="Ej.: 1° cuatrimestre"
            >
          </div>

          <div class="field">
            <label for="course-grade">
              Nota final de cursada
            </label>

            <small class="field-help">
              Se carga por separado de los parciales y define el estado de la materia.
            </small>

            <input
              class="input"
              id="course-grade"
              type="number"
              min="0"
              max="10"
              step="0.1"
              value="${subject.courseGrade ?? ''}"
            >
          </div>

          <div class="field">
            <label for="final-grade">
              Nota de examen final
            </label>

            <input
              class="input"
              id="final-grade"
              type="number"
              min="0"
              max="10"
              step="0.1"
              value="${subject.finalGrade ?? ''}"
            >
          </div>

          <div class="field full">
            <label for="subject-status">
              Estado
            </label>

            <select
              class="select"
              id="subject-status"
            >
              ${statusEntries()
                .map(
                  ([key, value]) => `
                    <option value="${key}" ${
                      subject.status === key
                        ? 'selected'
                        : ''
                    }>
                      ${escapeHtml(value.label)}
                    </option>
                  `
                )
                .join('')}
            </select>
          </div>
        </div>

        <div class="dialog-actions">
          <button
            type="button"
            class="button"
            data-action="close-dialog"
          >
            Cancelar
          </button>

          <button class="button primary">
            Guardar materia
          </button>
        </div>
      </form>
    `
  );
}

function openEventForm() {
  openDialog(
    'Agendar evento',
    `
      <form id="event-form">
        <div class="form-grid">
          <div class="field full">
            <label for="event-title">
              Título
            </label>

            <input
              class="input"
              id="event-title"
              required
            >
          </div>

          <div class="field">
            <label for="event-type">
              Tipo
            </label>

            <select
              class="select"
              id="event-type"
            >
              <option value="parcial">Parcial</option>
              <option value="final">Final</option>
              <option value="entrega">Entrega</option>
              <option value="otro">Otro</option>
            </select>
          </div>

          <div class="field">
            <label for="event-color">
              Color
            </label>

            <div class="event-color-field">
              <input
                class="calendar-color-input"
                id="event-color"
                type="color"
                value="${calendarColor('parcial')}"
                data-customized="false"
                aria-label="Color del evento"
              >
              <small>Elegí el color que tendrá este evento.</small>
            </div>
          </div>

          <div class="field full">
            <label for="event-subject">
              Materia
            </label>

            <select
              class="select"
              id="event-subject"
            >
              <option value="">Sin materia</option>
              ${subjectOptions()}
            </select>
          </div>

          <div class="field">
            <label for="event-date">
              Fecha
            </label>

            <input
              class="input"
              id="event-date"
              type="date"
              required
            >
          </div>

          <div class="field">
            <label for="event-time">
              Hora
            </label>

            <input
              class="input"
              id="event-time"
              type="time"
            >
          </div>
        </div>

        <div class="dialog-actions">
          <button
            type="button"
            class="button"
            data-action="close-dialog"
          >
            Cancelar
          </button>

          <button class="button primary">
            Guardar evento
          </button>
        </div>
      </form>
    `
  );
}

function openNoteForm(noteId = null) {
  editingNoteId = noteId;
  const existing = noteId
    ? state.notes.find((note) => note.id === noteId)
    : null;

  openDialog(
    existing ? 'Editar apunte' : 'Nuevo apunte',
    `
      <form id="note-form">
        <div class="form-grid">
          <div class="field full">
            <label for="note-title">
              Título
            </label>

            <input
              class="input"
              id="note-title"
              required
              value="${escapeHtml(existing?.title || '')}"
            >
          </div>

          <div class="field">
            <label for="note-subject">
              Materia
            </label>

            <select
              class="select"
              id="note-subject"
              required
            >
              ${subjectOptions(existing?.subjectId || '')}
            </select>
          </div>

          <div class="field">
            <label for="note-type">
              Tipo
            </label>

            <select
              class="select"
              id="note-type"
            >
              <option value="text">Texto</option>
              <option value="link">Enlace</option>
              <option value="file">Archivo</option>
            </select>
          </div>

          <div class="field full">
            <label for="note-body">Contenido o enlace</label>

            <div class="rich-editor" data-editor>
              <div class="rich-toolbar" role="toolbar" aria-label="Formato del apunte">
                <button type="button" class="rich-tool" data-editor-command="bold" title="Negrita"><b>N</b></button>
                <button type="button" class="rich-tool" data-editor-command="italic" title="Cursiva"><i>C</i></button>
                <button type="button" class="rich-tool" data-editor-command="underline" title="Subrayado"><u>S</u></button>
                <button type="button" class="rich-tool" data-editor-command="formatBlock" data-editor-value="h2" title="Título">T1</button>
                <button type="button" class="rich-tool" data-editor-command="formatBlock" data-editor-value="h3" title="Subtítulo">T2</button>
                <button type="button" class="rich-tool" data-editor-command="insertUnorderedList" title="Lista">Lista</button>
                <button type="button" class="rich-tool" data-editor-command="insertOrderedList" title="Lista numerada">Numerada</button>
                <button type="button" class="rich-tool" data-editor-command="createLink" title="Agregar enlace">Enlace</button>
              </div>

              <div
                class="rich-editor-content"
                id="note-body"
                contenteditable="true"
                role="textbox"
                aria-multiline="true"
                data-placeholder="Escribí tu apunte acá..."
              >${existing?.body || ''}</div>
            </div>
          </div>

          <div class="field full">
            <label for="note-file">
              Archivo opcional
            </label>

            <input
              class="input"
              id="note-file"
              type="file"
            >
          </div>

          <div class="field full">
            <label for="note-tags">
              Etiquetas
            </label>

            <input
              class="input"
              id="note-tags"
              placeholder="parcial, resumen"
            >
          </div>

          <div class="field full">
            <label for="note-folder">Unidad o carpeta dentro de la materia</label>
            <input
              class="input"
              id="note-folder"
              list="note-folder-options"
              placeholder="Por ejemplo: Primera Unidad"
            >
            <datalist id="note-folder-options">
              ${materialUnitOptions()}
            </datalist>
            <small>Se guardará como Materia &gt; Unidad.</small>
          </div>
        </div>

        <div class="dialog-actions">
          <button
            type="button"
            class="button"
            data-action="close-dialog"
          >
            Cancelar
          </button>

          <button class="button primary">
            Guardar apunte
          </button>
        </div>
      </form>
    `
  );

  $('#note-type')?.closest('.field')?.remove();
  $('#note-file')?.closest('.field')?.remove();
  $('#note-tags').value = (existing?.tags || []).join(', ');
  $('#note-folder').value = existing?.folder || '';
}

function isEditableTextMaterial(note) {
  if (!note || note.type !== 'file') return false;
  const name = String(note.fileName || '').toLowerCase();
  const type = String(note.fileType || '').toLowerCase();
  return /\.(txt|md|csv|json|xml|html|css|js|ts|yaml|yml)$/i.test(name) ||
    type.startsWith('text/') ||
    ['application/json', 'application/xml'].includes(type);
}

function isEditableTextFile(file) {
  if (!file) return false;
  const name = String(file.name || '').toLowerCase();
  const type = String(file.type || '').toLowerCase();
  return /\.(txt|md|csv|json|xml|html|css|js|ts|yaml|yml)$/i.test(name) ||
    type.startsWith('text/') ||
    ['application/json', 'application/xml'].includes(type);
}

function isEditableWordMaterial(note) {
  if (!note || note.type !== 'file') return false;
  return /\.docx$/i.test(String(note.fileName || '')) ||
    String(note.fileType || '').toLowerCase() ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
}

function isEditableWordFile(file) {
  if (!file) return false;
  return /\.docx$/i.test(String(file.name || '')) ||
    String(file.type || '').toLowerCase() ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

async function uploadMaterialFile(fileData, fileName, fileType) {
  return api('/api/material/upload', {
    method: 'POST',
    body: JSON.stringify({
      fileData,
      fileName,
      fileType
    })
  });
}

function materialFileUrl(note) {
  if (!note) return '';

  return note.storagePath
    ? `/api/material/${encodeURIComponent(note.id)}`
    : note.fileData || '';
}

async function materialFileDataUrl(note) {
  if (!note?.storagePath) return note?.fileData || '';

  const response = await fetch(
    `/api/material/${encodeURIComponent(note.id)}`,
    { credentials: 'same-origin' }
  );

  if (!response.ok) {
    throw new Error('No se pudo leer el archivo guardado.');
  }

  const blob = await response.blob();
  return readFileAsDataUrl(blob);
}

async function readWordContent(fileData) {
  const result = await api('/api/material/docx/read', {
    method: 'POST',
    body: JSON.stringify({ fileData })
  });

  return result.text || '';
}

async function writeWordContent(text) {
  const result = await api('/api/material/docx/write', {
    method: 'POST',
    body: JSON.stringify({ text })
  });

  return result.fileData || '';
}

function decodeTextDataUrl(dataUrl = '') {
  const value = String(dataUrl);
  const comma = value.indexOf(',');
  if (comma < 0) return '';
  const metadata = value.slice(0, comma);
  const data = value.slice(comma + 1);
  try {
    if (/;base64/i.test(metadata)) {
      return decodeURIComponent(escape(window.atob(data)));
    }
    return decodeURIComponent(data);
  } catch {
    return '';
  }
}

function textDataUrl(value, fileType = 'text/plain') {
  return `data:${fileType || 'text/plain'};charset=utf-8,${encodeURIComponent(value)}`;
}

function openMaterialForm(noteId = null) {
  editingNoteId = noteId;

  const existing = noteId
    ? state.notes.find((note) => note.id === noteId)
    : null;

  const isFile = existing?.type !== 'link';
  // El contenido se edita únicamente desde la ventana "Editar contenido".
  // Estas variables mantienen compatible la plantilla mientras se elimina
  // ese bloque del formulario de alta.
  const editableText = false;
  const editableTextContent = '';
  const wordMaterial = false;

  openDialog(
    existing ? 'Editar material' : 'Agregar material',
    `
      <form id="material-form">
        <div class="field">
          <label for="material-title">Nombre del material</label>
          <input class="input" id="material-title" required value="${escapeHtml(existing?.title || '')}">
        </div>

        <div class="field">
          <label for="material-subject">Materia</label>
          <select class="select" id="material-subject" required>
            ${subjectOptions(existing?.subjectId || '')}
          </select>
        </div>

        <div class="field">
          <label for="material-kind">Qué querés agregar</label>
          <select class="select" id="material-kind">
            <option value="file" ${isFile ? 'selected' : ''}>Subir un archivo</option>
            <option value="link" ${existing?.type === 'link' ? 'selected' : ''}>Guardar un enlace</option>
          </select>
        </div>

        <div class="field ${isFile ? '' : 'hidden'}" id="material-file-field">
          <label for="material-file">Archivo</label>
          <input class="input" id="material-file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.csv,.json,.xml,.html,.css,.js,.ts,.yaml,.yml,image/*">
          <small>${existing ? 'Elegí otro archivo si querés reemplazar el actual.' : 'PDF, imágenes y documentos. Máximo 10 MB.'}</small>
        </div>

        <div class="field ${existing ? 'hidden' : (isFile ? '' : 'hidden')}" id="material-content-field" data-editable-text="${editableText ? 'true' : 'false'}" data-word-editor="${wordMaterial ? 'true' : 'false'}">
          <label for="material-content">Contenido editable</label>
          <textarea class="input material-content-editor" id="material-content" rows="12" placeholder="Escribí el contenido del archivo">${escapeHtml(editableTextContent)}</textarea>
          <small>${wordMaterial ? 'Podés editar el contenido del Word y guardarlo nuevamente como .docx.' : editableText ? 'Podés editar el texto y guardar los cambios.' : 'Podés escribir o pegar acá el contenido que quieras conservar junto al archivo. Para reemplazar el PDF original, subí una nueva versión.'}</small>
        </div>

        <div class="field ${existing?.type === 'link' ? '' : 'hidden'}" id="material-link-field">
          <label for="material-link">Enlace</label>
          <input class="input" id="material-link" type="url" placeholder="https://..." value="${escapeHtml(existing?.body || '')}">
        </div>

        <div class="field">
          <label for="material-tags">Etiquetas</label>
          <input class="input" id="material-tags" placeholder="teoría, parcial">
        </div>

        <div class="field">
          <label for="material-folder">Unidad o carpeta dentro de la materia</label>
          <input class="input" id="material-folder" list="material-folder-options" placeholder="Por ejemplo: Primera Unidad">
          <datalist id="material-folder-options">
            ${materialUnitOptions()}
          </datalist>
          <small>Se guardará como Materia &gt; Unidad.</small>
        </div>

        <div class="dialog-actions">
          <button type="button" class="button" data-action="close-dialog">Cancelar</button>
          <button class="button primary">Guardar material</button>
        </div>
      </form>
    `
  );

  // El contenido se edita únicamente desde "Editar contenido".
  $('#material-content-field')?.remove();

  if (existing) {
    $('#material-tags').value =
      (existing.tags || []).join(', ');
    $('#material-folder').value =
      existing.folder || '';

    if (wordMaterial && (existing.fileData || existing.storagePath)) {
      materialFileDataUrl(existing)
        .then(readWordContent)
        .then((text) => {
          const content = $('#material-content');
          if (content) content.value = text;
        })
        .catch(() => {});
    }
  }
}

function openMaterialContentForm(noteId) {
  const existing = state.notes.find((note) => note.id === noteId);

  if (!existing || existing.type === 'link') return;

  const wordMaterial = isEditableWordMaterial(existing);
  const editableText = isEditableTextMaterial(existing);
  const savedContent = existing.body || (
    editableText
      ? decodeTextDataUrl(existing.fileData)
      : ''
  );
  const initialContent = /<[a-z][\s\S]*>/i.test(savedContent)
    ? sanitizeRichText(savedContent)
    : plainTextToRichText(savedContent);

  openDialog(
    'Editar contenido',
    `
      <form id="material-content-form">
        <div class="content-editor-intro">
          <strong>${escapeHtml(existing.title || 'Material')}</strong>
          <small>${wordMaterial ? 'Se guardará nuevamente como archivo .docx.' : editableText ? 'Podés modificar el texto y guardarlo.' : 'El contenido se guarda como texto asociado al archivo.'}</small>
        </div>
        <div class="field full">
          <label for="material-content-only">Contenido</label>
          <div class="rich-editor" data-editor>
            <div class="rich-toolbar" role="toolbar" aria-label="Formato del contenido">
              <button type="button" class="rich-tool" data-editor-command="bold" title="Negrita"><b>N</b></button>
              <button type="button" class="rich-tool" data-editor-command="italic" title="Cursiva"><i>C</i></button>
              <button type="button" class="rich-tool" data-editor-command="underline" title="Subrayado"><u>S</u></button>
              <button type="button" class="rich-tool" data-editor-command="formatBlock" data-editor-value="h2" title="Título">T1</button>
              <button type="button" class="rich-tool" data-editor-command="formatBlock" data-editor-value="h3" title="Subtítulo">T2</button>
              <button type="button" class="rich-tool" data-editor-command="insertUnorderedList" title="Lista">Lista</button>
              <button type="button" class="rich-tool" data-editor-command="insertOrderedList" title="Lista numerada">Numerada</button>
              <button type="button" class="rich-tool" data-editor-command="createLink" title="Agregar enlace">Enlace</button>
            </div>
            <div
              class="rich-editor-content"
              id="material-content-only"
              contenteditable="true"
              role="textbox"
              aria-multiline="true"
              data-placeholder="Escribí el contenido acá..."
            >${initialContent}</div>
          </div>
        </div>
        <div class="dialog-actions">
          <button type="button" class="button" data-action="close-dialog">Cancelar</button>
          <button class="button primary">Guardar contenido</button>
        </div>
      </form>
    `
  );

  if (wordMaterial && (existing.fileData || existing.storagePath)) {
    materialFileDataUrl(existing)
      .then(readWordContent)
      .then((text) => {
        const content = $('#material-content-only');
        if (content && !content.textContent.trim()) {
          content.innerHTML = plainTextToRichText(text);
        }
      })
      .catch(() => {});
  }

  if (editableText && !existing.body && existing.storagePath) {
    materialFileDataUrl(existing)
      .then((dataUrl) => decodeTextDataUrl(dataUrl))
      .then((text) => {
        const content = $('#material-content-only');
        if (content && !content.textContent.trim()) {
          content.innerHTML = plainTextToRichText(text);
        }
      })
      .catch(() => {});
  }

}

async function submitMaterialContent() {
  const existing = state.notes.find((note) => note.id === editingNoteId);
  const editor = $('#material-content-only');
  const content = editor ? sanitizeRichText(editor.innerHTML) : '';
  const plainContent = richTextToPlainText(content);

  if (!existing) return;

  if (isEditableWordMaterial(existing)) {
    const generatedFileData = await writeWordContent(plainContent);
    const fileName = /\.docx$/i.test(String(existing.fileName || ''))
      ? existing.fileName
      : `${existing.title || 'material'}.docx`;
    const uploaded = await uploadMaterialFile(
      generatedFileData,
      fileName,
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );

    existing.fileData = uploaded.storageEnabled
      ? ''
      : generatedFileData;
    existing.storagePath = uploaded.storageEnabled
      ? uploaded.storagePath
      : '';
    existing.fileName = uploaded.fileName || fileName;
    existing.fileType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    existing.fileSize = uploaded.fileSize || Math.round(generatedFileData.length * 0.75);
  } else if (isEditableTextMaterial(existing)) {
    const generatedFileData = textDataUrl(
      plainContent,
      existing.fileType || 'text/plain'
    );
    const fileName = existing.fileName || `${existing.title || 'material'}.txt`;
    const uploaded = await uploadMaterialFile(
      generatedFileData,
      fileName,
      existing.fileType || 'text/plain'
    );

    existing.fileData = uploaded.storageEnabled
      ? ''
      : generatedFileData;
    existing.storagePath = uploaded.storageEnabled
      ? uploaded.storagePath
      : '';
    existing.fileName = uploaded.fileName || fileName;
    existing.fileSize = new Blob([plainContent]).size;
  }

  existing.body = content;
  existing.updatedAt = new Date().toISOString();
  await save();
  editingNoteId = null;
  closeDialog();
  renderAll();
}

async function submitSubject() {
  const courseGrade =
    numberOrNull($('#course-grade').value);

  const finalGrade =
    numberOrNull($('#final-grade').value);

  const threshold =
    numberOrNull(
      state.career.promotionThreshold
    );

  const passingMinimum =
    numberOrNull(state.career.passingMinimum) ?? 4;

  const finalMinimum =
    numberOrNull(state.career.finalMinimum) ?? passingMinimum;

  let status =
    $('#subject-status').value;

  if (finalGrade !== null) {
    status =
      finalGrade >= finalMinimum
        ? 'approvedFinal'
        : 'retake';
  } else if (courseGrade !== null) {
    if (threshold !== null && courseGrade >= threshold) {
      status = 'promoted';
    } else if (courseGrade >= passingMinimum) {
      status = 'pendingFinal';
    } else {
      status = 'retake';
    }
  }

  const subject = {
    id:
      editingSubjectId ||
      `s-${crypto.randomUUID()}`,
    name: $('#subject-name').value.trim(),
    code: $('#subject-code').value.trim(),
    teacher: $('#subject-teacher').value.trim(),
    year: Number($('#subject-year').value) || 1,
    term: $('#subject-term').value.trim(),
    courseGrade,
    finalGrade,
    status
  };

  if (editingSubjectId) {
    Object.assign(
      subjectById(editingSubjectId),
      subject
    );
  } else {
    state.subjects.push(subject);
  }

  await save();
  closeDialog();
  renderAll();
}

async function submitEvent() {
  state.events.push({
    id: `e-${crypto.randomUUID()}`,
    title: $('#event-title').value.trim(),
    type: $('#event-type').value,
    subjectId: $('#event-subject').value,
    date: $('#event-date').value,
    time: $('#event-time').value,
    color: $('#event-color').value,
    reminder: '14 días antes'
  });

  await save();
  closeDialog();
  renderAll();
}

async function deleteEvent(id) {
  const normalizedId = String(id || '');
  const calendarEvent = state.events.find(
    (item) => String(item.id) === normalizedId
  );

  if (!calendarEvent) {
    throw new Error('No se encontró el evento que querés eliminar.');
  }

  if (!window.confirm(`¿Querés eliminar "${calendarEvent.title || 'este evento'}"?`)) {
    return;
  }

  const previousEvents = state.events;
  const nextEvents = state.events.filter(
    (item) => String(item.id) !== normalizedId
  );

  setActiveStudyCollection('events', nextEvents);

  try {
    await save();

    if (state.events.some(
      (item) => String(item.id) === normalizedId
    )) {
      throw new Error('El servidor no confirmó la eliminación del evento.');
    }

    renderAll();
  } catch (error) {
    setActiveStudyCollection('events', previousEvents);
    renderAll();
    throw error;
  }
}

async function submitNote() {
  const folder = $('#note-folder').value.trim();
  const editor = $('#note-body');

  if (folder && !state.folders.includes(folder)) {
    state.folders.push(folder);
  }

  const updated = {
    id: editingNoteId || `n-${crypto.randomUUID()}`,
    title: $('#note-title').value.trim(),
    subjectId: $('#note-subject').value,
    type: 'text',
    body: sanitizeRichText(editor.innerHTML),
    fileName: '',
    fileData: '',
    tags: $('#note-tags').value
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    folder,
    createdAt: state.notes.find((note) => note.id === editingNoteId)?.createdAt || new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString()
  };

  const existingIndex = state.notes.findIndex((note) => note.id === editingNoteId);
  if (existingIndex >= 0) {
    state.notes[existingIndex] = { ...state.notes[existingIndex], ...updated };
  } else {
    state.notes.unshift(updated);
  }

  await save();
  editingNoteId = null;
  closeDialog();
  renderAll();
}

async function submitMaterial() {
  const kind = $('#material-kind').value;
  const file = $('#material-file').files[0];
  const link = safeExternalUrl($('#material-link').value);
  const existing = editingNoteId
    ? state.notes.find((note) => note.id === editingNoteId)
    : null;
  const materialContent = '';
  const editingTextContent = false;

  if (kind === 'file' && !file && !existing?.fileData && !existing?.storagePath) {
    throw new Error('Elegí un archivo para subir.');
  }

  if (kind === 'link' && !link) {
    throw new Error('Ingresá un enlace válido que empiece con https:// o http://.');
  }

  if (file && file.size > 10 * 1024 * 1024) {
    throw new Error('El archivo supera 10 MB.');
  }

  const folder = $('#material-folder').value.trim();

  if (folder && !state.folders.includes(folder)) {
    state.folders.push(folder);
  }

  const complete = async (
    fileData = existing?.fileData || '',
    fileType = existing?.fileType || '',
    storagePath = existing?.storagePath || '',
    fileSize = existing?.fileSize || 0
  ) => {
    const nextFileData = editingTextContent
      ? textDataUrl(materialContent, existing.fileType || 'text/plain')
      : fileData;

    const updated = {
      id: existing?.id || `n-${crypto.randomUUID()}`,
      title: $('#material-title').value.trim(),
      subjectId: $('#material-subject').value,
      type: kind,
      body: kind === 'link'
        ? link
        : existing
          ? String(existing.body || '').trim()
          : String(materialContent || '').trim(),
      fileName: kind === 'file'
        ? file?.name || existing?.fileName || ''
        : '',
      fileData: kind === 'file' ? nextFileData : '',
      storagePath: kind === 'file' ? storagePath : '',
      fileType: kind === 'file'
        ? fileType || file?.type || existing?.fileType || ''
        : '',
      fileSize: kind === 'file'
        ? editingTextContent
          ? new Blob([materialContent]).size
          : fileSize || file?.size || existing?.fileSize || 0
        : 0,
      tags: $('#material-tags').value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      folder,
      createdAt: existing?.createdAt || new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString()
    };

    if (existing) {
      Object.assign(existing, updated);
    } else {
      state.notes.unshift(updated);
    }

    await save();
    editingNoteId = null;
    closeDialog();
    renderAll();
  };

  if (kind === 'link') {
    await complete();
    return;
  }

  if (!file && (existing?.fileData || existing?.storagePath)) {
    await complete(
      existing.fileData || '',
      existing.fileType || '',
      existing.storagePath || '',
      existing.fileSize || 0
    );
    return;
  }

  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const rawFileData = reader.result;
      const uploaded = await uploadMaterialFile(
        rawFileData,
        file.name,
        file.type
      );

      await complete(
        uploaded.storageEnabled ? '' : rawFileData,
        uploaded.fileType || file.type,
        uploaded.storageEnabled ? uploaded.storagePath : '',
        uploaded.fileSize || file.size
      );
    } catch (error) {
      alert(error.message);
    }
  };
  reader.onerror = () => alert('No se pudo leer el archivo.');
  reader.readAsDataURL(file);
}

async function submitStudy() {
  ensureCareer();

  const values = getCareerFormValues('study');
  const type = $('#study-type').value;

  if (!values.careerName) {
    throw new Error(
      'Completá el nombre de la carrera, curso o estudio.'
    );
  }

  const existing = editingStudyId
    ? state.studyPlans.find(
        (study) => study.id === editingStudyId
      )
    : null;

  const study = {
    id:
      editingStudyId ||
      `study-${crypto.randomUUID()}`,
    type,
    title: values.careerName,
    career: values,
    subjects: existing?.subjects || [],
    events: existing?.events || [],
    notes: existing?.notes || [],
    folders: existing?.folders || [],
    projects: existing?.projects || [],
    schedule: existing?.schedule || []
  };

  if (existing) {
    Object.assign(existing, study);
  } else {
    state.studyPlans.push(study);
  }

  if (!state.activeStudyId) {
    state.activeStudyId = study.id;
  }

  if (state.activeStudyId === study.id) {
    state.career = study.career;
    state.subjects = study.subjects;
    state.events = study.events;
    state.notes = study.notes;
    state.folders = study.folders;
    state.projects = study.projects;
    state.schedule = study.schedule;
  }

  await save();
  editingStudyId = null;
  closeDialog();
  renderAll();
  navigate('profile');
}

async function submitProfile() {
  const career =
    getCareerFormValues('profile');

  if (
    !career.universityName ||
    !career.careerName
  ) {
    throw new Error(
      'Completá la universidad y la carrera.'
    );
  }

  if (
    $('#profile-promotion-enabled').value === 'yes' &&
    career.promotionThreshold === null
  ) {
    throw new Error(
      'Indicá la nota mínima de promoción.'
    );
  }

  const file =
    $('#profile-photo').files[0];

  if (file && file.size > 2 * 1024 * 1024) {
    throw new Error(
      'La foto supera 2 MB.'
    );
  }

  const saveProfile = async (avatarData) => {
    const result = await api('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({
        name: $('#profile-name').value.trim(),
        avatarData
      })
    });

    user = result.user;

    // La carrera visible y la carrera del estudio activo deben actualizarse
    // juntas. Si solo actualizamos state.career, save() ejecuta
    // syncActiveStudy() y vuelve a copiar los datos anteriores del estudio.
    const activeStudy = state.studyPlans.find(
      (study) => study.id === state.activeStudyId
    );
    const mergedCareer = {
      ...(activeStudy?.career || state.career),
      ...career
    };

    if (activeStudy) {
      activeStudy.career = mergedCareer;
    }

    state.career = mergedCareer;

    await save();

    paintIdentity();
    renderProfile();

    $('#profile-error').textContent =
      'Perfil guardado correctamente.';
  };

  if (!file) {
    await saveProfile(user.avatarData || '');
    return;
  }

  const reader = new FileReader();
  reader.onload = () => saveProfile(reader.result);
  reader.readAsDataURL(file);
}

function notificationCandidates() {
  const now = new Date();

  return state.events
    .filter((event) => isUpcomingEvent(event, now))
    .map((event) => ({
      event,
      days: daysUntil(event.date)
    }))
    .filter(
      (item) =>
        item.days >= 0 &&
        item.days <= 14
    )
    .sort(
      (a, b) => a.days - b.days
    );
}

const notificationKey = (event) =>
  `${event.id}:${event.date}:${event.type || 'otro'}`;

function unreadNotificationCandidates(active = notificationCandidates()) {
  const read = new Set(
    state.settings.notificationReadKeys || []
  );

  return active.filter(
    ({ event }) => !read.has(notificationKey(event))
  );
}

async function markNotificationsRead() {
  const active = notificationCandidates();
  const read = new Set(
    state.settings.notificationReadKeys || []
  );
  const previousSize = read.size;

  active.forEach(({ event }) => {
    read.add(notificationKey(event));
  });

  state.settings.notificationReadKeys =
    [...read].slice(-300);
  renderNotifications();

  if (read.size !== previousSize) {
    await save();
    renderNotifications();
  }
}

function renderNotifications() {
  if (!user || !state) {
    return;
  }

  const active =
    notificationCandidates();
  const unread =
    unreadNotificationCandidates(active);

  $('.notification-trigger').dataset.action =
    'open-notifications';

  $('#notification-count').textContent =
    unread.length;

  $('#notification-count').classList.toggle(
    'hidden',
    unread.length === 0
  );

  $('#notification-list').innerHTML =
    active.length
      ? active
          .slice(0, 6)
          .map(
            ({ event, days }) => `
              <span class="notification-item">
                <b>${escapeHtml(event.title)}</b>
                <small>Faltan ${days} días</small>
              </span>
            `
          )
          .join('')
      : '<span class="notification-empty muted">No hay avisos próximos.</span>';
}

function checkNotifications() {
  if (!user || !state) {
    return;
  }

  const storageKey =
    `mifacu-notifications-${user.id}`;

  const sent = new Set(
    JSON.parse(
      localStorage.getItem(storageKey) || '[]'
    )
  );

  const today = isoDate(new Date());

  notificationCandidates().forEach(
    ({ event, days }) => {
      const key = `${event.id}:${today}`;

      if (sent.has(key)) {
        return;
      }

      sent.add(key);

      if (
        'Notification' in window &&
        Notification.permission === 'granted' &&
        !pushSubscriptionActive
      ) {
        void showLocalReminder(event, days);
      }
    }
  );

  localStorage.setItem(
    storageKey,
    JSON.stringify([...sent].slice(-200))
  );

  renderNotifications();
}

function supportsWebPush() {
  return 'Notification' in window &&
    'serviceWorker' in navigator &&
    'PushManager' in window;
}

function urlBase64ToUint8Array(value) {
  const padding = '='.repeat((4 - value.length % 4) % 4);
  const base64 = `${value}${padding}`
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const raw = window.atob(base64);

  return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}

async function ensurePushServiceWorker() {
  const existing = await navigator.serviceWorker.getRegistration('/');
  if (existing) return existing;

  await navigator.serviceWorker.register('/sw.js');
  return navigator.serviceWorker.ready;
}

function notificationSettingsButton() {
  return document.querySelector(
    '[data-action="enable-notifications"], [data-action="disable-notifications"]'
  );
}

function paintPushNotificationSettings() {
  const text = $('#notification-permission-text');
  const button = notificationSettingsButton();

  if (!text || !button) return;

  if (pushStatusLoading) {
    text.textContent = 'Comprobando el estado de este dispositivo…';
    button.textContent = 'Comprobando…';
    button.disabled = true;
    return;
  }

  if (!supportsWebPush()) {
    text.textContent = 'Este navegador no admite notificaciones Web Push.';
    button.textContent = 'No disponible';
    button.disabled = true;
    return;
  }

  if (!pushConfig) {
    text.textContent = pushStatusError ||
      'Todavía no pudimos comprobar la configuración de notificaciones.';
    button.dataset.action = 'enable-notifications';
    button.textContent = 'Reintentar';
    button.disabled = false;
    return;
  }

  if (!pushConfig.enabled) {
    text.textContent = 'Los avisos con MiFoco abierto siguen disponibles. Para recibirlos con la aplicación cerrada falta configurar Web Push en el servidor.';
    button.textContent = 'Configuración pendiente';
    button.disabled = true;
    return;
  }

  if (Notification.permission === 'denied') {
    text.textContent = 'El navegador bloqueó los avisos. Habilitalos desde la configuración del sitio para continuar.';
    button.textContent = 'Permiso bloqueado';
    button.disabled = true;
    return;
  }

  button.disabled = false;

  if (pushSubscriptionActive) {
    text.textContent = pushStatusError ||
      'Este dispositivo recibirá recordatorios aunque MiFoco esté cerrada.';
    button.dataset.action = 'disable-notifications';
    button.textContent = 'Desactivar notificaciones';
    return;
  }

  text.textContent = pushStatusError ||
    'Activá este dispositivo para recibir recordatorios aunque MiFoco esté cerrada.';
  button.dataset.action = 'enable-notifications';
  button.textContent = 'Activar notificaciones';
}

async function refreshPushNotificationSettings() {
  if (!user) return;

  pushStatusLoading = true;
  pushStatusError = '';
  paintPushNotificationSettings();

  try {
    if (!supportsWebPush()) {
      pushConfig = { enabled: false };
      pushSubscriptionActive = false;
      return;
    }

    pushConfig = await api('/api/push/config');

    if (!pushConfig.enabled) {
      pushSubscriptionActive = false;
      return;
    }

    const registration = await ensurePushServiceWorker();
    const subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      pushSubscriptionActive = false;
      return;
    }

    await api('/api/push/subscriptions', {
      method: 'POST',
      body: JSON.stringify({ subscription: subscription.toJSON() })
    });
    pushSubscriptionActive = true;
  } catch (error) {
    pushSubscriptionActive = false;
    pushStatusError = `No pudimos comprobar Web Push: ${error.message}`;
  } finally {
    pushStatusLoading = false;
    paintPushNotificationSettings();
  }
}

async function showLocalReminder(event, days) {
  const body = days === 0
    ? `Hoy: ${event.title}`
    : days === 1
    ? `Mañana: ${event.title}`
    : `Faltan ${days} días: ${event.title}`;
  const options = {
    body,
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: `mifacu-local-${event.id}`,
    data: { url: '/#calendar' }
  };

  try {
    const registration = await ensurePushServiceWorker();
    await registration.showNotification('MiFoco', options);
  } catch {
    try { new Notification('MiFoco', options); } catch {}
  }
}

async function enableNotifications() {
  if (!supportsWebPush()) {
    throw new Error('Este navegador no admite notificaciones Web Push.');
  }

  pushStatusLoading = true;
  pushStatusError = '';
  paintPushNotificationSettings();

  try {
    pushConfig = pushConfig?.enabled
      ? pushConfig
      : await api('/api/push/config');

    if (!pushConfig.enabled || !pushConfig.publicKey) {
      throw new Error('Web Push todavía no está configurado en el servidor.');
    }

    const permission = Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();

    if (permission !== 'granted') {
      throw new Error('Necesitamos tu permiso para activar las notificaciones.');
    }

    const registration = await ensurePushServiceWorker();
    let subscription = await registration.pushManager.getSubscription();
    let subscriptionCreated = false;

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(pushConfig.publicKey)
      });
      subscriptionCreated = true;
    }

    try {
      await api('/api/push/subscriptions', {
        method: 'POST',
        body: JSON.stringify({ subscription: subscription.toJSON() })
      });
    } catch (error) {
      if (subscriptionCreated) {
        await subscription.unsubscribe().catch(() => false);
      }
      throw error;
    }

    pushSubscriptionActive = true;

    await api('/api/push/test', {
      method: 'POST',
      body: JSON.stringify({ endpoint: subscription.endpoint })
    });

    checkNotifications();
  } finally {
    pushStatusLoading = false;
    paintPushNotificationSettings();
  }
}

async function disableNotifications({ quiet = false } = {}) {
  if (!supportsWebPush()) return;

  if (!quiet) {
    pushStatusLoading = true;
    pushStatusError = '';
    paintPushNotificationSettings();
  }

  let serverError = null;

  try {
    const registration = await ensurePushServiceWorker();
    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      try {
        await api('/api/push/subscriptions', {
          method: 'DELETE',
          body: JSON.stringify({ endpoint: subscription.endpoint })
        });
      } catch (error) {
        serverError = error;
      }

      await subscription.unsubscribe().catch(() => false);
    }

    pushSubscriptionActive = false;

    if (serverError && !quiet) {
      throw serverError;
    }
  } finally {
    if (!quiet) {
      pushStatusLoading = false;
      paintPushNotificationSettings();
    }
  }
}

document.addEventListener('mousedown', (event) => {
  if (event.target.closest('[data-editor-command]')) {
    event.preventDefault();
  }
});

document.addEventListener(
  'click',
  async (event) => {
    const authTab =
      event.target.closest('.auth-tab[data-auth-mode]');

    if (authTab) {
      showAuth(authTab.dataset.authMode);
      return;
    }

    const editorTool = event.target.closest('[data-editor-command]');

    if (editorTool) {
      event.preventDefault();

      const command = editorTool.dataset.editorCommand;
      let value = editorTool.dataset.editorValue || null;

      if (command === 'createLink') {
        value = safeExternalUrl(
          window.prompt('Pegá la dirección del enlace:') || ''
        );

        if (!value) {
          return;
        }
      }

      document.execCommand(command, false, value);
      editorTool
        .closest('.rich-editor')
        ?.querySelector('.rich-editor-content')
        ?.focus();
      return;
    }

    const page =
      event.target.closest('[data-page]');

    if (page) {
      event.preventDefault();
      page.blur();

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }

      navigate(page.dataset.page);
      return;
    }

    const day =
      event.target.closest('[data-calendar-date]');

    if (day) {
      selectedCalendarDate =
        day.dataset.calendarDate;

      const date = new Date(
        `${selectedCalendarDate}T12:00:00`
      );

      calendarCursor = new Date(
        date.getFullYear(),
        date.getMonth(),
        1
      );

      renderCalendar();
      return;
    }

    const button =
      event.target.closest('[data-action]');

    if (!button) {
      return;
    }

    const action = button.dataset.action;

    if (action === 'open-notifications') {
      try {
        await markNotificationsRead();
      } catch (error) {
        alert(error.message);
      }
      return;
    }

    if (action === 'change-photo') {
      $('#profile-photo')?.click();
      return;
    }

    try {
      if (action === 'share-plan') {
        openShareForm('plan');
      }

      if (action === 'share-schedule') {
        openShareForm('schedule');
      }

      if (action === 'share-note') {
        openShareForm('material', button.dataset.id);
      }

      if (action === 'copy-share-link') {
        await copyShareLink();
      }

      if (action === 'copy-managed-share') {
        await copyManagedShareLink(button.dataset.token, button);
      }

      if (action === 'revoke-share') {
        await revokeShare(button.dataset.token);
      }

      if (action === 'save-shared') {
        await saveSharedToAccount();
      }

      if (action === 'new-subject') {
        openSubjectForm();
      }

      if (action === 'edit-subject') {
        openSubjectForm(button.dataset.id);
      }

      if (action === 'new-event') {
        openEventForm();
      }

      if (action === 'new-partial') {
        openPartialForm();
      }

      if (action === 'new-coursework') {
        openPartialForm(null, 'tp');
      }

      if (action === 'edit-partial') {
        openPartialForm(button.dataset.id);
      }

      if (action === 'delete-partial') {
        await deletePartial(button.dataset.id);
      }

      if (action === 'new-schedule-item') {
        openScheduleForm();
      }

      if (action === 'edit-schedule-item') {
        openScheduleForm(button.dataset.id);
      }

      if (action === 'delete-schedule-item') {
        await deleteScheduleItem(button.dataset.id);
      }

      if (action === 'new-note') {
        openNoteForm();
      }

      if (action === 'new-material') {
        openMaterialForm();
      }

      if (action === 'edit-note') {
        const note = state.notes.find(
          (item) => item.id === button.dataset.id
        );

        if (note?.type === 'text') {
          openNoteForm(note.id);
        } else if (note?.type === 'link' || note?.type === 'file') {
          openMaterialForm(note.id);
        }
      }

      if (action === 'edit-content') {
        editingNoteId = button.dataset.id;
        openMaterialContentForm(editingNoteId);
      }

      if (action === 'download-note') {
        await downloadNoteFile(button.dataset.id);
      }

      if (action === 'assistant-select-note') {
        const select = $('#assistant-note');
        if (select) select.value = button.dataset.id || '';
        $('#assistant-result')?.classList.add('hidden');
        return;
      }

      if (action.startsWith('assistant-')) {
        const assistantAction = action.replace('assistant-', '');

        if (assistantAction === 'copy') {
          await copyAssistantResult();
        } else {
          await askAssistant(assistantAction);
        }
      }

      if (action === 'export-materials') {
        exportMaterials();
      }

      if (action === 'new-project') {
        openProjectForm();
      }

      if (action === 'edit-project') {
        openProjectForm(button.dataset.id);
      }

      if (action === 'delete-project') {
        await deleteProject(button.dataset.id);
      }

      if (action === 'new-study') {
        openStudyForm();
      }

      if (action === 'edit-study') {
        openStudyForm(button.dataset.id);
      }

      if (action === 'activate-study') {
        await activateStudy(button.dataset.id);
      }

      if (action === 'delete-study') {
        await deleteStudy(button.dataset.id);
      }

      if (action === 'new-status') {
        openStatusForm();
      }

      if (action === 'delete-status') {
        await deleteStatus(button.dataset.id);
      }

      if (action === 'close-dialog') {
        closeDialog();
      }

      if (action === 'logout') {
        await logout();
      }

      if (action === 'enable-notifications') {
        await enableNotifications();
      }

      if (action === 'disable-notifications') {
        await disableNotifications();
      }

      if (action === 'install-app') {
        await installApp();
      }

      if (action === 'previous-month') {
        calendarCursor = new Date(
          calendarCursor.getFullYear(),
          calendarCursor.getMonth() - 1,
          1
        );

        renderCalendar();
      }

      if (action === 'next-month') {
        calendarCursor = new Date(
          calendarCursor.getFullYear(),
          calendarCursor.getMonth() + 1,
          1
        );

        renderCalendar();
      }

      if (action === 'today-month') {
        const today = new Date();

        calendarCursor = new Date(
          today.getFullYear(),
          today.getMonth(),
          1
        );

        selectedCalendarDate =
          isoDate(today);

        renderCalendar();
      }

      if (action === 'pomodoro-toggle') {
        togglePomodoro();
      }

      if (action === 'pomodoro-reset') {
        resetPomodoroRuntime();
      }

      if (action === 'pomodoro-save-settings') {
        await savePomodoroSettings();
      }

      if (action === 'delete-event') {
        await deleteEvent(button.dataset.id);
      }

      if (action === 'delete-note') {
        await deleteNote(button.dataset.id);
      }

      if (action === 'reset-colors') {
        state.settings.statusColors =
          Object.fromEntries(
            statusEntries().map(
              ([key, value]) => [
                key,
                value.color
              ]
            )
          );

        await save();
        renderAll();
      }

      if (action === 'reset-calendar-colors') {
        state.settings.calendarColors =
          defaultCalendarColors();
        await save();
        renderAll();
      }

      if (action === 'export') {
        const blob = new Blob(
          [
            JSON.stringify(
              { user, state },
              null,
              2
            )
          ],
          { type: 'application/json' }
        );

        const link =
          document.createElement('a');

        link.href =
          URL.createObjectURL(blob);

        link.download =
          'mifoco-respaldo.json';

        link.click();
        URL.revokeObjectURL(link.href);
      }
    } catch (error) {
      alert(error.message);
    }
  }
);

document.addEventListener(
  'submit',
  async (event) => {
    event.preventDefault();

    try {
      if (event.target.id === 'auth-form') {
        await submitAuth();
      }

      if (event.target.id === 'subject-form') {
        await submitSubject();
      }

      if (event.target.id === 'event-form') {
        await submitEvent();
      }

      if (event.target.id === 'partial-form') {
        await submitPartial();
      }

      if (event.target.id === 'schedule-form') {
        await submitScheduleItem();
      }

      if (event.target.id === 'note-form') {
        await submitNote();
      }

      if (event.target.id === 'material-form') {
        await submitMaterial();
      }

      if (event.target.id === 'material-content-form') {
        await submitMaterialContent();
      }

      if (event.target.id === 'project-form') {
        await submitProject();
      }

      if (event.target.id === 'study-form') {
        await submitStudy();
      }

      if (event.target.id === 'status-form') {
        await submitStatus();
      }


      if (event.target.id === 'share-form') {
        await submitShare();
      }
      if (event.target.id === 'profile-form') {
        await submitProfile();
      }
    } catch (error) {
      if (event.target.id === 'auth-form') {
        $('#auth-error').textContent =
          error.message;
      } else if (
        event.target.id === 'profile-form'
      ) {
        $('#profile-error').textContent =
          error.message;
      } else {
        alert(error.message);
      }
    }
  }
);

document.addEventListener(
  'input',
  (event) => {
    if (event.target.id === 'event-color') {
      event.target.dataset.customized = 'true';
    }

    if (
      event.target.matches(
        '#subject-search, #note-search, #project-search, #assistant-search'
      )
    ) {
      renderAll();
    }
  }
);

document.addEventListener(
  'change',
  async (event) => {
    const id = event.target.id || '';

    if (
      [
        'subject-filter',
        'event-filter',
        'note-filter'
      ].includes(id)
    ) {
      renderAll();
    }

    if (id === 'material-kind') {
      const isFile = event.target.value === 'file';
      $('#material-file-field')?.classList.toggle('hidden', !isFile);
      $('#material-link-field')?.classList.toggle('hidden', isFile);
      $('#material-content-field')?.classList.toggle('hidden', !isFile);
    }

    if (id === 'material-file') {
      const file = event.target.files?.[0];
      const contentField = $('#material-content-field');
      const content = $('#material-content');

      if (contentField && content) {
        const editable = isEditableTextFile(file);
        // El campo también sirve para guardar texto asociado a un PDF, DOCX
        // u otro archivo que el navegador no puede modificar directamente.
        contentField.classList.remove('hidden');
        contentField.dataset.editableText = editable ? 'true' : 'false';
        contentField.dataset.wordEditor = isEditableWordFile(file) ? 'true' : 'false';

        if (isEditableWordFile(file) && file) {
          const fileData = await readFileAsDataUrl(file);
          content.value = await readWordContent(fileData);
        } else if (editable && file) {
          content.value = await file.text();
        } else if (!editable) {
          content.value = '';
        }
      }
    }

    if (id === 'partial-type') {
      $('#partial-custom-title-field')?.classList.toggle(
        'hidden',
        event.target.value !== 'other'
      );
    }

    if (id === 'event-type') {
      const colorInput = $('#event-color');

      if (colorInput?.dataset.customized !== 'true') {
        colorInput.value = calendarColor(event.target.value);
      }
    }

    const catalogPrefix = id.startsWith('study-')
      ? 'study'
      : 'profile';

    if (
      [
        `${catalogPrefix}-university`,
        `${catalogPrefix}-faculty`,
        `${catalogPrefix}-career`,
        `${catalogPrefix}-promotion-enabled`
      ].includes(id)
    ) {
      if (
        id === `${catalogPrefix}-promotion-enabled`
      ) {
        const threshold =
          $(`#${catalogPrefix}-promotion-threshold`);

        const enabled =
          event.target.value === 'yes';

        threshold.disabled = !enabled;

        if (!enabled) {
          threshold.value = '';
        }
      }

      updateCatalogFields(catalogPrefix);
    }

    if (id === 'profile-photo') {
      const file =
        event.target.files?.[0];

      if (!file) {
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        alert('La foto supera 2 MB.');
        event.target.value = '';
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        setProfileAvatar({
          name: user.name,
          avatarData: reader.result
        });
      };

      reader.readAsDataURL(file);
    }

    if (
      event.target.matches(
        '[data-career-status-label], [data-career-status-color]'
      )
    ) {
      ensureCareer();

      const status = state.career.statuses.find(
        (item) =>
          item.id ===
          (
            event.target.dataset.careerStatusLabel ||
            event.target.dataset.careerStatusColor
          )
      );

      if (status) {
        if (event.target.dataset.careerStatusLabel) {
          status.label =
            event.target.value.trim() || status.label;
        }

        if (event.target.dataset.careerStatusColor) {
          status.color = event.target.value;
        }

        await save();
        renderAll();
        navigate('profile', { updateUrl: false });
      }
    }

    if (
      event.target.matches('[data-status-color]')
    ) {
      const careerStatus = state.career.statuses.find(
        (item) =>
          item.id === event.target.dataset.statusColor
      );

      if (careerStatus) {
        careerStatus.color = event.target.value;
      }

      state.settings.statusColors[
        event.target.dataset.statusColor
      ] = event.target.value;

      await save();
      renderAll();
    }

    if (
      event.target.matches('[data-calendar-color]')
    ) {
      const category =
        event.target.dataset.calendarColor;

      if (CALENDAR_CATEGORIES[category]) {
        state.settings.calendarColors[category] =
          event.target.value;
        await save();
        renderAll();
      }
    }
  }
);

async function boot() {
  try {
    const auth = await api(
      '/api/auth/status'
    );

    if (!auth.authenticated) {
      showAuth(
        auth.setupRequired
          ? 'register'
          : 'login'
      );

      return;
    }

    user = auth.user;
    state = await api('/api/state');

    ensureCareer();
    resetPomodoroRuntime();
    const academicSetupRequired =
      needsAcademicSetup();
    showApp();
    ensureSchedulePage();
    navigate(
      academicSetupRequired
        ? 'profile'
        : pageFromLocation(),
      {
        updateUrl: academicSetupRequired
      }
    );
    renderAll();
    await consumePendingSharedPayload();
    await refreshPushNotificationSettings();
    checkNotifications();

    clearInterval(notificationTimer);
    notificationTimer =
      setInterval(checkNotifications, 60000);

  } catch (error) {
    $('#auth-error').textContent =
      'No pudimos cargar MiFoco. Intentá nuevamente en unos segundos.';

    showAuth('login');
  }
}

const sharedToken = sharedTokenFromLocation();

setupInstallPrompt();

if (sharedToken) {
  bootShared(sharedToken);
} else {
  boot();
}
