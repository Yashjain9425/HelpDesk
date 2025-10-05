const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';


function getToken() { return localStorage.getItem('token'); }


async function request(path, opts = {}) {
const headers = opts.headers || {};
const token = getToken();
if (token) headers['Authorization'] = 'Bearer ' + token;
headers['Content-Type'] = headers['Content-Type'] || 'application/json';
opts.headers = headers;
const res = await fetch(API_BASE + path, opts);
const text = await res.text();
let data;
try { data = JSON.parse(text); } catch (e) { data = text; }
if (!res.ok) {
  return { error: data && data.error ? data.error : data, status: res.status };
}
return data;
}


export async function login(email, password) {
return request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}


export async function fetchTickets({ limit=10, offset=0, search='', breached } = {}) {
const q = new URLSearchParams({ limit, offset, search });
if (breached) q.set('breached', 'true');
return request('/api/tickets?' + q.toString());
}


export async function createTicket(ticket, idempotencyKey) {
return request('/api/tickets', { method: 'POST', body: JSON.stringify(ticket), headers: { 'Idempotency-Key': idempotencyKey } });
}


export async function getTicket(id) { return request('/api/tickets/' + id); }
export async function addComment(ticketId, body, idempotencyKey) { return request('/api/tickets/' + ticketId + '/comments', { method: 'POST', body: JSON.stringify(body), headers: { 'Idempotency-Key': idempotencyKey } }); }
export async function patchTicket(id, body) { return request('/api/tickets/' + id, { method: 'PATCH', body: JSON.stringify(body) }); }