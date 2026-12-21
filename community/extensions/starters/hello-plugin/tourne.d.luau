-- tourne.d.luau: every call Tourne Desktop's plugin runtime answers, for your editor's completion.
-- Made from the runtime's own function tables (tools/plugins/make-luau-types.py); don't edit it by hand.
-- "needs" is what the person agrees to when they install your plugin: a call whose need they didn't
-- agree to is refused. The community bot reads the same calls and lists the needs on your card.
-- Arguments aren't typed yet (any); the README and the built-in plugins show how each call is used.

declare noctalia: {
  log: (...any) -> ...any,
  getConfig: (...any) -> ...any,
  setConfig: (...any) -> ...any,
  setUpdateInterval: (...any) -> ...any,
  tr: (...any) -> ...any,
  trp: (...any) -> ...any,
  readFile: (...any) -> ...any,
  -- needs: files
  writeFile: (...any) -> ...any,
  -- needs: files
  mkdirAll: (...any) -> ...any,
  -- needs: files
  removeFile: (...any) -> ...any,
  -- needs: files
  renameFile: (...any) -> ...any,
  fileExists: (...any) -> ...any,
  fileInfo: (...any) -> ...any,
  listDir: (...any) -> ...any,
  pluginDir: (...any) -> ...any,
  pluginDataDir: (...any) -> ...any,
  formatTime: (...any) -> ...any,
  timeFormat: (...any) -> ...any,
  dateFormat: (...any) -> ...any,
  isValidTimezone: (...any) -> ...any,
  nowMs: (...any) -> ...any,
  -- needs: notify
  notify: (...any) -> ...any,
  -- needs: notify
  notifyError: (...any) -> ...any,
  -- needs: clipboardWrite
  copyToClipboard: (...any) -> ...any,
  -- needs: clipboardRead
  clipboardText: (...any) -> ...any,
  isDarkMode: (...any) -> ...any,
  -- needs: clipboardRead
  saveClipboardImage: (...any) -> ...any,
  copyFile: (...any) -> ...any,
  -- needs: open
  openPath: (...any) -> ...any,
  getColor: (...any) -> ...any,
  -- needs: internet
  http: (...any) -> ...any,
  fuzzyScore: (...any) -> ...any,
  getSetting: (...any) -> ...any,
  expandPath: (...any) -> ...any,
  togglePanel: (...any) -> ...any,
  -- needs: systemInfo
  cpuCores: (...any) -> ...any,
  appIconPath: (...any) -> ...any,
  -- needs: systemInfo
  diskMounts: (...any) -> ...any,
  -- needs: program
  runAsync: (...any) -> ...any,
  -- needs: program
  runStream: (...any) -> ...any,
  commandExists: (...any) -> ...any,
  processMatches: (...any) -> ...any,
  -- needs: systemInfo
  systemStats: (...any) -> ...any,
  -- needs: systemInfo
  diskStats: (...any) -> ...any,
  outputs: (...any) -> ...any,
  focusedOutputName: (...any) -> ...any,
  wallpaperPath: (...any) -> ...any,
  wallpaperDirectory: (...any) -> ...any,
  -- needs: wallpaper
  setWallpaper: (...any) -> ...any,
  getenv: (...any) -> ...any,
  -- needs: program
  runInTerminal: (...any) -> ...any,
  readFileAsync: (...any) -> ...any,
  -- needs: internet, files
  download: (...any) -> ...any,
  openSettings: (...any) -> ...any,
  -- needs: wallpaper
  setWallpaperMask: (...any) -> ...any,
  testLog: (...any) -> ...any,
  testInput: (...any) -> ...any,
  testFrame: (...any) -> ...any,
  -- not answered on Windows yet: calling it fails with a plain message
  flatpakAppInstalled: (...any) -> ...any,
  -- not answered on Windows yet: calling it fails with a plain message
  portalAvailable: (...any) -> ...any,
  -- needs: wallpaper; not answered on Windows yet: calling it fails with a plain message
  setWallpaperEnabled: (...any) -> ...any,
  -- not answered on Windows yet: calling it fails with a plain message
  openColorPicker: (...any) -> ...any,
  -- needs: internet; not answered on Windows yet: calling it fails with a plain message
  httpStream: (...any) -> ...any,
  -- not answered on Windows yet: calling it fails with a plain message
  loadFont: (...any) -> ...any,
  sound: {
    -- needs: sound
    load: (...any) -> ...any,
    -- needs: sound
    play: (...any) -> ...any,
    -- needs: sound
    loop: (...any) -> ...any,
    -- needs: sound
    stop: (...any) -> ...any,
    -- needs: sound
    volume: (...any) -> ...any,
    -- needs: sound
    seek: (...any) -> ...any,
    -- needs: sound
    pause: (...any) -> ...any,
    -- needs: sound
    position: (...any) -> ...any,
    -- needs: sound
    length: (...any) -> ...any,
    -- needs: sound
    mode: (...any) -> ...any,
  },
  state: {
    set: (...any) -> ...any,
    get: (...any) -> ...any,
    watch: (...any) -> ...any,
  },
  json: {
    encode: (...any) -> ...any,
    decode: (...any) -> ...any,
  },
  string: {
    trim: (...any) -> ...any,
    urlEncode: (...any) -> ...any,
    urlDecode: (...any) -> ...any,
  },
}

