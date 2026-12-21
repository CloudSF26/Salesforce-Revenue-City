const names =
  'Process Start|Campaign|Lead|Lead Qualification|Lead Conversion|Account & Contact|Opportunity|Opportunity Products|Product Configuration|Pricing & Discounting|Quote|Quote Approval|Customer Acceptance|Contract / Agreement|Order & Order Products|Order Fulfillment|Asset / Subscription|Billing Schedule|Invoice & Invoice Lines|Payment Collection|Payment Allocation|Revenue Recognition|General Ledger / ERP|Financial Reporting|Process End'.split(
    '|'
  );
const districts = [
  'Marketing & Customer Acquisition',
  'Sales Cloud',
  'Revenue Cloud — CPQ',
  'Revenue Cloud — Contract & Order Management',
  'Revenue Cloud — Billing',
  'Financial Management'
];
// Rebuild from the scenario on every move so going back cannot leak later records.
const deal = {
  seller: 'CloudTech Solutions',
  customer: 'ABC Corporation',
  contact: 'John Smith',
  product: 'Enterprise Software License',
  qty: 100,
  months: 12,
  rate: 100,
  discount: 0.1
};
const usd = (value) =>
  value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });
function simulate(at) {
  const { seller, customer, contact, product, qty, months, rate, discount } =
    deal;
  const gross = qty * rate * months,
    unit = rate * (1 - discount),
    monthly = qty * unit,
    net = monthly * months;
  const records = {};
  let current;
  function save(n, id, type, status, fields = {}, links = []) {
    if (n > at) return;
    const old = records[id];
    records[id] = {
      id,
      type,
      status,
      fields: { ...old?.fields, ...fields },
      links: [...new Set([...(old?.links || []), ...links])],
      history: [...(old?.history || []), [n, status]]
    };
    current = id;
  }
  save(1, 'CAM-001', 'Campaign', 'Active', {
    Name: 'Enterprise Software Campaign',
    Company: seller
  });
  save(
    2,
    'LEAD-001',
    'Lead',
    'New',
    { Name: contact, Company: customer, Source: 'Campaign enquiry' },
    ['CAM-001']
  );
  save(3, 'LEAD-001', 'Lead', 'Qualified', {
    Licenses: qty,
    Budget: 'Confirmed'
  });
  save(4, 'ACC-001', 'Account', 'Customer prospect', { Name: customer }, [
    'LEAD-001'
  ]);
  save(
    4,
    'CON-001',
    'Contact',
    'Active',
    { Name: contact, Company: customer },
    ['ACC-001', 'LEAD-001']
  );
  save(4, 'LEAD-001', 'Lead', 'Converted', {}, ['ACC-001', 'CON-001']);
  if (at === 5) current = 'ACC-001';
  save(
    6,
    'OPP-001',
    'Opportunity',
    'Discovery',
    { Name: 'Enterprise software deal', Customer: customer },
    ['ACC-001', 'CON-001']
  );
  save(
    7,
    'OLI-001',
    'Opportunity product',
    'Added',
    { Product: product, Quantity: qty, 'Monthly list price': usd(rate) },
    ['OPP-001']
  );
  save(
    8,
    'CFG-001',
    'Product configuration',
    'Configured',
    {
      Product: product,
      Licenses: qty,
      Term: months + ' months',
      Billing: 'Monthly'
    },
    ['OLI-001']
  );
  const pricing = {
    Quantity: qty,
    Term: months + ' months',
    'List total': usd(gross),
    Discount: discount * 100 + '% · ' + usd(gross - net),
    'Net / seat / month': usd(unit),
    'Contract value': usd(net)
  };
  save(9, 'PRICE-001', 'Pricing', 'Calculated', pricing, ['CFG-001']);
  save(10, 'OPP-001', 'Opportunity', 'Proposal', { Amount: usd(net) });
  save(
    10,
    'Q-001',
    'Quote',
    'Draft',
    { Customer: customer, Product: product, ...pricing },
    ['ACC-001', 'OPP-001', 'OLI-001', 'PRICE-001']
  );
  save(11, 'Q-001', 'Quote', 'Approved', { Approver: 'Sales manager' });
  save(12, 'OPP-001', 'Opportunity', 'Closed won');
  save(12, 'ACC-001', 'Account', 'Customer');
  save(12, 'Q-001', 'Quote', 'Accepted', { 'Accepted by': contact }, [
    'CON-001'
  ]);
  save(
    13,
    'CTR-001',
    'Contract',
    'Signed',
    {
      Customer: customer,
      Term: months + ' months',
      Value: usd(net),
      Terms: 'Net 30'
    },
    ['Q-001', 'ACC-001']
  );
  save(
    14,
    'ORD-001',
    'Order',
    'Activated',
    { Customer: customer, Total: usd(net) },
    ['CTR-001', 'ACC-001']
  );
  save(
    14,
    'OI-001',
    'Order product',
    'Ordered',
    { Product: product, Quantity: qty, Total: usd(net) },
    ['ORD-001', 'OLI-001']
  );
  if (at === 14) current = 'ORD-001';
  save(15, 'ORD-001', 'Order', 'Fulfilled');
  save(
    15,
    'FUL-001',
    'Fulfillment',
    'Provisioned',
    { Customer: customer, Licenses: qty },
    ['ORD-001', 'OI-001']
  );
  save(
    16,
    'SUB-001',
    'Subscription',
    'Active',
    {
      Customer: customer,
      Product: product,
      Seats: qty,
      Term: months + ' months',
      Monthly: usd(monthly)
    },
    ['FUL-001', 'CTR-001', 'ACC-001']
  );
  const periods = Array.from({ length: months }, (_, i) => ({
    month: i + 1,
    amount: monthly,
    billed: i === 0 && at >= 18
  }));
  save(
    17,
    'BS-001',
    'Billing schedule',
    'Active',
    {
      Frequency: 'Monthly',
      Periods: months,
      'Per period': usd(monthly),
      Terms: 'Net 30'
    },
    ['SUB-001']
  );
  const invoice = periods[0].amount;
  save(
    18,
    'IL-001',
    'Invoice line',
    'Billed',
    {
      Product: product,
      Quantity: qty,
      'Unit price': usd(unit),
      Amount: usd(invoice)
    },
    ['INV-001', 'OI-001']
  );
  save(
    18,
    'INV-001',
    'Invoice',
    'Open',
    {
      Customer: customer,
      Period: 'Month 1',
      Terms: 'Net 30',
      Amount: usd(invoice),
      Balance: usd(invoice)
    },
    ['BS-001', 'IL-001', 'ACC-001']
  );
  const received = at >= 19 ? invoice : 0,
    applied = at >= 20 ? received : 0,
    earned = at >= 21 ? net / months : 0;
  save(
    19,
    'PAY-001',
    'Payment',
    'Unapplied',
    { Payer: customer, Received: usd(received), Unapplied: usd(received) },
    ['ACC-001', 'INV-001']
  );
  save(20, 'PAY-001', 'Payment', 'Applied', {
    Unapplied: usd(received - applied)
  });
  save(20, 'INV-001', 'Invoice', 'Paid', { Balance: usd(invoice - applied) });
  save(
    20,
    'ALLOC-001',
    'Payment allocation',
    'Applied',
    { Applied: usd(applied), 'Invoice balance': usd(invoice - applied) },
    ['PAY-001', 'INV-001']
  );
  save(
    21,
    'REV-001',
    'Revenue recognition',
    'Earned',
    {
      Service: 'Month 1 complete',
      Method: 'Straight-line',
      Recognized: usd(earned),
      Remaining: usd(net - earned)
    },
    ['SUB-001', 'CTR-001', 'INV-001']
  );
  save(
    22,
    'JE-001',
    'Journal batch',
    'Posted',
    {
      'Invoice · debit': 'Receivables ' + usd(invoice),
      'Invoice · credit': 'Deferred revenue ' + usd(invoice),
      'Payment · debit': 'Cash ' + usd(received),
      'Payment · credit': 'Receivables ' + usd(applied),
      'Service · debit': 'Deferred revenue ' + usd(earned),
      'Service · credit': 'Subscription revenue ' + usd(earned)
    },
    ['INV-001', 'PAY-001', 'ALLOC-001', 'REV-001']
  );
  const billed = periods.filter((p) => p.billed);
  save(
    23,
    'RPT-001',
    'Financial report',
    'Month 1 closed',
    {
      'Gross contract': usd(gross),
      Discount: usd(gross - net),
      'Net contract': usd(net),
      MRR: usd(monthly),
      ARR: usd(monthly * 12),
      Invoiced: usd(billed.reduce((sum, p) => sum + p.amount, 0)),
      Received: usd(received),
      Receivables: usd(invoice - applied),
      Recognized: usd(earned),
      'Contract remaining': usd(net - earned),
      'Periods left': months - billed.length
    },
    ['CTR-001', 'BS-001', 'INV-001', 'PAY-001', 'REV-001', 'JE-001']
  );
  return { records, current, periods, earned, net };
}

export { names, districts, deal, simulate, usd };
