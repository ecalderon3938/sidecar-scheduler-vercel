const MAX_PER_SLOT = 2;

const FIELD_MAP = {
  id: 'Booking ID',
  slotKey: 'Slot Key',
  eventId: 'Event ID',
  event: 'Event',
  date: 'Date',
  time: 'Time',
  first: 'First',
  last: 'Last',
  company: 'Company',
  title: 'Title',
  email: 'Email',
  phone: 'Phone',
  state: 'State',
  size: 'Size',
  linkedin: 'LinkedIn',
  notes: 'Notes',
  sdr: 'SDR (Booked By)',
  bookedAt: 'Booked At'
};

function getConfig() {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_TABLE_NAME || 'Bookings';

  if (!token || !baseId) {
    throw new Error('Missing Airtable configuration. Set AIRTABLE_TOKEN and AIRTABLE_BASE_ID in Vercel.');
  }

  return { token, baseId, table };
}

function airtableUrl(config, params = '') {
  const encodedTable = encodeURIComponent(config.table);
  return `https://api.airtable.com/v0/${config.baseId}/${encodedTable}${params}`;
}

async function airtableFetch(config, url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body.error?.message || body.error || `Airtable request failed with ${response.status}`;
    throw new Error(message);
  }

  return body;
}

function fromAirtableRecord(record) {
  const fields = record.fields || {};
  return Object.fromEntries(
    Object.entries(FIELD_MAP).map(([key, field]) => [key, fields[field] || ''])
  );
}

function toAirtableFields(booking) {
  return Object.fromEntries(
    Object.entries(FIELD_MAP).map(([key, field]) => [field, booking[key] || ''])
  );
}

async function listBookings(config) {
  const bookings = [];
  let offset = '';

  do {
    const params = new URLSearchParams({ pageSize: '100' });
    if (offset) params.set('offset', offset);

    const data = await airtableFetch(config, airtableUrl(config, `?${params}`));
    bookings.push(...(data.records || []).map(fromAirtableRecord));
    offset = data.offset;
  } while (offset);

  return bookings;
}

async function createBooking(config, booking) {
  const bookings = await listBookings(config);
  const slotCount = bookings.filter((row) => row.slotKey === booking.slotKey).length;

  if (slotCount >= MAX_PER_SLOT) {
    const error = new Error('Sorry, that slot just filled up. Please go back and choose another time.');
    error.statusCode = 409;
    throw error;
  }

  const data = await airtableFetch(config, airtableUrl(config), {
    method: 'POST',
    body: JSON.stringify({ fields: toAirtableFields(booking) })
  });

  return fromAirtableRecord(data);
}

module.exports = async function handler(req, res) {
  try {
    const config = getConfig();

    if (req.method === 'GET') {
      const bookings = await listBookings(config);
      res.status(200).json(bookings);
      return;
    }

    if (req.method === 'POST') {
      const booking = await createBooking(config, req.body || {});
      res.status(201).json(booking);
      return;
    }

    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message || 'Server error' });
  }
};
