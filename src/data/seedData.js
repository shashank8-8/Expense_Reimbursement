export const CATEGORIES = [
  'Travel',
  'Food & Meals',
  'Software & Tools',
  'Office Supplies',
  'Client Entertainment',
];

export const STATUSES = ['Pending', 'Approved', 'Rejected', 'Paid'];

export const DEMO_USERS = {
  employee: {
    id: 'emp-101',
    name: 'Shashank R N',
    role: 'employee',
    title: 'Senior Product Engineer',
    department: 'Engineering',
    employeeCode: 'EMP-1042',
    avatarInitials: 'SR',
  },
  manager: {
    id: 'mgr-201',
    name: 'Priya',
    role: 'manager',
    title: 'Finance & Ops Lead',
    department: 'Finance',
    employeeCode: 'FIN-0108',
    avatarInitials: 'PN',
  },
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function createReceiptDataUrl({
  merchant = 'IndiGo Airlines (InterGlobe Aviation)',
  invoiceNo = 'INV-2026-4821',
  date = '2026-12-08',
  amount = 8450,
  category = 'Travel',
  gstin = '29AABCI1681G1Z3',
  location = 'Bengaluru, Karnataka',
}) {
  const numAmount = Number(amount) || 0;
  const subtotal = Math.round(numAmount / 1.18);
  const gst = numAmount - subtotal;

  const formatNum = (n) =>
    new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="560" viewBox="0 0 440 560">
    <rect width="440" height="560" fill="#f8fafc"/>
    <rect x="20" y="20" width="400" height="520" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
    <rect x="20" y="20" width="400" height="72" rx="10" fill="#0f172a"/>
    <rect x="20" y="76" width="400" height="16" fill="#0f172a"/>
    <text x="44" y="54" fill="#ffffff" font-family="system-ui, sans-serif" font-size="17" font-weight="700">${escapeXml(merchant)}</text>
    <text x="44" y="74" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="11">${escapeXml(location)} • GSTIN: ${escapeXml(gstin)}</text>

    <text x="44" y="124" fill="#64748b" font-family="system-ui, sans-serif" font-size="11" font-weight="600">TAX INVOICE / RECEIPT</text>
    <text x="396" y="124" text-anchor="end" fill="#0f172a" font-family="monospace" font-size="12" font-weight="700">#${escapeXml(invoiceNo)}</text>

    <line x1="44" y1="142" x2="396" y2="142" stroke="#e2e8f0" stroke-dasharray="4 4"/>

    <text x="44" y="170" fill="#64748b" font-family="system-ui, sans-serif" font-size="11">Date of Issue</text>
    <text x="396" y="170" text-anchor="end" fill="#1e293b" font-family="system-ui, sans-serif" font-size="12" font-weight="600">${escapeXml(date)}</text>

    <text x="44" y="196" fill="#64748b" font-family="system-ui, sans-serif" font-size="11">Expense Category</text>
    <text x="396" y="196" text-anchor="end" fill="#4f46e5" font-family="system-ui, sans-serif" font-size="12" font-weight="600">${escapeXml(category)}</text>

    <text x="44" y="222" fill="#64748b" font-family="system-ui, sans-serif" font-size="11">Billed To</text>
    <text x="396" y="222" text-anchor="end" fill="#1e293b" font-family="system-ui, sans-serif" font-size="12" font-weight="600">Shashank R N (Corp Card / UPI)</text>

    <rect x="44" y="250" width="352" height="124" rx="8" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="60" y="278" fill="#475569" font-family="system-ui, sans-serif" font-size="12" font-weight="600">Summary of Charges</text>
    <text x="60" y="308" fill="#64748b" font-family="system-ui, sans-serif" font-size="12">Base Amount</text>
    <text x="380" y="308" text-anchor="end" fill="#1e293b" font-family="monospace" font-size="12">INR ${formatNum(subtotal)}.00</text>
    <text x="60" y="334" fill="#64748b" font-family="system-ui, sans-serif" font-size="12">CGST + SGST (18%)</text>
    <text x="380" y="334" text-anchor="end" fill="#1e293b" font-family="monospace" font-size="12">INR ${formatNum(gst)}.00</text>
    <line x1="60" y1="348" x2="380" y2="348" stroke="#cbd5e1"/>
    <text x="60" y="366" fill="#0f172a" font-family="system-ui, sans-serif" font-size="13" font-weight="700">Total Paid</text>
    <text x="380" y="366" text-anchor="end" fill="#0f172a" font-family="monospace" font-size="14" font-weight="700">INR ${formatNum(numAmount)}.00</text>

    <rect x="44" y="400" width="352" height="44" rx="6" fill="#ecfdf5" stroke="#a7f3d0"/>
    <text x="220" y="427" text-anchor="middle" fill="#047857" font-family="system-ui, sans-serif" font-size="12" font-weight="700">PAYMENT VERIFIED • DIGITAL RECEIPT</text>

    <text x="220" y="486" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="10">UPI REF: 634298110452 • AUTH OK</text>
    <text x="220" y="510" text-anchor="middle" fill="#cbd5e1" font-family="system-ui, sans-serif" font-size="10">Generated for FinFlow Expense Reimbursement Demo</text>
  </svg>`;

  const base64 = btoa(unescape(encodeURIComponent(svg)));
  return `data:image/svg+xml;base64,${base64}`;
}

export function getInitialSeedExpenses() {
  return [
    {
      id: 'EXP-1002',
      title: 'Bengaluru → Mumbai IndiGo Flight (Client Kickoff)',
      category: 'Travel',
      amount: 8450,
      date: '2026-12-08',
      notes: 'Round-trip economy fare for enterprise onboarding workshop at BKC Mumbai.',
      status: 'Pending',
      employeeName: 'Shashank ',
      employeeCode: 'EMP-1042',
      receiptDataUrl: createReceiptDataUrl({
        merchant: 'IndiGo Airlines (6E-5312)',
        invoiceNo: '6E-992418',
        date: '2026-12-08',
        amount: 8450,
        category: 'Travel',
        location: 'BLR → BOM',
      }),
      receiptName: 'indigo_blr_bom_invoice.svg',
      rejectionReason: '',
      paymentRef: '',
      paidAt: '',
      createdAt: '2026-12-08T10:15:00Z',
    },
    {
      id: 'EXP-1001',
      title: 'Uber Premier Airport Transfer (BLR T2 – Whitefield)',
      category: 'Travel',
      amount: 1640,
      date: '2026-12-04',
      notes: 'Late-night cab from Kempegowda International Airport T2 including toll.',
      status: 'Approved',
      employeeName: 'Shashank ',
      employeeCode: 'EMP-1042',
      receiptDataUrl: createReceiptDataUrl({
        merchant: 'Uber India Systems Pvt Ltd',
        invoiceNo: 'UBR-773920',
        date: '2026-12-04',
        amount: 1640,
        category: 'Travel',
        location: 'Bengaluru Airport Toll Rd',
      }),
      receiptName: 'uber_blr_t2_receipt.svg',
      rejectionReason: '',
      paymentRef: '',
      paidAt: '',
      createdAt: '2026-12-04T22:10:00Z',
    },
  ];
}
