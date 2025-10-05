import React, { useEffect, useState } from 'react';
import { getTicket, addComment, patchTicket } from '../api';
import { v4 as uuidv4 } from 'uuid';
import { useParams } from 'react-router-dom';


export default function TicketDetail() {
const { id } = useParams();
const [data, setData] = useState(null);
const [comment, setComment] = useState('');


async function load() {
const r = await getTicket(id);
if (r && r.status === 401) {
  window.location.href = '/login';
  return;
}
setData(r);
}
useEffect(()=>{ load(); }, [id]);


async function submitComment(e) {
e.preventDefault();
const key = uuidv4();
const res = await addComment(id, { content: comment }, key);
if (res.comment) load();
}


async function changeStatus(newStatus) {
const res = await patchTicket(id, { status: newStatus, version: data.ticket.version });
if (res.ticket) load();
else alert(JSON.stringify(res));
}


if (!data) return <div>Loading...</div>;
const { ticket, comments, timeline } = data;
return (
<div className="max-w-3xl mx-auto p-4 space-y-4">
<div>
<h2 className="text-2xl font-semibold">{ticket.title}</h2>
<p className="text-gray-600 mt-1">{ticket.description}</p>
<div className="mt-2 text-sm">Status: <span className="font-medium">{ticket.status}</span> <button className="ml-2 inline-flex items-center rounded-md bg-indigo-600 text-white px-3 py-1 hover:bg-indigo-500" onClick={()=>changeStatus('resolved')}>Mark Resolved</button></div>
</div>
<div>
<h3 className="text-lg font-medium">Comments</h3>
<ul className="mt-2">
{comments && comments.map(c => <li key={c.id} className="border rounded-md p-3 mb-2"><div className="text-sm">{c.content}</div><div className="text-xs text-gray-500 mt-1">{c.created_at}</div></li>)}
</ul>
<form className="mt-2 space-y-2" onSubmit={submitComment}>
<textarea className="border rounded-md px-3 py-2 w-full" value={comment} onChange={e=>setComment(e.target.value)} />
<button className="inline-flex items-center rounded-md border px-3 py-1 hover:bg-gray-50">Comment</button>
</form>
</div>
<div>
<h3 className="text-lg font-medium">Timeline</h3>
<ul className="mt-2">
{timeline && timeline.map(t => <li key={t.id} className="border rounded-md p-3 mb-2"><div className="text-sm font-medium">{t.action_type}</div><div className="text-xs text-gray-500">{t.details} — {t.created_at}</div></li>)}
</ul>
</div>
</div>
);
}