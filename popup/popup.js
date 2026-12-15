class PopupController {
  static DEFAULTS = { enabled: true, width: 90, height: 40 };

  constructor() {
    this.el = Object.fromEntries(
      ['enabled', 'width', 'height', 'widthOut', 'heightOut', 'reset'].map((id) => [id, document.getElementById(id)])
    );
  }

  async init() {
    this.localize();
    this.render(await chrome.storage.sync.get(PopupController.DEFAULTS));
    this.el.enabled.addEventListener('change', () => this.save({ enabled: this.el.enabled.checked }));
    for (const key of ['width', 'height']) {
      this.el[key].addEventListener('input', () => this.save({ [key]: Number(this.el[key].value) }));
    }
    this.el.reset.addEventListener('click', () => this.save(PopupController.DEFAULTS));
  }

  localize() {
    document.documentElement.lang = chrome.i18n.getUILanguage();
    document.documentElement.dir = chrome.i18n.getMessage('@@bidi_dir');
    for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = chrome.i18n.getMessage(node.dataset.i18n);
    for (const node of document.querySelectorAll('[data-i18n-title]')) node.title = chrome.i18n.getMessage(node.dataset.i18nTitle);
  }

  render({ enabled, width, height }) {
    this.el.enabled.checked = enabled;
    this.el.width.value = width;
    this.el.height.value = height;
    this.el.widthOut.textContent = `${width}%`;
    this.el.heightOut.textContent = `${height}%`;
    document.body.classList.toggle('off', !enabled);
  }

  async save(patch) {
    await chrome.storage.sync.set(patch);
    this.render(await chrome.storage.sync.get(PopupController.DEFAULTS));
  }
}

new PopupController().init();
