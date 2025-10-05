import React, { useEffect, useState } from 'react';
import { fetchTickets } from '../api';
import { Link } from 'react-router-dom';


export default function Tickets() {
const [items, setItems] = useState([]);
const [offset, setOffset] = useState(0);
const [nextOffset, setNextOffset] = useState(null);
const [error, setError] = useState(null);


async function load(off=0) {
const res = await fetchTickets({ limit: 10, offset: off });
if (res && res.status === 401) {
  // unauthenticated, send user to login
  window.location.href = '/login';
  return;
}
if (res && res.error) {
  setError(res.error.message || 'Failed to load');
  setItems([]);
  setNextOffset(null);
  return;
}
setItems(Array.isArray(res.items) ? res.items : []);
setNextOffset(res.next_offset || null);
setOffset(off);
}
useEffect(() => { load(0); }, []);


return (
<div className="max-w-3xl mx-auto p-4">
<div className="flex items-center justify-between mb-4">
<h1 className="text-2xl font-semibold">Tickets</h1>
<Link className="inline-flex items-center px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-500" to="/tickets/new">New Ticket</Link>
</div>
{error && <div className="text-red-600 mb-3">{error}</div>}
<ul>
{items.map(t => (
<li key={t.id} className="border rounded-md p-3 mb-2 hover:bg-gray-50">
<Link className="block" to={`/tickets/${t.id}`}>
<div className="font-medium">{t.title}</div>
<div className="text-sm text-gray-500">{t.status} — SLA due: {t.sla_due_at}</div>
</Link>
</li>
))}
</ul>
<div className="flex items-center gap-2 mt-4">
{offset > 0 && <button className="inline-flex items-center border rounded-md px-3 py-1 hover:bg-gray-50" onClick={() => load(Math.max(0, offset-10))}>Prev</button>}
{nextOffset && <button className="inline-flex items-center border rounded-md px-3 py-1 hover:bg-gray-50" onClick={() => load(nextOffset)}>Next</button>}
</div>
</div>
);
}