import { LightningElement } from 'lwc';
import { names, districts } from 'c/revenueCitySimulation';
export default class RevenueCity extends LightningElement {
  step = 0;
  open = true;
  night = false;
  zoom = false;
  connectedCallback() {
    this.zoom = window.matchMedia?.('(max-width:760px)').matches ?? false;
    try {
      this.night =
        window.localStorage.getItem('revenue-city-theme') === 'night';
    } catch {
      this.night = false;
    }
  }
  observing = false;
  resizeObserver;
  layoutFrame;

  // Measure the site offset in document coordinates so scrolling cannot
  // increase the application's height. Leave room for the section gutter.
  fitViewport = () => {
    const app = this.refs.application;
    const offset = Math.max(0, app.getBoundingClientRect().top + window.scrollY);
    const height = Math.floor(window.innerHeight - offset - 24);
    app.style.setProperty('--city-height', Math.max(0, height) + 'px');
  };

  scheduleFit = () => {
    if (this.layoutFrame != null) return;
    this.layoutFrame = window.requestAnimationFrame(() => {
      this.layoutFrame = undefined;
      this.fitViewport();
    });
  };

  renderedCallback() {
    if (this.observing) return;
    this.observing = true;
    this.fitViewport();
    window.addEventListener('resize', this.scheduleFit);
    if (window.ResizeObserver) {
      this.resizeObserver = new window.ResizeObserver(this.scheduleFit);
      this.resizeObserver.observe(this.refs.application);
    }
    this.scheduleFit();
  }

  disconnectedCallback() {
    window.removeEventListener('resize', this.scheduleFit);
    this.resizeObserver?.disconnect();
    if (this.layoutFrame != null) window.cancelAnimationFrame(this.layoutFrame);
    this.layoutFrame = undefined;
    this.observing = false;
  }

  get day() {
    return !this.night;
  }
  get start() {
    return this.step === 0;
  }
  get end() {
    return this.step === names.length - 1;
  }
  get title() {
    return names[this.step];
  }
  get district() {
    if (this.start) return '0 of 23 steps';
    if (this.end) return 'Journey complete';
    return (
      'Step ' +
      this.step +
      ' of 23 · ' +
      districts[[4, 7, 12, 16, 20, 23].findIndex((n) => this.step <= n)]
    );
  }
  get hint() {
    return this.end
      ? 'All 23 steps completed.'
      : 'Up next: ' + names[this.step + 1];
  }
  get workspace() {
    return this.open ? 'workspace' : 'workspace closed';
  }
  get panelLabel() {
    return this.open ? 'Hide transaction' : 'Show transaction';
  }
  get viewLabel() {
    return this.zoom ? 'City Overview' : 'Journey View';
  }
  togglePanel() {
    this.open = !this.open;
  }
  toggleView() {
    this.zoom = !this.zoom;
  }
  changeTheme(event) {
    const mode = event.currentTarget.dataset.mode;
    this.night = mode === 'night';
    try {
      window.localStorage.setItem('revenue-city-theme', mode);
    } catch {
      // Keep the selected theme in memory when storage is unavailable.
    }
  }
  next() {
    if (!this.end) this.step++;
  }
  previous() {
    if (!this.start) this.step--;
  }
  reset() {
    this.step = 0;
  }
}