declare tourne: {
  -- needs: systemInfo
  processes: (...any) -> ...any,
  -- needs: processes
  endProcess: (...any) -> ...any,
  -- needs: systemInfo
  gpus: (...any) -> ...any,
  -- needs: systemInfo
  battery: (...any) -> ...any,
  powerMode: (...any) -> ...any,
  -- needs: power
  setPowerMode: (...any) -> ...any,
  powerPlans: (...any) -> ...any,
  -- needs: power
  setPowerPlan: (...any) -> ...any,
  turbo: (...any) -> ...any,
  -- needs: power
  setTurbo: (...any) -> ...any,
  -- needs: power
  systemAction: (...any) -> ...any,
  idleSeconds: (...any) -> ...any,
  busy: (...any) -> ...any,
  clipboardSequence: (...any) -> ...any,
  clipboardHasImage: (...any) -> ...any,
  -- needs: open
  snip: (...any) -> ...any,
  -- needs: systemInfo
  networkInterfaces: (...any) -> ...any,
  thumbnail: (...any) -> ...any,
  write: (...any) -> ...any,
  stop: (...any) -> ...any,
  tablePanel: (...any) -> ...any,
  -- needs: systemSound
  systemSound: (...any) -> ...any,
  -- needs: microphone
  voiceStart: (...any) -> ...any,
  soundInputs: (...any) -> ...any,
  voiceInput: (...any) -> ...any,
  voicePause: (...any) -> ...any,
  voiceStop: (...any) -> ...any,
  voiceState: (...any) -> ...any,
  screenIndex: (...any) -> ...any,
  liveGlassScreen: (...any) -> ...any,
  keybinds: (...any) -> ...any,
  captureLink: (...any) -> ...any,
  openKeysAndRules: (...any) -> ...any,
  keystrokes: (...any) -> ...any,
  openStudio: (...any) -> ...any,
  -- needs: keyPresses
  keyEvents: (...any) -> ...any,
  keySounds: (...any) -> ...any,
  -- needs: pads
  padHit: (...any) -> ...any,
  -- needs: pads
  padRelease: (...any) -> ...any,
  -- needs: pads
  padsWindow: (...any) -> ...any,
  -- needs: pads
  padEvents: (...any) -> ...any,
  -- needs: midiIn
  midiEvents: (...any) -> ...any,
  -- needs: logs
  logFiles: (...any) -> ...any,
  -- needs: logs
  logRead: (...any) -> ...any,
  pickSound: (...any) -> ...any,
  soundLabel: (...any) -> ...any,
  displays: (...any) -> ...any,
  -- needs: displayMode
  setDisplayMode: (...any) -> ...any,
  -- needs: games
  games: (...any) -> ...any,
  -- needs: games
  launchGame: (...any) -> ...any,
  desktopWidgets: (...any) -> ...any,
  openLauncher: (...any) -> ...any,
  -- needs: power
  keepAwake: (...any) -> ...any,
  -- needs: barRead
  barItems: (...any) -> ...any,
  -- needs: barButtons
  barClick: (...any) -> ...any,
  uiSound: (...any) -> ...any,
  -- needs: systemInfo
  processInfo: (...any) -> ...any,
  -- needs: systemInfo
  focusProcess: (...any) -> ...any,
  -- needs: screen
  screenPick: (...any) -> ...any,
  -- needs: program
  launch: (...any) -> ...any,
  jsonLines: (...any) -> ...any,
  findFiles: (...any) -> ...any,
  -- needs: deletes
  trash: (...any) -> ...any,
}

declare ui: {
  column: (...any) -> ...any,
  row: (...any) -> ...any,
  scroll: (...any) -> ...any,
  dragSource: (...any) -> ...any,
  dropZone: (...any) -> ...any,
  box: (...any) -> ...any,
  label: (...any) -> ...any,
  markdown: (...any) -> ...any,
  glyph: (...any) -> ...any,
  image: (...any) -> ...any,
  separator: (...any) -> ...any,
  spacer: (...any) -> ...any,
  progress: (...any) -> ...any,
  button: (...any) -> ...any,
  graph: (...any) -> ...any,
  input: (...any) -> ...any,
  select: (...any) -> ...any,
  slider: (...any) -> ...any,
  toggle: (...any) -> ...any,
}

-- Only in a panel's file.
declare panel: {
  render: (...any) -> ...any,
  close: (...any) -> ...any,
  setWantsSecondTicks: (...any) -> ...any,
  setNeedsFrameTick: (...any) -> ...any,
  openContextMenu: (...any) -> ...any,
  insertText: (...any) -> ...any,
}

-- Only in a desktop widget's file.
declare desktopWidget: {
  render: (...any) -> ...any,
  setWantsSecondTicks: (...any) -> ...any,
  setNeedsFrameTick: (...any) -> ...any,
}

-- Only in a launcher provider's file.
declare launcher: {
  setResults: (...any) -> ...any,
  close: (...any) -> ...any,
  setQuery: (...any) -> ...any,
}

-- Only in a bar widget's file.
declare barWidget: {
  setText: (...any) -> ...any,
  setGlyph: (...any) -> ...any,
  setTooltip: (...any) -> ...any,
  clearTooltip: (...any) -> ...any,
  setVisible: (...any) -> ...any,
  setColor: (...any) -> ...any,
  isVertical: (...any) -> ...any,
  render: (...any) -> ...any,
  outputName: (...any) -> ...any,
  setGlyphColor: (...any) -> ...any,
  setFont: (...any) -> ...any,
  setImage: (...any) -> ...any,
}
