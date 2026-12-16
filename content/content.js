/**
 * ChatGPT Editor Expander
 * ChatGPT uses generated (hashed) class names that change with every release,
 * so instead of hard-coded selectors we measure the real layout: the max-width
 * of the columns that wrap the message box is learned at runtime, and every
 * container with the same max-width (the chat thread) is widened.
 */
class EditorExpander {
  static DEFAULTS = { enabled: true, width: 90, height: 40 };
  static INPUT = '#prompt-textarea, #mobile-composer-prompt, form textarea, form [role="textbox"], form [contenteditable]:not([contenteditable="false"])';
  static SKIP = 'nav, aside, header, [role="dialog"], [role="menu"], [role="tooltip"]';

  constructor() {
    this.settings = { ...EditorExpander.DEFAULTS };
    this.columnWidths = new Set();
    this.timer = 0;
    this.needsReset = false;
  }

  async start() {
    Object.assign(this.settings, await chrome.storage.sync.get(EditorExpander.DEFAULTS));
    this.applySettings();
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      for (const key in changes) this.settings[key] = changes[key].newValue;
      this.applySettings();
    });
    new MutationObserver(() => this.schedule()).observe(document.body, { childList: true, subtree: true });
    addEventListener('resize', () => this.schedule(true));
    this.scan();
  }

  applySettings() {
    const { enabled, width, height } = this.settings;
    const root = document.documentElement;
    root.classList.toggle('gee-on', !!enabled);
    root.style.setProperty('--gee-width', `${width}%`);
    root.style.setProperty('--gee-height', `${height}vh`);
  }

  schedule(reset = false) {
    this.needsReset ||= reset;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.scan(), 250);
  }

  scan() {
    if (this.needsReset) this.reset();
    const input = [...document.querySelectorAll(EditorExpander.INPUT)].find((el) => el.offsetParent !== null);
    if (input) {
      this.learnColumns(input);
      this.markEditor(input);
    }
    this.markColumns();
  }

  reset() {
    document.querySelectorAll('[data-gee-w], [data-gee-h]').forEach((el) => {
      el.removeAttribute('data-gee-w');
      el.removeAttribute('data-gee-h');
    });
    this.columnWidths.clear();
    this.needsReset = false;
  }

  /** Remember the pixel max-widths that constrain the message box column. */
  learnColumns(input) {
    for (let el = input.parentElement; el && el !== document.body; el = el.parentElement) {
      if (el.hasAttribute('data-gee-w')) continue;
      const px = this.px(getComputedStyle(el).maxWidth);
      if (px >= 400 && px <= 1600) this.columnWidths.add(px);
    }
  }

  /** Mark every unchecked container whose max-width matches a learned column width. */
  markColumns() {
    if (!this.columnWidths.size) return;
    const fresh = [];
    for (const el of document.querySelectorAll('div:not([data-gee-w]), form:not([data-gee-w]), footer:not([data-gee-w])')) {
      const px = this.px(getComputedStyle(el).maxWidth);
      const match = this.columnWidths.has(px) && !el.closest(EditorExpander.SKIP);
      el.setAttribute('data-gee-w', match ? '1' : '0');
      if (match) {
        el.style.setProperty('--gee-orig', `${px}px`); // never narrower than ChatGPT's own width
        fresh.push(el);
      }
    }
    // Only the outermost column gets the percentage; nested ones simply fill it.
    for (const el of fresh) {
      if (el.parentElement?.closest('[data-gee-w="1"], [data-gee-w="2"]')) el.setAttribute('data-gee-w', '2');
    }
  }

  /** Let the message box grow taller: innermost height limit follows the setting, outer ones are lifted. */
  markEditor(input) {
    const form = input.closest('form') || document.body;
    let found = false;
    for (let el = input; el && el !== form.parentElement; el = el.parentElement) {
      const mark = el.getAttribute('data-gee-h');
      if (mark) { found = true; continue; }
      if (this.px(getComputedStyle(el).maxHeight) > 0) {
        el.setAttribute('data-gee-h', found ? '2' : '1');
        found = true;
      }
    }
  }

  px(value) {
    return value.endsWith('px') ? parseFloat(value) : NaN;
  }
}

new EditorExpander().start();
