const fs = require('fs');
const path = require('path');
const os = require('os');

const LOW_SPEC_RAM_THRESHOLD_BYTES = Math.round(4.5 * 1024 * 1024 * 1024);
const LOW_SPEC_CPU_THRESHOLD = 4;
const PREF_FILENAME = 'verity-low-spec.json';

function isAutoLowSpecHardware() {
  try {
    const totalMem = os.totalmem();
    const cpuCount = Array.isArray(os.cpus()) ? os.cpus().length : 4;
    return totalMem <= LOW_SPEC_RAM_THRESHOLD_BYTES || cpuCount <= LOW_SPEC_CPU_THRESHOLD;
  } catch (_) {
    return false;
  }
}

function getPrefFilePath(app) {
  try {
    return path.join(app.getPath('userData'), PREF_FILENAME);
  } catch (_) {
    return null;
  }
}

function readLowSpecPreference(app) {
  const file = getPrefFilePath(app);
  if (!file || !fs.existsSync(file)) return 'auto';
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    const mode = String(parsed?.mode || '').toLowerCase();
    if (mode === 'on' || mode === 'off' || mode === 'auto') return mode;
  } catch (_) {}
  return 'auto';
}

function writeLowSpecPreference(app, mode) {
  const clean = mode === 'on' || mode === 'off' ? mode : 'auto';
  const file = getPrefFilePath(app);
  if (file) {
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify({ mode: clean }), 'utf8');
    } catch (_) {}
  }
  return getLowSpecProfile(app);
}

function getLowSpecProfile(app) {
  const preference = readLowSpecPreference(app);
  const autoDetected = isAutoLowSpecHardware();
  const effectiveLowSpec = preference === 'on' || (preference === 'auto' && autoDetected);
  let totalMemGb = 0;
  let cpuCores = 0;
  try {
    totalMemGb = Math.round((os.totalmem() / (1024 ** 3)) * 10) / 10;
    cpuCores = Array.isArray(os.cpus()) ? os.cpus().length : 0;
  } catch (_) {}
  return {
    preference,
    autoDetected,
    effectiveLowSpec,
    totalMemGb,
    cpuCores,
  };
}

/**
 * Applies safe GPU compatibility and memory-cap Chromium flags before app.whenReady().
 */
function configureElectronPerformance(app, logFn = () => {}) {
  const profile = getLowSpecProfile(app);
  app.commandLine.appendSwitch('disable-gpu-sandbox');
  app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion,MediaRouter');
  app.commandLine.appendSwitch('renderer-process-limit', '2');
  app.commandLine.appendSwitch('js-flags', `--max-old-space-size=${profile.effectiveLowSpec ? 384 : 512}`);

  if (profile.effectiveLowSpec) {
    app.commandLine.appendSwitch('enable-low-end-device-mode');
    app.commandLine.appendSwitch('disable-smooth-scrolling');
  }

  logFn(`[perf] Low-Spec Profile: mode=${profile.preference}, auto=${profile.autoDetected}, active=${profile.effectiveLowSpec} (${profile.totalMemGb} GB RAM, ${profile.cpuCores} cores)`);
  return profile;
}

function getServerForkOptions(profile) {
  return {
    execArgv: [`--max-old-space-size=${profile?.effectiveLowSpec ? 256 : 512}`],
    envOverrides: {
      VERITY_LOW_SPEC: profile?.effectiveLowSpec ? 'true' : 'false',
    },
  };
}

module.exports = {
  isAutoLowSpecHardware,
  getLowSpecProfile,
  writeLowSpecPreference,
  configureElectronPerformance,
  getServerForkOptions,
};
