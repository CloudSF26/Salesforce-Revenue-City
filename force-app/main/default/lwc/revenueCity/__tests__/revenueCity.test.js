import { createElement } from 'lwc';
import RevenueCity from 'c/revenueCity';
import { simulate, names } from 'c/revenueCitySimulation';

test('all references resolve at the time they appear', () => {
  expect(names).toHaveLength(25);
  expect(simulate(0).records).toEqual({});
  for (let n = 1; n <= 24; n++) {
    const { current, records } = simulate(n);
    expect(records[current]).toBeDefined();
    Object.values(records).forEach((r) =>
      r.links.forEach((id) => expect(records[id]).toBeDefined())
    );
  }
});
test('quote, cash application and reporting remain consistent', () => {
  expect([10, 11, 12].map((n) => simulate(n).records['Q-001'].status)).toEqual([
    'Draft',
    'Approved',
    'Accepted'
  ]);
  expect(simulate(19).records['INV-001'].fields.Balance).toBe('$9,000');
  expect(simulate(20).records['INV-001'].fields.Balance).toBe('$0');
  expect(simulate(23).records['RPT-001'].fields).toMatchObject({
    'Net contract': '$108,000',
    Recognized: '$9,000',
    'Contract remaining': '$99,000',
    'Periods left': 11,
    Receivables: '$0'
  });
});
test('navigate the city, inspect a linked record, change theme and rewind', async () => {
  SVGElement.prototype.getTotalLength = () => 4050;
  SVGElement.prototype.getPointAtLength = (x) => ({ x, y: 226 });
  window.matchMedia = () => ({ matches: true });
  const city = createElement('c-revenue-city', { is: RevenueCity });
  document.body.appendChild(city);
  const root = city.shadowRoot;
  const panel = () =>
    root.querySelector('c-revenue-city-transaction').shadowRoot;
  const click = async (el) => {
    el.click();
    await Promise.resolve();
    await Promise.resolve();
  };
  const next = root.querySelector('.next');
  for (let i = 1; i <= 24; i++) {
    await click(next);
    expect(root.querySelector('h2').textContent).toBe(names[i]);
    if (i === 10) {
      await click(panel().querySelector('[data-record="OPP-001"]'));
      expect(panel().querySelector('strong').textContent).toBe('Opportunity');
      await click(root.querySelector('[data-mode="night"]'));
      expect(root.querySelector('c-revenue-city-map').night).toBe(true);
      expect(panel().querySelector('strong').textContent).toBe('Opportunity');
      await click(panel().querySelector('[data-record="Q-001"]'));
      expect(panel().querySelector('em').textContent).toBe('Draft');
    }
  }
  expect(next.disabled).toBe(true);
  expect(panel().textContent).toContain('$99,000');
  const [reset, previous] = root.querySelectorAll('footer button');
  for (let n = 24; n > 10; n--) await click(previous);
  expect(panel().querySelector('em').textContent).toBe('Draft');
  await click(reset);
  expect(panel().textContent).not.toContain('Q-001');
  expect(previous.disabled).toBe(true);
  city.remove();
});
