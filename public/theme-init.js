(function initAccessCraftTheme() {
  var STORAGE_KEY = 'accesscraft-theme';
  var resolved = 'light';
  try {
    var stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      resolved = stored;
    } else if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      resolved = 'dark';
    }
  } catch (_err) {
    resolved = 'light';
  }
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.style.colorScheme = resolved;
})();
