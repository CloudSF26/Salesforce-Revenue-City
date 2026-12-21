import { LightningElement, api } from 'lwc';
import dayImage from '@salesforce/resourceUrl/RevenueCityDay';
import nightImage from '@salesforce/resourceUrl/RevenueCityNight';
import { names } from 'c/revenueCitySimulation';
// Coordinates in the cropped map, grouped in driving order.
const rows = [
  [
    [184, 153],
    [372, 115],
    [498, 114],
    [619, 112],
    [738, 114],
    [974, 123],
    [1111, 128],
    [1260, 129]
  ],
  [
    [1338, 108],
    [1202, 157],
    [1065, 106],
    [951, 104],
    [842, 104],
    [680, 107],
    [535, 175],
    [375, 111],
    [257, 112]
  ],
  [
    [271, 111],
    [409, 142],
    [557, 116],
    [698, 106],
    [878, 126],
    [1048, 144],
    [1211, 151],
    [1360, 146]
  ]
];
const stops = rows.flatMap((row, r) =>
  row.map(([x, w]) => ({ x, w, r, y: [142, 358, 585][r] }))
);
Object.assign(stops[0], { y: 147, h: 148 });
Object.assign(stops[23], { y: 560, h: 175 });
Object.assign(stops[24], { y: 624, h: 149 });

export default class RevenueCityMap extends LightningElement {
  @api step = 0;
  @api zoom = false;
  @api night = false;
  dayImage = dayImage;
  nightImage = nightImage;
  position = 0;
  lastStep;
  frame;
  get label() {
    return (this.night ? 'Night' : 'Day') + ' city · ' + names[this.step];
  }
  get mapClass() {
    return this.night ? 'map dark' : 'map';
  }
  get active() {
    const stop =
      this.step === 24 && this.night
        ? { ...stops[24], x: 1391, y: 616 }
        : stops[this.step];
    const h = stop.h || 124;
    return { ...stop, h, left: stop.x - stop.w / 2, top: stop.y - h / 2 };
  }
  get camera() {
    const { x, y } = this.active;
    const clamp = (v) => Math.max(25, Math.min(75, v));
    return this.zoom
      ? 'transform:scale(2) translate(' +
          (50 - clamp(x / 15.85)) +
          '%,' +
          (50 - clamp(y / 8.5)) +
          '%)'
      : 'transform:none';
  }
  get checks() {
    return stops
      .slice(0, this.step)
      .map(({ x, y }, i) => ({
        key: 'stop' + i,
        radius: i ? 17 : 31,
        transform: 'translate(' + (i ? x : 275) + ' ' + (i ? y + 36 : 211) + ')'
      }));
  }
  get layers() {
    const { left, top, w, h } = this.active;
    const focus =
      'inset(' +
      top / 8.5 +
      '% ' +
      (1585 - left - w) / 15.85 +
      '% ' +
      (850 - top - h) / 8.5 +
      '% ' +
      left / 15.85 +
      '% round 2%)';
    // Join separate completed regions along a common top edge.
    const points = ['0% 0%'];
    for (const { x, y, w, h = 124 } of stops.slice(0, this.step)) {
      const l = (x - w / 2) / 15.85 + '%',
        a = (x + w / 2) / 15.85 + '%',
        b = (y - h / 2) / 8.5 + '%',
        c = (y + h / 2) / 8.5 + '%';
      points.push(
        l + ' 0%',
        l + ' ' + b,
        a + ' ' + b,
        a + ' ' + c,
        l + ' ' + c,
        l + ' 0%'
      );
    }

    const done =
      this.step === 24
        ? 'none'
        : this.step
          ? 'polygon(' + points.join(',') + ')'
          : 'inset(100%)';
    return [
      { name: 'base', classes: 'art base', style: '' },
      { name: 'done', classes: 'art done', style: 'clip-path:' + done },
      { name: 'focus', classes: 'art focus', style: 'clip-path:' + focus }
    ];
  }
  disconnectedCallback() {
    window.cancelAnimationFrame(this.frame);
    this.lastStep = undefined;
  }
  renderedCallback() {
    if (this.lastStep === this.step) return;
    this.lastStep = this.step;
    const { route, car } = this.refs;
    const { x, r } = this.active;
    const total = route.getTotalLength();
    const target =
      this.step === 0
        ? 0
        : r === 0
          ? x - 275
          : r === 1
            ? 1065 + 110 * Math.PI + 1340 - x
            : total - 1360 + Math.min(x, 1360);
    window.cancelAnimationFrame(this.frame);
    const from = this.position,
      start = performance.now();
    const duration =
      window.matchMedia?.('(prefers-reduced-motion:reduce)').matches ||
      from === target
        ? 0
        : Math.min(1200, 400 + Math.abs(target - from));
    const tick = (now) => {
      const t = duration
        ? Math.min(1, Math.max(0, (now - start) / duration))
        : 1;
      this.position = from + (target - from) * t * t * (3 - 2 * t);
      const p = route.getPointAtLength(this.position),
        q = route.getPointAtLength(this.position + 1);
      car.setAttribute(
        'transform',
        'translate(' +
          p.x +
          ' ' +
          p.y +
          ') rotate(' +
          (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI +
          ')'
      );
      route.style.strokeDasharray = this.position + ' ' + (total + 1);
      if (t < 1) this.frame = window.requestAnimationFrame(tick);
    };
    tick(start);
  }
}
