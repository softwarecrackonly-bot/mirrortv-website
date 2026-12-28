// MirrorTV browser demo — simulated only. No network calls, no real AirPlay.
(function () {
  'use strict';

  var APP = document.getElementById('demo-app');
  if (!APP) return;

  var STORAGE_KEY = 'mirrortv-demo-v1';
  var PIN_STEPS = [
    '80% (Lowest Latency)',
    '85% (Lower Latency)',
    '90% (Balanced)',
    '95% (Better Stability)',
    '99% (Best Stability)'
  ];
  var SHARP_LABELS = { off: 'Off', low: 'Crisp', high: 'Ultra' };
  var SHARP_ORDER = ['off', 'low', 'high'];
  var CONNECTION_MODES = ['idle', 'mirror', 'music', 'photo'];
  var RES_SHORT = {
    auto: '1080p',
    '1280x720': '720p',
    '1920x1080': '1080p',
    '3840x2160': '4K',
    portrait: 'Portrait',
    landscape: 'Landscape'
  };

  var DEFAULTS = {
    theme: 'system',
    frameRateMatch: 'seamless',
    mirrorSharpness: 'low',
    resolution: 'auto',
    maxFps: 60,
    mirrorHdr: false,
    overscanned: false,
    autoFullscreen: true,
    oledPixelShift: true,
    preferHighestQuality: true,
    seekStep: 10,
    autoSubtitles: false,
    subtitleSize: 'medium',
    tunneledPlayback: false,
    h265: true,
    forceSwAlac: true,
    serverName: 'MirrorTV',
    deviceType: 'tv',
    serverPort: 7000,
    bootAutoStart: true,
    runInBackground: true,
    requirePin: false,
    allowNewConn: true,
    launchOnConnect: true,
    developerOptions: false,
    autoStart: true,
    keepScreenOn: true,
    allowFrameDrop: true,
    operatingRate: 'auto',
    lowLatency: false,
    audioAutoBuffer: true,
    audioAdaptiveStep: 4,
    audioCushionMs: 120,
    oboeBufferFrames: 0,
    statsHud: false,
    benchmarkLog: false,
    serverRunning: true,
    connection: 'idle'
  };

  var SETTINGS = [
    {
      title: 'Display',
      fields: [
        { type: 'chips', key: 'theme', title: 'App theme', desc: 'Choose the appearance of the MirrorTV interface', options: [{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }] },
        { type: 'chips', key: 'frameRateMatch', title: 'Match content frame rate', desc: 'Switch 4K TV refresh rate to match 24p/25p/50p/60p AirPlay video and eliminate judder', options: [{ value: 'off', label: 'Off' }, { value: 'seamless', label: 'Seamless' }, { value: 'always', label: 'Match HDMI' }] },
        { type: 'chips', key: 'mirrorSharpness', title: 'Mirroring upscale sharpness', desc: 'Contrast-adaptive sharpening (CAS) for crisper mirrored text and UI on 4K TVs', options: [{ value: 'off', label: 'Off' }, { value: 'low', label: 'Crisp' }, { value: 'high', label: 'Ultra' }] },
        { type: 'chips', key: 'resolution', title: 'Resolution', desc: 'Video resolution advertised to clients', options: [{ value: 'auto', label: 'Auto' }, { value: '1280x720', label: '1280×720' }, { value: '1920x1080', label: '1920×1080' }, { value: '3840x2160', label: '3840×2160' }, { value: 'portrait', label: 'Portrait' }, { value: 'landscape', label: 'Landscape' }] },
        { type: 'chips', key: 'maxFps', title: 'Maximum FPS', desc: 'Maximum frame rate advertised to clients', options: [{ value: '24', label: '24' }, { value: '30', label: '30' }, { value: '60', label: '60' }, { value: '120', label: '120' }] },
        { type: 'switch', key: 'mirrorHdr', title: 'Allow mirroring HDR passthrough', desc: 'Let HDR screen mirroring pass through to your HDR TV instead of forcing limited SDR' },
        { type: 'switch', key: 'overscanned', title: 'Overscanned', desc: 'Add pixel boundary for full-screen overscan displays' },
        { type: 'switch', key: 'autoFullscreen', title: 'Enter fullscreen automatically', desc: 'Enter fullscreen when a client connects' },
        { type: 'switch', key: 'oledPixelShift', title: 'OLED pixel shift', desc: 'Gently drift idle receiver and music screens to help prevent OLED burn-in' }
      ]
    },
    {
      title: 'Playback & Subtitles',
      fields: [
        { type: 'switch', key: 'preferHighestQuality', title: 'Prefer highest 4K bitrate', desc: 'Start adaptive HLS streams at the highest supported quality right away' },
        { type: 'chips', key: 'seekStep', title: 'Remote seek step', desc: 'Seconds skipped per D-pad left/right, rewind, or fast-forward press', options: [{ value: '5', label: '5s' }, { value: '10', label: '10s' }, { value: '15', label: '15s' }, { value: '30', label: '30s' }] },
        { type: 'switch', key: 'autoSubtitles', title: 'Enable subtitles automatically', desc: 'Turn on matching language captions when an AirPlay stream includes subtitles' },
        { type: 'chips', key: 'subtitleSize', title: 'Subtitle size', desc: 'Text size for AirPlay video captions', options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }] },
        { type: 'switch', key: 'tunneledPlayback', title: 'Tunneled video playback', desc: 'Use hardware A/V tunneling on Android TV for tighter 4K HDR sync (experimental)' }
      ]
    },
    {
      title: 'Decode',
      fields: [
        { type: 'switch', key: 'h265', title: 'H.265 (HEVC)', desc: 'Enable H.265 video decoding if device supports it' },
        { type: 'switch', key: 'forceSwAlac', title: 'Force software ALAC decoder', desc: 'Always use software ALAC decoder instead of hardware decoder, may affect audio latency' }
      ]
    },
    {
      title: 'Server',
      fields: [
        { type: 'text', key: 'serverName', title: 'Server name', desc: 'Name shown in the AirPlay list on your iPhone, iPad, or Mac', maxlength: 24 },
        { type: 'chips', key: 'deviceType', title: 'Receiver mode', desc: 'TV receiver shows mirroring, video and photos. Speaker advertises a HomePod-style audio device and is audio-only.', options: [{ value: 'tv', label: 'TV receiver' }, { value: 'speaker', label: 'Speaker' }] },
        { type: 'number', key: 'serverPort', title: 'Server port', desc: 'Preferred port for the server. It tries the next free port if this one is busy.', min: 1, max: 65535 },
        { type: 'switch', key: 'bootAutoStart', title: 'Start server at boot', desc: 'Start the AirPlay server when the device starts' },
        { type: 'switch', key: 'runInBackground', title: 'Run in background', desc: 'Keep the server running after leaving the app' }
      ]
    },
    {
      title: 'Connection',
      fields: [
        { type: 'switch', key: 'requirePin', title: 'Require PIN (Beta)', desc: 'Require 4-digit PIN for each new connection' },
        { type: 'switch', key: 'allowNewConn', title: 'Allow new connections', desc: 'Drop current client when a new one connects' },
        { type: 'switch', key: 'launchOnConnect', title: 'Open this application on connect', desc: 'Show the screen when a client connects' }
      ]
    },
    {
      title: 'Developer',
      fields: [
        { type: 'switch', key: 'developerOptions', title: 'Developer options', desc: 'Show options for advanced users' },
        { type: 'switch', key: 'autoStart', title: 'Start server automatically', desc: 'Start the AirPlay server when the app launches', devOnly: true },
        { type: 'switch', key: 'keepScreenOn', title: 'Keep screen on', desc: 'Prevent sleeping while a client is connected', devOnly: true },
        { type: 'switch', key: 'allowFrameDrop', title: 'MediaFormat.KEY_ALLOW_FRAME_DROP', desc: 'Allow video decoders to drop frames internally to keep up on Android 10+', devOnly: true },
        { type: 'chips', key: 'operatingRate', title: 'MediaFormat.KEY_OPERATING_RATE', desc: 'Request maximum operating rate from decoder', options: [{ value: 'auto', label: 'Auto' }, { value: 'on', label: 'On' }, { value: 'off', label: 'Off' }], devOnly: true },
        { type: 'switch', key: 'lowLatency', title: 'Low latency', desc: 'Use low-latency audio decoding for output; this uses more power and CPU', devOnly: true },
        { type: 'switch', key: 'audioAutoBuffer', title: 'Automatic software audio buffer size', desc: 'Adaptively tune the software audio buffer according to network conditions and device performance.', devOnly: true },
        { type: 'range', key: 'audioAdaptiveStep', title: 'Audio buffer jitter target', desc: 'Lower values mean less latency. Higher values mean more stability.', devOnly: true, visible: function (s) { return s.developerOptions && s.audioAutoBuffer; }, min: 0, max: 4, step: 1 },
        { type: 'number', key: 'audioCushionMs', title: 'Software audio buffer (ms)', desc: 'Buffer to absorb network and decoder jitter, from 1 to 1000 ms.', devOnly: true, visible: function (s) { return s.developerOptions && !s.audioAutoBuffer; }, min: 1, max: 1000 },
        { type: 'number', key: 'oboeBufferFrames', title: 'Hardware output buffer (frames)', desc: 'Stream buffer between the app and the audio device. Keep at 0 for automatic sizing (0 to 8192).', devOnly: true, min: 0, max: 8192 },
        { type: 'switch', key: 'statsHud', title: 'Show debug overlay', desc: 'Overlay stream stats on video: codec, FPS, bitrate, jitter, frames, drops', devOnly: true },
        { type: 'switch', key: 'benchmarkLog', title: 'Enable debug logging', desc: 'Log stream stats to logcat: codec, FPS, bitrate, jitter, frames, drops', devOnly: true }
      ]
    }
  ];

  var FIELD_MAP = {};
  SETTINGS.forEach(function (group) {
    group.fields.forEach(function (field) {
      FIELD_MAP[field.key] = field;
    });
  });

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function fmtTime(ts) {
    var d = new Date(ts);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function seedLogs() {
    var now = Date.now();
    return [
      { t: now - 3000, m: 'AirPlay server started on port 7000' },
      { t: now - 2000, m: 'mDNS registered: MirrorTV._airplay._tcp' },
      { t: now - 1000, m: 'Display: 1920×1080 @ 60Hz (HDR)' },
      { t: now, m: 'Receiver ready for AirPlay' }
    ];
  }

  function freshState() {
    var state = {};
    Object.keys(DEFAULTS).forEach(function (key) { state[key] = DEFAULTS[key]; });
    state.logs = seedLogs();
    return state;
  }

  function validStoredValue(field, value) {
    if (field.type === 'switch') return typeof value === 'boolean' ? value : undefined;
    if (field.type === 'chips') {
      for (var i = 0; i < field.options.length; i += 1) {
        if (String(field.options[i].value) === String(value)) {
          return field.key === 'maxFps' || field.key === 'seekStep' ? Number(value) : field.options[i].value;
        }
      }
      return undefined;
    }
    if (field.type === 'range' || field.type === 'number') {
      if (typeof value !== 'number' || !isFinite(value)) return undefined;
      var num = Math.round(value);
      if (num < field.min || num > field.max) return undefined;
      return num;
    }
    if (field.type === 'text') {
      if (typeof value !== 'string') return undefined;
      var text = value.trim();
      if (!text) return undefined;
      if (field.maxlength && text.length > field.maxlength) text = text.slice(0, field.maxlength);
      return text;
    }
    return undefined;
  }

  function loadState() {
    var base = freshState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) return base;
      Object.keys(FIELD_MAP).forEach(function (key) {
        if (!Object.prototype.hasOwnProperty.call(data, key)) return;
        var value = validStoredValue(FIELD_MAP[key], data[key]);
        if (value !== undefined) base[key] = value;
      });
      if (typeof data.serverRunning === 'boolean') base.serverRunning = data.serverRunning;
      if (CONNECTION_MODES.indexOf(data.connection) !== -1) base.connection = data.connection;
      if (!base.serverRunning) base.connection = 'idle';
      if (base.deviceType === 'speaker' && (base.connection === 'mirror' || base.connection === 'photo')) base.connection = 'idle';
      if (Array.isArray(data.logs)) {
        base.logs = data.logs.filter(function (entry) {
          return entry && typeof entry.m === 'string' && entry.m.trim() !== '' && typeof entry.t === 'number' && isFinite(entry.t);
        }).map(function (entry) {
          return { t: entry.t, m: entry.m.slice(0, 240) };
        }).slice(-60);
      }
    } catch (err) {
      return freshState();
    }
    return base;
  }

  var state = loadState();
  var pendingConnection = null;
  var lastPinTrigger = null;
  var toastTimer = null;
  var refreshTimer = null;
  var lastPreviewKey = '';

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) { /* private mode or storage full */ }
  }

  var els = {
    app: APP,
    tabs: Array.prototype.slice.call(APP.querySelectorAll('.demo-tab')),
    views: Array.prototype.slice.call(APP.querySelectorAll('.demo-view')),
    logCount: document.getElementById('log-count'),
    logList: document.getElementById('log-list'),
    logEmpty: document.getElementById('log-empty'),
    settingsScroll: document.getElementById('settings-scroll'),
    groups: document.getElementById('settings-groups'),
    sideStatusWrap: document.getElementById('side-status-wrap'),
    sideStatus: document.getElementById('side-status'),
    modeBadge: document.getElementById('mode-badge'),
    overviewCard: document.getElementById('overview-card'),
    overviewKicker: document.getElementById('overview-kicker'),
    overviewTitle: document.getElementById('overview-title'),
    overviewHelp: document.getElementById('overview-help'),
    overviewSub: document.getElementById('overview-sub'),
    chipDisplay: document.getElementById('chip-display'),
    chipCodec: document.getElementById('chip-codec'),
    chipPin: document.getElementById('chip-pin'),
    stagePreview: document.getElementById('stage-preview'),
    previewBody: document.getElementById('preview-body'),
    statsHud: document.getElementById('stats-hud'),
    hudVideo: document.getElementById('hud-video'),
    hudBitrate: document.getElementById('hud-bitrate'),
    hudBuffer: document.getElementById('hud-buffer'),
    hudClients: document.getElementById('hud-clients'),
    btnServer: document.getElementById('btn-server'),
    btnServerLabel: document.getElementById('btn-server-label'),
    btnRefresh: document.getElementById('btn-refresh'),
    btnRefreshLabel: document.getElementById('btn-refresh-label'),
    btnSharp: document.getElementById('btn-sharp'),
    btnSharpLabel: document.getElementById('btn-sharp-label'),
    btnStats: document.getElementById('btn-stats'),
    displaySummary: document.getElementById('display-summary'),
    displayCodec: document.getElementById('display-codec'),
    toast: document.getElementById('demo-toast'),
    pinModal: document.getElementById('pin-modal'),
    pinCode: document.getElementById('pin-code'),
    pinOk: document.getElementById('pin-ok'),
    pinCancel: document.getElementById('pin-cancel'),
    tryButtons: Array.prototype.slice.call(document.querySelectorAll('.try-btn')),
    tryNote: document.getElementById('try-note'),
    btnReset: document.getElementById('btn-reset-demo'),
    btnClearLogs: document.getElementById('btn-clear-logs'),
    btnExportLogs: document.getElementById('btn-export-logs')
  };

  function toast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('show');
    }, 2200);
  }

  function addLog(message) {
    state.logs.push({ t: Date.now(), m: message });
    if (state.logs.length > 60) state.logs.splice(0, state.logs.length - 60);
  }

  function renderLogs() {
    if (!els.logList) return;
    els.logList.textContent = '';
    var count = state.logs.length;
    els.logEmpty.hidden = count > 0;
    els.logCount.hidden = count === 0;
    els.logCount.textContent = count > 99 ? '99+' : String(count);
    var fragment = document.createDocumentFragment();
    state.logs.slice().reverse().forEach(function (entry) {
      var li = document.createElement('li');
      var time = document.createElement('span');
      time.className = 'log-time';
      time.textContent = fmtTime(entry.t);
      var msg = document.createElement('span');
      msg.className = 'log-msg';
      msg.textContent = entry.m;
      li.appendChild(time);
      li.appendChild(msg);
      fragment.appendChild(li);
    });
    els.logList.appendChild(fragment);
  }

  function fieldControlHtml(field) {
    var key = field.key;
    if (field.type === 'switch') {
      return '<button type="button" class="switch" role="switch" aria-checked="false" data-switch="' + key + '" aria-label="' + esc(field.title) + '"></button>';
    }
    if (field.type === 'chips') {
      var chips = field.options.map(function (option) {
        return '<button type="button" class="chip-btn" data-chip-key="' + key + '" data-chip-value="' + esc(option.value) + '" aria-pressed="false">' + esc(option.label) + '</button>';
      }).join('');
      return '<div class="chip-row" role="group" aria-label="' + esc(field.title) + '">' + chips + '</div>';
    }
    if (field.type === 'range') {
      return '<div class="range-wrap"><input class="app-range" type="range" data-range="' + key + '" min="' + field.min + '" max="' + field.max + '" step="' + field.step + '" aria-label="' + esc(field.title) + '"><output class="range-output" data-range-out="' + key + '"></output></div>';
    }
    var inputClass = 'app-input' + (field.type === 'number' ? ' is-short' : '');
    var attrs = 'type="' + (field.type === 'number' ? 'number' : 'text') + '" class="' + inputClass + '" data-input="' + key + '" aria-label="' + esc(field.title) + '"';
    if (field.maxlength) attrs += ' maxlength="' + field.maxlength + '"';
    if (field.type === 'number') attrs += ' min="' + field.min + '" max="' + field.max + '" inputmode="numeric"';
    if (key === 'serverName') attrs += ' autocomplete="off" spellcheck="false"';
    return '<input ' + attrs + '>';
  }

  function renderSettings() {
    if (!els.groups) return;
    var html = SETTINGS.map(function (group) {
      var rows = group.fields.map(function (field) {
        var stacked = field.type === 'chips' || field.type === 'range';
        var control = fieldControlHtml(field);
        var controlHtml = stacked
          ? '<div class="setting-control setting-control-wide">' + control + '</div>'
          : '<div class="setting-control">' + control + '</div>';
        return '<div class="setting-row' + (stacked ? ' is-stacked' : '') + '" data-row="' + field.key + '">' +
          '<div class="setting-text"><strong>' + esc(field.title) + '</strong>' +
          (field.desc ? '<small>' + esc(field.desc) + '</small>' : '') + '</div>' +
          controlHtml + '</div>';
      }).join('');
      return '<section class="setting-group"><h3>' + esc(group.title) + '</h3><div class="setting-card">' + rows + '</div></section>';
    }).join('');
    els.groups.innerHTML = html;
  }

  function syncSettingsUI() {
    if (!els.groups) return;
    Array.prototype.forEach.call(els.groups.querySelectorAll('[data-row]'), function (row) {
      var field = FIELD_MAP[row.dataset.row];
      if (!field) return;
      var visible = true;
      if (field.visible) visible = !!field.visible(state);
      else if (field.devOnly) visible = !!state.developerOptions;
      row.hidden = !visible;
    });
    Array.prototype.forEach.call(els.groups.querySelectorAll('[data-switch]'), function (btn) {
      btn.setAttribute('aria-checked', state[btn.dataset.switch] ? 'true' : 'false');
    });
    Array.prototype.forEach.call(els.groups.querySelectorAll('[data-chip-key]'), function (btn) {
      var key = btn.dataset.chipKey;
      var selected = String(state[key]) === btn.dataset.chipValue;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
    Array.prototype.forEach.call(els.groups.querySelectorAll('[data-input]'), function (input) {
      var key = input.dataset.input;
      if (document.activeElement !== input) input.value = state[key];
    });
    Array.prototype.forEach.call(els.groups.querySelectorAll('[data-range]'), function (input) {
      var key = input.dataset.range;
      if (document.activeElement !== input) input.value = state[key];
    });
    Array.prototype.forEach.call(els.groups.querySelectorAll('[data-range-out]'), function (output) {
      var key = output.dataset.rangeOut;
      output.textContent = PIN_STEPS[Number(state[key])] || '';
    });
  }

  function fieldValueLabel(key, value) {
    var field = FIELD_MAP[key];
    if (!field) return String(value);
    if (field.type === 'chips') {
      for (var i = 0; i < field.options.length; i += 1) {
        if (String(field.options[i].value) === String(value)) return field.options[i].label;
      }
      return String(value);
    }
    if (field.type === 'switch') return value ? 'On' : 'Off';
    if (field.type === 'range') return PIN_STEPS[Number(value)] || String(value);
    return String(value);
  }

  function resolvedTheme() {
    if (state.theme === 'system') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return state.theme === 'light' ? 'light' : 'dark';
  }

  function renderPreview(mode) {
    var resShort = RES_SHORT[state.resolution] || '1080p';
    if (mode === 'mirror') {
      var colors = ['#ff6b6b', '#4dabf7', '#51cf66', '#ffd43b', '#845ef7', '#ff922b', '#f06595', '#20c997', '#5c7cfa', '#fa5252', '#fcc419', '#748ffc'];
      var icons = colors.map(function (c) { return '<i style="--c:' + c + '"></i>'; }).join('');
      return '<div class="preview-mirror">' +
        '<div class="phone-mock" aria-hidden="true"><div class="phone-notch"></div><div class="phone-time">9:41</div>' +
        '<div class="phone-icons">' + icons + '</div>' +
        '<div class="phone-dock"><i></i><i></i><i></i><i></i></div></div>' +
        '<div class="preview-caption"><strong>iPhone screen</strong><span>Mirrored at ' + esc(resShort) + ' · ' + esc(state.maxFps) + 'Hz</span></div>' +
        '</div>';
    }
    if (mode === 'music') {
      return '<div class="preview-music">' +
        '<div class="album-art" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div>' +
        '<div class="now-playing-copy"><span class="mini-label">NOW PLAYING</span><strong>Midnight Drive</strong>' +
        '<span>MirrorTV Demo · AAC-ELD</span><div class="progress"><i></i></div>' +
        '<div class="time-row"><span>1:12</span><span>3:48</span></div></div></div>';
    }
    if (mode === 'photo') {
      return '<div class="preview-photo">' +
        '<svg viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Demo landscape photo">' +
        '<defs><linearGradient id="demoSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2a6c"/><stop offset=".55" stop-color="#b8467a"/><stop offset="1" stop-color="#fdbb6b"/></linearGradient>' +
        '<linearGradient id="demoWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#28417e"/><stop offset="1" stop-color="#0c1736"/></linearGradient></defs>' +
        '<rect width="640" height="240" fill="url(#demoSky)"/>' +
        '<circle cx="468" cy="112" r="40" fill="#ffe3a3" opacity=".9"/>' +
        '<path d="M0 190 L130 96 L250 190 Z" fill="#233264"/>' +
        '<path d="M150 190 L320 62 L490 190 Z" fill="#1a2752"/>' +
        '<path d="M390 190 L530 112 L640 190 Z" fill="#233264"/>' +
        '<rect y="182" width="640" height="58" fill="url(#demoWater)"/>' +
        '<path d="M450 182 L640 182 L640 210 Z" fill="#ffd18a" opacity=".16"/>' +
        '</svg>' +
        '<div class="preview-caption"><strong>AirPlay photo</strong><span>Shown full screen · 1920×1080</span></div></div>';
    }
    return '';
  }

  function connectionBlock(mode) {
    if (!state.serverRunning) {
      return { title: 'Start the server in Overview first', toast: 'Start the server first', log: 'Connection ignored: server is stopped' };
    }
    if (state.deviceType === 'speaker' && (mode === 'mirror' || mode === 'photo')) {
      return { title: 'Speaker mode is audio-only', toast: 'Speaker mode is audio-only', log: 'Connection rejected: Speaker mode is audio-only' };
    }
    if (state.connection !== 'idle' && mode !== 'idle' && mode !== state.connection && !state.allowNewConn) {
      return { title: 'Allow new connections is off', toast: 'New connections are turned off', log: 'New connection rejected: Allow new connections is off' };
    }
    return null;
  }

  function renderOverview() {
    var running = !!state.serverRunning;
    var conn = running ? state.connection : 'idle';
    var speaker = state.deviceType === 'speaker';
    var active = running && conn !== 'idle';
    var resShort = RES_SHORT[state.resolution] || '1080p';
    var badge, kicker, title, help, sub;

    if (!running) {
      badge = 'Stopped';
      kicker = 'Stopped';
      title = 'Server stopped';
      help = 'Press Start to make this TV available for AirPlay.';
      sub = 'Your settings are saved.';
    } else if (conn === 'mirror') {
      badge = 'Mirroring';
      kicker = 'Connected · 1 client';
      title = 'Mirroring iPhone';
      help = 'Your iPhone screen is on the TV in this demo.';
      sub = 'Mirrored at ' + resShort + ' · ' + state.maxFps + 'Hz';
    } else if (conn === 'music') {
      badge = 'Music';
      kicker = 'Connected · 1 client';
      title = 'Now playing';
      help = 'Midnight Drive — MirrorTV Demo';
      sub = 'AAC-ELD · Stereo · Volume 70%';
    } else if (conn === 'photo') {
      badge = 'Photo';
      kicker = 'Connected · 1 client';
      title = 'AirPlay photo';
      help = 'A photo is shown full screen on the TV in this demo.';
      sub = '1920×1080 · JPEG';
    } else if (speaker) {
      badge = 'Speaker';
      kicker = 'Ready';
      title = 'Speaker ready';
      help = 'Play music from your iPhone, iPad, or Mac. Choose ' + state.serverName + ' in the AirPlay menu.';
      sub = 'Speaker mode is audio-only.';
    } else {
      badge = 'Ready';
      kicker = 'Ready';
      title = 'Ready for AirPlay';
      help = 'Open Control Center → Screen Mirroring on your iPhone, or the AirPlay button in a video app. Choose ' + state.serverName + '.';
      sub = 'Connect both devices to the same Wi-Fi or local network.';
    }

    els.modeBadge.className = 'view-badge ' + (!running ? 'is-stopped' : active ? 'is-live' : 'is-ready');
    els.modeBadge.textContent = badge;
    els.overviewCard.className = 'overview-card' + (!running ? ' is-stopped' : active ? ' is-live' : '');
    els.overviewKicker.textContent = kicker;
    els.overviewTitle.textContent = title;
    els.overviewHelp.textContent = help;
    els.overviewSub.textContent = sub;

    els.chipDisplay.textContent = resShort + ' · ' + state.maxFps + 'Hz';
    els.chipCodec.textContent = state.h265 ? 'HEVC / H.264 HW' : 'H.264 HW';
    els.chipPin.hidden = !state.requirePin;

    els.stagePreview.hidden = !active;
    var previewKey = active ? conn + '|' + state.resolution + '|' + state.maxFps : '';
    if (previewKey !== lastPreviewKey) {
      els.previewBody.innerHTML = active ? renderPreview(conn) : '';
      lastPreviewKey = previewKey;
    }

    els.statsHud.hidden = !state.statsHud;
    els.btnStats.classList.toggle('is-active', !!state.statsHud);
    els.btnStats.setAttribute('aria-pressed', String(!!state.statsHud));
    if (state.statsHud) {
      var bitrate = state.resolution === '3840x2160' ? '42.0 Mbps' : state.resolution === '1280x720' ? '8.6 Mbps' : '18.4 Mbps';
      els.hudVideo.textContent = 'H.264 · ' + resShort + ' · ' + state.maxFps + ' FPS';
      els.hudBitrate.textContent = bitrate;
      els.hudBuffer.textContent = (state.audioAutoBuffer ? 120 : state.audioCushionMs) + ' ms';
      els.hudClients.textContent = active ? '1' : '0';
    }

    els.btnServerLabel.textContent = running ? 'Stop' : 'Start';
    els.btnSharpLabel.textContent = 'Sharp: ' + SHARP_LABELS[state.mirrorSharpness];
    els.sideStatusWrap.classList.toggle('is-stopped', !running);
    els.sideStatus.textContent = running ? 'Server running' : 'Server stopped';

    els.displaySummary.textContent = '1920×1080 · ' + state.maxFps + 'Hz · HDR';
    els.displayCodec.textContent = state.h265 ? 'H.264 / HEVC hardware decoding' : 'H.264 hardware decoding';

    els.tryButtons.forEach(function (btn) {
      var mode = btn.dataset.connection;
      var isActive = running && conn === mode;
      var block = connectionBlock(mode);
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
      btn.disabled = !!block;
      btn.title = block ? block.title : '';
    });

    var note;
    if (!running) note = 'The server is stopped. Start it in Overview first.';
    else if (speaker) note = 'Speaker mode accepts music only.';
    else if (conn !== 'idle') note = state.allowNewConn ? 'Connected. Choose Idle to disconnect, or try another mode.' : 'Connected. Choose Idle to disconnect first. New connections are off.';
    else note = 'These buttons fake an AirPlay sender. Nothing connects to a real device.';
    els.tryNote.textContent = note;
  }

  function applyState() {
    saveState();
    APP.dataset.theme = resolvedTheme();
    renderOverview();
    syncSettingsUI();
    renderLogs();
  }

  var lastAppFocus = null;

  function setSetting(key, value) {
    if (state[key] === value) return;
    var field = FIELD_MAP[key];
    var title = field ? field.title : key;
    state[key] = value;
    if (key === 'deviceType' && value === 'speaker' && (state.connection === 'mirror' || state.connection === 'photo')) {
      state.connection = 'idle';
      addLog('Screen mirroring stopped: Speaker mode is audio-only');
    }
    var label = fieldValueLabel(key, value);
    var message;
    if (key === 'serverName') message = 'Server name set to ' + value;
    else if (key === 'serverPort') message = 'Server port set to ' + value;
    else if (key === 'theme') message = 'Theme set to ' + label;
    else if (key === 'deviceType') message = 'Receiver mode set to ' + label;
    else if (key === 'mirrorSharpness') message = 'Mirroring sharpness set to ' + label;
    else if (key === 'statsHud') message = 'Debug overlay ' + (value ? 'on' : 'off');
    else if (key === 'developerOptions') message = 'Developer options ' + (value ? 'shown' : 'hidden');
    else message = 'Setting changed: ' + title + ' → ' + label;
    addLog(message);
    applyState();
  }

  function switchTab(tab) {
    els.tabs.forEach(function (btn) {
      var active = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    els.views.forEach(function (view) {
      var active = view.dataset.view === tab;
      view.classList.toggle('is-active', active);
      view.hidden = !active;
    });
  }

  function openPinModal(mode, trigger) {
    pendingConnection = mode;
    lastPinTrigger = trigger || null;
    els.pinCode.textContent = String(Math.floor(1000 + Math.random() * 9000));
    els.pinModal.hidden = false;
    addLog('AirPlay PIN requested for new connection');
    renderLogs();
    saveState();
    window.setTimeout(function () { els.pinOk.focus(); }, 0);
  }

  function closePinModal(refocus) {
    els.pinModal.hidden = true;
    pendingConnection = null;
    var target = lastPinTrigger && document.contains(lastPinTrigger) ? lastPinTrigger : els.tabs[0];
    lastPinTrigger = null;
    if (refocus && target) target.focus();
  }

  function confirmPin() {
    var mode = pendingConnection;
    var trigger = lastPinTrigger;
    addLog('PIN accepted');
    closePinModal(false);
    if (mode) startConnection(mode);
    else applyState();
    if (trigger && document.contains(trigger)) trigger.focus();
  }

  function cancelPin() {
    addLog('PIN entry cancelled');
    closePinModal(true);
    applyState();
    toast('Connection cancelled');
  }

  function startConnection(mode) {
    if (!state.serverRunning) return;
    var prev = state.connection;
    if (prev === mode) return;
    if (mode === 'idle') {
      if (prev !== 'idle') addLog('Client disconnected');
      state.connection = 'idle';
      applyState();
      toast('Disconnected (demo)');
      return;
    }
    if (prev !== 'idle') addLog('Previous client disconnected');
    state.connection = mode;
    if (mode === 'mirror') addLog('Client connected: iPhone (screen mirroring)');
    else if (mode === 'music') addLog('Client connected: iPhone (music)');
    else if (mode === 'photo') addLog('Photo received: Demo landscape (1920×1080)');
    applyState();
    toast(mode === 'mirror' ? 'Mirroring started (demo)' : mode === 'music' ? 'Music playing (demo)' : 'Photo cast (demo)');
  }

  function attemptConnection(mode, trigger) {
    if (!els.pinModal.hidden) return;
    if (mode === 'idle') {
      startConnection('idle');
      return;
    }
    if (state.connection === mode) return;
    var block = connectionBlock(mode);
    if (block) {
      toast(block.toast);
      addLog(block.log);
      applyState();
      return;
    }
    if (state.requirePin) {
      openPinModal(mode, trigger);
      return;
    }
    startConnection(mode);
  }

  function toggleServer() {
    if (state.serverRunning) {
      state.serverRunning = false;
      state.connection = 'idle';
      addLog('Server stopped');
      applyState();
      toast('Server stopped');
    } else {
      state.serverRunning = true;
      state.connection = 'idle';
      addLog('AirPlay server started on port ' + state.serverPort);
      addLog('mDNS registered: ' + state.serverName + '._airplay._tcp');
      applyState();
      toast('Server running');
    }
  }

  function refreshDiscovery() {
    if (!state.serverRunning) {
      toast('Start the server first');
      return;
    }
    addLog('mDNS discovery refreshed');
    applyState();
    toast('Discovery refreshed');
    els.btnRefreshLabel.textContent = 'Refreshed';
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(function () {
      els.btnRefreshLabel.textContent = 'Refresh Discovery';
    }, 1600);
  }

  function cycleSharpness() {
    var index = SHARP_ORDER.indexOf(state.mirrorSharpness);
    var next = SHARP_ORDER[(index + 1) % SHARP_ORDER.length];
    state.mirrorSharpness = next;
    addLog('Mirroring sharpness set to ' + SHARP_LABELS[next]);
    applyState();
    toast('Sharpness: ' + SHARP_LABELS[next]);
  }

  function toggleStats() {
    state.statsHud = !state.statsHud;
    addLog('Debug overlay ' + (state.statsHud ? 'on' : 'off'));
    applyState();
    toast(state.statsHud ? 'Stats overlay on' : 'Stats overlay off');
  }

  function resetDemo() {
    window.clearTimeout(refreshTimer);
    closePinModal(false);
    state = freshState();
    lastPreviewKey = '';
    switchTab('overview');
    applyState();
    els.btnRefreshLabel.textContent = 'Refresh Discovery';
    toast('Demo reset to defaults');
    if (els.tabs[0]) els.tabs[0].focus();
  }

  function clearLogs() {
    if (!state.logs.length) {
      toast('Logs are already empty');
      return;
    }
    state.logs = [];
    applyState();
    toast('Logs cleared');
  }

  function exportLogs() {
    if (!state.logs.length) {
      toast('Nothing to export');
      return;
    }
    var text = 'MirrorTV demo logs\n\n' + state.logs.map(function (entry) {
      return '[' + fmtTime(entry.t) + '] ' + entry.m;
    }).join('\n') + '\n';
    try {
      var blob = new Blob([text], { type: 'text/plain' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'mirrortv-demo-logs.txt';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast('Logs exported');
    } catch (err) {
      toast('Export is not supported in this browser');
    }
  }

  function commitInput(input) {
    var key = input.dataset.input;
    var field = FIELD_MAP[key];
    if (!field) return;
    var raw = input.value.trim();
    if (field.type === 'text') {
      if (!raw) {
        input.value = state[key];
        toast('Server name cannot be empty');
        return;
      }
      if (raw.length > field.maxlength) raw = raw.slice(0, field.maxlength);
      if (raw === state[key]) {
        input.value = state[key];
        return;
      }
      setSetting(key, raw);
      input.value = state[key];
      return;
    }
    var num = parseInt(raw, 10);
    if (isNaN(num) || num < field.min || num > field.max) {
      input.value = state[key];
      toast(key === 'serverPort' ? 'Port must be between 1 and 65535' : 'Enter a value from ' + field.min + ' to ' + field.max);
      return;
    }
    if (num === state[key]) {
      input.value = state[key];
      return;
    }
    setSetting(key, num);
    input.value = state[key];
  }

  function getFocusScope() {
    return !els.pinModal.hidden ? els.pinModal : APP;
  }

  function getFocusables() {
    var scope = getFocusScope();
    return Array.prototype.slice.call(scope.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
      return !el.disabled && !el.hidden && el.offsetParent !== null && !el.closest('[hidden]');
    });
  }

  function moveFocus(dir) {
    var list = getFocusables();
    if (!list.length) return;
    var active = document.activeElement;
    if (list.indexOf(active) === -1) {
      if (lastAppFocus && list.indexOf(lastAppFocus) !== -1) {
        active = lastAppFocus;
        active.focus();
      } else {
        list[0].focus();
        return;
      }
    }
    var current = active.getBoundingClientRect();
    var cx = current.left + current.width / 2;
    var cy = current.top + current.height / 2;
    var best = null;
    var bestScore = Infinity;
    list.forEach(function (el) {
      if (el === active) return;
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      var ex = rect.left + rect.width / 2;
      var ey = rect.top + rect.height / 2;
      var dx = ex - cx;
      var dy = ey - cy;
      var primary = 0;
      var secondary = 0;
      if (dir === 'left') {
        if (dx > -4) return;
        primary = -dx;
        secondary = Math.abs(dy);
      } else if (dir === 'right') {
        if (dx < 4) return;
        primary = dx;
        secondary = Math.abs(dy);
      } else if (dir === 'up') {
        if (dy > -4) return;
        primary = -dy;
        secondary = Math.abs(dx);
      } else {
        if (dy < 4) return;
        primary = dy;
        secondary = Math.abs(dx);
      }
      var score = primary + secondary * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    });
    if (best) best.focus();
  }

  function remoteOk() {
    if (!els.pinModal.hidden) {
      els.pinOk.click();
      return;
    }
    var active = document.activeElement;
    if (!APP.contains(active) || active === APP) {
      if (lastAppFocus && APP.contains(lastAppFocus) && lastAppFocus.offsetParent !== null) active = lastAppFocus;
      else {
        var list = getFocusables();
        if (list.length) list[0].focus();
        return;
      }
    }
    if (active.matches('input')) {
      active.focus();
      active.blur();
      return;
    }
    if (active.matches('button')) active.click();
  }

  function remoteBack() {
    if (!els.pinModal.hidden) {
      cancelPin();
      return;
    }
    var activeTab = els.tabs.filter(function (btn) { return btn.classList.contains('is-active'); })[0];
    if (activeTab && activeTab.dataset.tab !== 'overview') {
      switchTab('overview');
      toast('Overview');
    }
    if (els.tabs[0]) els.tabs[0].focus();
  }

  function onKeydown(event) {
    if (document.body.classList.contains('tour-open')) return;
    if (!els.pinModal.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelPin();
        return;
      }
      if (event.key === 'Tab') {
        var modalList = getFocusables();
        if (modalList.length) {
          event.preventDefault();
          var currentIndex = modalList.indexOf(document.activeElement);
          var nextIndex = (currentIndex + (event.shiftKey ? -1 : 1) + modalList.length) % modalList.length;
          modalList[nextIndex].focus();
        }
        return;
      }
    }

    if (event.key === 'Escape') {
      var activeTab = els.tabs.filter(function (btn) { return btn.classList.contains('is-active'); })[0];
      if (activeTab && activeTab.dataset.tab !== 'overview') {
        switchTab('overview');
        if (els.tabs[0]) els.tabs[0].focus();
      }
      return;
    }

    if (!APP.contains(document.activeElement)) return;
    var focused = document.activeElement;
    if (focused && focused.matches && focused.matches('input, textarea, select')) return;
    var dirs = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (dirs[event.key]) {
      event.preventDefault();
      moveFocus(dirs[event.key]);
    }
  }

  function init() {
    renderSettings();
    APP.dataset.theme = resolvedTheme();
    applyState();

    els.tabs.forEach(function (btn) {
      btn.addEventListener('click', function () { switchTab(btn.dataset.tab); });
    });
    els.tryButtons.forEach(function (btn) {
      btn.addEventListener('click', function () { attemptConnection(btn.dataset.connection, btn); });
    });
    els.btnServer.addEventListener('click', toggleServer);
    els.btnRefresh.addEventListener('click', refreshDiscovery);
    els.btnSharp.addEventListener('click', cycleSharpness);
    els.btnStats.addEventListener('click', toggleStats);
    els.btnReset.addEventListener('click', resetDemo);
    els.btnClearLogs.addEventListener('click', clearLogs);
    els.btnExportLogs.addEventListener('click', exportLogs);
    els.pinOk.addEventListener('click', confirmPin);
    els.pinCancel.addEventListener('click', cancelPin);
    els.pinModal.addEventListener('click', function (event) {
      if (event.target === els.pinModal) cancelPin();
    });

    if (els.groups) {
      els.groups.addEventListener('click', function (event) {
        var sw = event.target.closest('[data-switch]');
        if (sw) {
          var key = sw.dataset.switch;
          setSetting(key, !state[key]);
          return;
        }
        var chip = event.target.closest('[data-chip-key]');
        if (chip) {
          var chipKey = chip.dataset.chipKey;
          var raw = chip.dataset.chipValue;
          var value = raw;
          if (chipKey === 'maxFps' || chipKey === 'seekStep') value = Number(raw);
          setSetting(chipKey, value);
        }
      });

      els.groups.addEventListener('input', function (event) {
        var range = event.target.closest('[data-range]');
        if (!range) return;
        var key = range.dataset.range;
        state[key] = Number(range.value);
        var output = els.groups.querySelector('[data-range-out="' + key + '"]');
        if (output) output.textContent = PIN_STEPS[Number(range.value)] || '';
      });

      els.groups.addEventListener('change', function (event) {
        var range = event.target.closest('[data-range]');
        if (range) {
          var key = range.dataset.range;
          state[key] = Number(range.value);
          addLog('Setting changed: ' + FIELD_MAP[key].title + ' → ' + fieldValueLabel(key, state[key]));
          applyState();
          return;
        }
        var input = event.target.closest('[data-input]');
        if (input) commitInput(input);
      });

      els.groups.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && event.target.matches('[data-input]')) {
          event.preventDefault();
          event.target.blur();
        }
      });
    }

    document.querySelectorAll('[data-dpad]').forEach(function (btn) {
      btn.addEventListener('click', function () { moveFocus(btn.dataset.dpad); });
    });

    document.querySelectorAll('[data-remote]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.dataset.remote === 'ok') remoteOk();
        else remoteBack();
      });
    });

    document.addEventListener('focusin', function (event) {
      if (APP.contains(event.target) && event.target !== APP) lastAppFocus = event.target;
    });
    document.addEventListener('keydown', onKeydown);

    if (window.matchMedia) {
      var media = window.matchMedia('(prefers-color-scheme: light)');
      var onSchemeChange = function () {
        if (state.theme === 'system') APP.dataset.theme = resolvedTheme();
      };
      if (media.addEventListener) media.addEventListener('change', onSchemeChange);
      else if (media.addListener) media.addListener(onSchemeChange);
    }
  }

  init();
})();
