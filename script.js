/* ==========================================================================
   ESTADO DE LA APLICACIÓN - RED DE APRENDIZAJE
   ========================================================================== */
const state = {
  currentRole: 'participante', // 'participante' | 'entrevistado' | 'organizador'
  activeSubView: {
    participante: 'inicio',
    entrevistado: 'inicio',
    organizador: 'inicio'
  },
  activities: [
    {
      id: 1,
      title: 'Clase de C++',
      topic: 'programacion',
      effort: 'alto',
      effortLabel: 'Alto (1.5 h)',
      schedule: 'Lunes 18:00 • Práctica guiada',
      description: 'Estructuras de datos básicas y resolución de problemas paso a paso.'
    },
    {
      id: 2,
      title: 'Clase de Python y JS',
      topic: 'web',
      effort: 'medio',
      effortLabel: 'Medio (1 h)',
      schedule: 'Miércoles 19:00 • Taller práctico',
      description: 'Automatización de tareas con Python e interactividad básica en JavaScript.'
    },
    {
      id: 3,
      title: 'Clase de Física 2',
      topic: 'fisica',
      effort: 'bajo',
      effortLabel: 'Bajo (45 min)',
      schedule: 'Viernes 17:30 • Encuentro abierto',
      description: 'Fundamentos de electricidad y magnetismo explicados con ejemplos cotidianos.'
    }
  ],
  notifications: [
    {
      id: 1,
      title: 'Nuevo material compartido',
      body: 'Se subió la guía en letra grande para la Clase de C++.',
      unread: true
    },
    {
      id: 2,
      title: 'Recordatorio de encuentro',
      body: 'Tu actividad "Clase de Física 2" inicia este viernes a las 17:30.',
      unread: true
    }
  ],
  hashtagDictionary: {
    programacion: '#programacion: Aprenderás a crear instrucciones paso a paso para que una computadora resuelva tareas.',
    fisica: '#fisica: Estudio práctico de cómo funcionan la energía, la electricidad y el movimiento.',
    leyes: '#Leyes: Reglas comprobadas de la naturaleza que permiten predecir resultados.',
    prompts: '#prompts: Cómo redactar preguntas e instrucciones claras para obtener buenas respuestas de una IA.',
    ia: '#ia: Herramientas digitales capaces de analizar información y ayudarte a crear contenido o resolver problemas.',
    ciberseguridad: '#ciberseguridad: Buenas prácticas para proteger tus datos personales y evitar riesgos en internet.'
  }
};

/* Configuración de los 3 roles y el ciclo del botón del pie de página */
const roleConfig = {
  participante: {
    label: 'Participante',
    nextRole: 'entrevistado',
    nextButtonText: 'Cambiar a Entrevistado',
    navItems: [
      { id: 'inicio', label: 'INICIO' },
      { id: 'grabaciones-menu', label: '☰ GRABACIONES', isHamburger: true },
      { id: 'perfil', label: 'PERFIL' }
    ]
  },
  entrevistado: {
    label: 'Entrevistado',
    nextRole: 'organizador',
    nextButtonText: 'Cambiar a Organizador',
    navItems: [
      { id: 'inicio', label: 'INICIO' },
      { id: 'avances', label: 'AVANCES' },
      { id: 'perfil', label: 'PERFIL' }
    ]
  },
  organizador: {
    label: 'Organizador',
    nextRole: 'participante',
    nextButtonText: 'Cambiar a Participante',
    navItems: [
      { id: 'inicio', label: 'INICIO' },
      { id: 'organizadores', label: 'ORGANIZADORES' },
      { id: 'perfil', label: 'PERFIL' }
    ]
  }
};

/* ==========================================================================
   REFERENCIAS DEL DOM
   ========================================================================== */
