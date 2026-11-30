const STORAGE_KEY = 'verity_low_spec_mode';

function normalizePreference(raw) {
  const val = String(raw || '').trim().toLowerCase();
  return val === 'on' || val === 'off' ? val : 'auto';
}

function detectBrowserLowSpec() {
  if (typeof navigator === 'undefined') return false;
  const mem = Number(navigator.deviceMemory);
  const cores = Number(navigator.hardwareConcurrency);
  return (Number.isFinite(mem) && mem > 0 && mem <= 4) || (Number.isFinite(cores) && cores > 0 && cores <= 4);
}

let preference = (() => {
  try {
    return normalizePreference(localStorage.getItem(STORAGE_KEY));
  } catch {
    return 'auto';
  }
})();

let hardwareInfo = {
  autoDetected: detectBrowserLowSpec(),
  totalMemGb: typeof navigator !== 'undefined' && Number.isFinite(Number(navigator.deviceMemory)) ? Number(navigator.deviceMemory) : 0,
  cpuCores: typeof navigator !== 'undefined' && Number.isFinite(Number(navigator.hardwareConcurrency)) ? Number(navigator.hardwareConcurrency) : 0,
};

function computeEffective(pref = preference, auto = hardwareInfo.autoDetected) {
  return pref === 'on' || (pref === 'auto' && Boolean(auto));
}

let effectiveLowSpec = computeEffective();
export const lowSpecListeners = new Set();

export function applyLowSpecDomClass(active) {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.classList.toggle('low-spec-mode', Boolean(active));
  }
}

applyLowSpecDomClass(effectiveLowSpec);

function emitLowSpecState() {
  effectiveLowSpec = computeEffective();
  applyLowSpecDomClass(effectiveLowSpec);
  const snapshot = getLowSpecState();
  lowSpecListeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch (_) {}
  });
}

export function getLowSpecState() {
  return {
    preference,
    isLowSpec: effectiveLowSpec,
    autoDetected: hardwareInfo.autoDetected,
    totalMemGb: hardwareInfo.totalMemGb,
    cpuCores: hardwareInfo.cpuCores,
  };
}

export const getIsLowSpec = () => effectiveLowSpec;

export async function setLowSpecPreference(nextMode) {
  const clean = normalizePreference(nextMode);
  preference = clean;
  try {
    localStorage.setItem(STORAGE_KEY, clean);
  } catch (_) {}
  emitLowSpecState();

  if (typeof window !== 'undefined' && typeof window.electronAPI?.setLowSpecPreference === 'function') {
    try {
      const profile = await window.electronAPI.setLowSpecPreference(clean);
      if (profile) {
        hardwareInfo = {
          autoDetected: Boolean(profile.autoDetected),
          totalMemGb: profile.totalMemGb || hardwareInfo.totalMemGb,
          cpuCores: profile.cpuCores || hardwareInfo.cpuCores,
        };
        emitLowSpecState();
      }
    } catch (_) {}
  }
  return getLowSpecState();
}

// Reconcile hardware specs and persisted Electron preference on startup
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      preference = normalizePreference(e.newValue);
      emitLowSpecState();
    }
  });

  if (typeof window.electronAPI?.getLowSpecProfile === 'function') {
    window.electronAPI
      .getLowSpecProfile()
      .then((profile) => {
        if (!profile) return;
        hardwareInfo = {
          autoDetected: Boolean(profile.autoDetected),
          totalMemGb: profile.totalMemGb || hardwareInfo.totalMemGb,
          cpuCores: profile.cpuCores || hardwareInfo.cpuCores,
        };
        let hasLocalOverride = false;
        try {
          hasLocalOverride = localStorage.getItem(STORAGE_KEY) !== null;
        } catch (_) {}
        if (!hasLocalOverride && profile.preference) {
          preference = normalizePreference(profile.preference);
          try {
            localStorage.setItem(STORAGE_KEY, preference);
          } catch (_) {}
        }
        emitLowSpecState();
      })
      .catch(() => {});
  }
}
