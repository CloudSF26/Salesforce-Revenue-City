import { LightningElement, api } from 'lwc';
import { simulate, names, deal, usd } from 'c/revenueCitySimulation';
export default class RevenueCityTransaction extends LightningElement {
  @api district;
  scenario = deal;
  rate = usd(deal.rate);
  discount = deal.discount * 100 + '%';
  index = 0;
  state = simulate(0);
  inspected;
  @api get step() {
    return this.index;
  }
  set step(value) {
    this.index = value;
    this.state = simulate(value);
    this.inspected = undefined;
    this.rewind();
  }
  rewind() {
    const panel = this.template.querySelector('.panel');
    if (panel) panel.scrollTop = 0;
  }
  get current() {
    return this.state.current;
  }
  get title() {
    return names[this.index];
  }
  get record() {
    return this.state.records[this.inspected || this.current];
  }
  get browsing() {
    return this.record.id !== this.current;
  }
  get report() {
    return this.record.id === 'RPT-001';
  }
  get schedule() {
    return this.record.id === 'BS-001';
  }
  get earned() {
    return usd(this.state.earned);
  }
  get fields() {
    return Object.entries(this.record.fields).map(([label, value]) => ({
      label,
      value
    }));
  }
  get history() {
    return this.record.history.map(([step, status]) => ({ step, status }));
  }
  get all() {
    return Object.values(this.state.records);
  }
  get related() {
    const r = this.record;
    return this.all.filter(
      (o) => o.links.includes(r.id) || r.links.includes(o.id)
    );
  }
  get periods() {
    return this.state.periods.map((p) => ({
      month: p.month,
      value: usd(p.amount) + (p.billed ? ' · Invoiced' : ' · Scheduled')
    }));
  }
  inspect(event) {
    this.inspected = event.currentTarget.dataset.record;
    this.template.querySelectorAll('details').forEach((d) => {
      d.open = false;
    });
    this.rewind();
    this.template.querySelector('.panel').focus({ preventScroll: true });
  }
}