const sessionStatusEl = document.getElementById('session-status');
const mainNavEl = document.getElementById('main-nav');
const switchRoleBtn = document.getElementById('btn-switch-role');
const activitiesGridEl = document.getElementById('participant-activities-grid');
const filterPanelEl = document.getElementById('filter-panel');
const effortFilterEl = document.getElementById('effort-filter');
const notifBadgeEl = document.getElementById('notif-badge');
const notifListEl = document.getElementById('notifications-list');
const toastEl = document.getElementById('toast');

/* ==========================================================================
   CAMBIO DE PANTALLAS (PARTICIPANTE -> ENTREVISTADO -> ORGANIZADOR)
   ========================================================================== */
function renderRole(role) {
  state.currentRole = role;
  const config = roleConfig[role];

  // Actualizar texto superior de sesión
  sessionStatusEl.innerHTML = `Inicio de sesión como <strong>${config.label}</strong>`;

  // Mostrar solo la pantalla activa
  document.querySelectorAll('.role-screen').forEach((screen) => {
    screen.classList.remove('active');
  });
  document.getElementById(`view-${role}`).classList.add('active');

  // Actualizar botón de cambio en la franja inferior
  switchRoleBtn.textContent = config.nextButtonText;

  // Renderizar los 3 cuadros de menú correspondientes
  renderNavigation(role);

  // Asegurar la subvista activa
  switchSubView(role, state.activeSubView[role]);
}

function renderNavigation(role) {
  const config = roleConfig[role];
  const currentSub = state.activeSubView[role];
  mainNavEl.innerHTML = '';

  config.navItems.forEach((item) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'nav-item-wrapper';

    if (item.isHamburger) {
      const isRecordingActive = currentSub === 'grabaciones' || currentSub === 'contenido';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nav-box ${isRecordingActive ? 'active' : ''}`;
      btn.textContent = item.label;
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-haspopup', 'true');

      const dropdown = document.createElement('div');
      dropdown.className = 'dropdown-menu hidden';
      dropdown.setAttribute('role', 'menu');
      dropdown.innerHTML = `
        <button type="button" class="dropdown-item" role="menuitem" data-sub="grabaciones">
          ▶ Grabaciones de clases
        </button>
        <button type="button" class="dropdown-item" role="menuitem" data-sub="contenido">
          📄 Contenido compartido
        </button>
      `;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !dropdown.classList.contains('hidden');
        dropdown.classList.toggle('hidden', isOpen);
        btn.setAttribute('aria-expanded', String(!isOpen));
      });

      dropdown.querySelectorAll('.dropdown-item').forEach((subBtn) => {
        subBtn.addEventListener('click', () => {
          dropdown.classList.add('hidden');
          btn.setAttribute('aria-expanded', 'false');
          switchSubView('participante', subBtn.dataset.sub);
        });
      });

      wrapper.appendChild(btn);
      wrapper.appendChild(dropdown);
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nav-box ${currentSub === item.id ? 'active' : ''}`;
      btn.textContent = item.label;
      btn.addEventListener('click', () => switchSubView(role, item.id));
      wrapper.appendChild(btn);
    }

    mainNavEl.appendChild(wrapper);
  });
}

function switchSubView(role, subViewId) {
  state.activeSubView[role] = subViewId;
  const prefixMap = {
    participante: 'part-sub-',
    entrevistado: 'ent-sub-',
    organizador: 'org-sub-'
  };

  const screen = document.getElementById(`view-${role}`);
  screen.querySelectorAll('.subview').forEach((sv) => sv.classList.remove('active'));

  const target = document.getElementById(`${prefixMap[role]}${subViewId}`);
  if (target) {
    target.classList.add('active');
  }

  renderNavigation(role);
}

/* ==========================================================================
   PANTALLA 1: ACTIVIDADES, FILTROS Y NOTIFICACIONES (PARTICIPANTE)
   ========================================================================== */
function renderParticipantActivities() {
  const masteredTopics = Array.from(
    document.querySelectorAll('input[name="mastered"]:checked')
  ).map((input) => input.value);

  const selectedEffort = effortFilterEl.value;

  const filtered = state.activities.filter((act) => {
    const alreadyMastered = masteredTopics.includes(act.topic);
    const matchesEffort = selectedEffort === 'todos' || act.effort === selectedEffort;
    return !alreadyMastered && matchesEffort;
  });

  if (filtered.length === 0) {
    activitiesGridEl.innerHTML = `
      <div class="info-box" style="grid-column: 1 / -1;">
        <h3>No hay actividades con los filtros seleccionados</h3>
        <p>Prueba desmarcando algún tema que ya dominas o cambiando el nivel de esfuerzo.</p>
      </div>
    `;
    return;
  }

  activitiesGridEl.innerHTML = filtered
    .map(
      (act) => `
      <article class="activity-card">
        <div>
          <span class="card-tag">Esfuerzo: ${act.effortLabel}</span>
          <h3 style="margin-top: 0.75rem;">${act.title}</h3>
          <p style="margin-top: 0.5rem;">${act.description}</p>
        </div>
        <div>
          <p class="card-meta">${act.schedule}</p>
          <button
            type="button"
            class="btn-primary btn-full"
            style="margin-top: 0.85rem;"
            onclick="showToast('Te has inscrito en ${act.title}.')"
          >
            Participar en actividad
          </button>
        </div>
      </article>
    `
    )
    .join('');
}

function renderNotifications() {
  const unreadCount = state.notifications.filter((n) => n.unread).length;
  notifBadgeEl.textContent = unreadCount;

  notifListEl.innerHTML = state.notifications
    .map(
      (n) => `
      <li class="notification-item ${n.unread ? 'unread' : ''}">
        <strong>${n.title}</strong>
        <p>${n.body}</p>
      </li>
    `
    )
    .join('');
}

/* ==========================================================================
   MODALES Y RETROALIMENTACIÓN VISUAL
   ========================================================================== */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('hidden');
  }
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.add('hidden'));
  const bellBtn = document.getElementById('btn-notifications');
  if (bellBtn) bellBtn.setAttribute('aria-expanded', 'false');
}

function openInfoModal(title, bodyText) {
  document.getElementById('info-modal-title').textContent = title;
  document.getElementById('info-modal-body').textContent = bodyText;
  openModal('modal-info');
}

let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3800);
}

/* ==========================================================================
   EVENTOS E INTERACCIONES
   ========================================================================== */
// Cambio de rol en la franja inferior
switchRoleBtn.addEventListener('click', () => {
  const next = roleConfig[state.currentRole].nextRole;
  renderRole(next);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Botones de retorno dentro de subvistas
document.querySelectorAll('[data-part-nav]').forEach((btn) => {
  btn.addEventListener('click', () => switchSubView('participante', btn.dataset.partNav));
});
document.querySelectorAll('[data-ent-nav]').forEach((btn) => {
  btn.addEventListener('click', () => switchSubView('entrevistado', btn.dataset.entNav));
});
document.querySelectorAll('[data-org-nav]').forEach((btn) => {
  btn.addEventListener('click', () => switchSubView('organizador', btn.dataset.orgNav));
});

// Toggle del panel de filtros (Participante)
document.getElementById('btn-toggle-filter').addEventListener('click', (e) => {
  const isHidden = filterPanelEl.classList.toggle('hidden');
  e.currentTarget.setAttribute('aria-expanded', String(!isHidden));
});

document.querySelectorAll('input[name="mastered"]').forEach((checkbox) => {
  checkbox.addEventListener('change', renderParticipantActivities);
});
effortFilterEl.addEventListener('change', renderParticipantActivities);

document.getElementById('btn-reset-filters').addEventListener('click', () => {
  document.querySelectorAll('input[name="mastered"]').forEach((cb) => (cb.checked = false));
  effortFilterEl.value = 'todos';
  renderParticipantActivities();
  showToast('Filtros restablecidos.');
});

// Notificaciones (campanita)
document.getElementById('btn-notifications').addEventListener('click', (e) => {
  renderNotifications();
  openModal('notifications-drawer');
  e.currentTarget.setAttribute('aria-expanded', 'true');
});

document.getElementById('btn-mark-read').addEventListener('click', () => {
  state.notifications.forEach((n) => (n.unread = false));
  renderNotifications();
  showToast('Todas las notificaciones fueron marcadas como leídas.');
});

// Preferencia de tamaño de letra para accesibilidad visual
document.getElementById('btn-toggle-font').addEventListener('click', (e) => {
  const isLarge = document.documentElement.classList.toggle('large-text');
  e.currentTarget.textContent = isLarge ? 'Restaurar tamaño normal' : 'Aumentar tamaño de letra';
  showToast(isLarge ? 'Texto ampliado para mejor lectura.' : 'Tamaño de texto estándar.');
});

// Entrevistado: Continuar actividades tras cierre inesperado
document.getElementById('btn-continue-activities').addEventListener('click', () => {
  document.getElementById('unexpected-logout-banner').classList.add('hidden');
  showToast('Sesión recuperada. Continuando "Clase de RUST" desde el 60%.');
});

// Entrevistado: Explicación simple al hacer clic en un hashtag
document.querySelectorAll('.hashtag-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    const explainer = document.getElementById('hashtag-explainer');
    const definition = state.hashtagDictionary[pill.dataset.tag];
    explainer.innerHTML = `<strong>Explicación simple:</strong> ${definition}`;
    explainer.classList.remove('hidden');
  });
});

// Organizador: Guardar configuración de actividad
document.getElementById('organizer-activity-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('org-title').value.trim();
  const capacity = document.getElementById('org-capacity').value;
  document.getElementById('org-attendees-count').textContent = `18 / ${capacity}`;
  showToast(`Actividad "${title}" guardada correctamente.`);
});

// Organizador: Botón Ajustar recursos
document.getElementById('btn-open-resources').addEventListener('click', () => {
  openModal('modal-resources');
});

document.getElementById('resources-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const kits = document.getElementById('res-kits').value;
  closeAllModals();
  showToast(`Recursos ajustados (${kits} materiales disponibles) sin conflictos.`);
});

// Organizador: Botón Notificación global (se refleja en la campanita de Participante)
document.getElementById('btn-open-global-notif').addEventListener('click', () => {
  openModal('modal-global-notif');
});

document.getElementById('global-notif-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const reason = document.getElementById('notif-reason').value;
  const message = document.getElementById('notif-message').value.trim();

  state.notifications.unshift({
    id: Date.now(),
    title: `Aviso del organizador: ${reason}`,
    body: message,
    unread: true
  });

  renderNotifications();
  document.getElementById('notif-message').value = '';
  closeAllModals();
  showToast('Notificación global enviada a todos los participantes.');
});

// Organizador: Contador dinámico de checklist de materiales
document.getElementById('org-checklist').addEventListener('change', () => {
  const boxes = document.querySelectorAll('#org-checklist input[type="checkbox"]');
  const checked = Array.from(boxes).filter((b) => b.checked).length;
  document.getElementById('org-materials-status').textContent = `${checked} / ${boxes.length}`;
});

// Cerrar modales y menús desplegables con clic fuera o tecla Escape
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', closeAllModals);
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-item-wrapper')) {
    document.querySelectorAll('.dropdown-menu').forEach((menu) => menu.classList.add('hidden'));
  }
  if (e.target.classList.contains('modal-overlay')) {
    closeAllModals();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAllModals();
    document.querySelectorAll('.dropdown-menu').forEach((menu) => menu.classList.add('hidden'));
  }
});

/* Inicialización */
renderRole('participante');
renderParticipantActivities();
renderNotifications();