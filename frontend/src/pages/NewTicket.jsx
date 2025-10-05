import React, { useState } from 'react';
import { createTicket } from '../api';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';


export default function NewTicket() {
const [title, setTitle] = useState('');
const [desc, setDesc] = useState('');
const [sla, setSla] = useState(60);
const navigate = useNavigate();

async function submit(e) {
    e.preventDefault();
    const idempotencyKey = uuidv4();
    const res = await createTicket({ title, description: desc, sla_minutes: parseInt(sla) }, idempotencyKey);
    if (res.ticket) navigate(`/tickets/${res.ticket.id}`);
    else alert(JSON.stringify(res));
    }
    
    
return (
<div className="max-w-2xl mx-auto p-4">
<form onSubmit={submit} className="space-y-4">
<h2 className="text-xl font-semibold">New Ticket</h2>
<div>
<label className="text-sm text-gray-500">Title</label>
<input className="mt-1 border rounded-md px-3 py-2 w-full" value={title} onChange={e=>setTitle(e.target.value)} />
</div>
<div>
<label className="text-sm text-gray-500">Description</label>
<textarea className="mt-1 border rounded-md px-3 py-2 w-full" value={desc} onChange={e=>setDesc(e.target.value)} />
</div>
<div>
<label className="text-sm text-gray-500">SLA minutes</label>
<input className="mt-1 border rounded-md px-3 py-2 w-full" type="number" value={sla} onChange={e=>setSla(e.target.value)} />
</div>
<button className="inline-flex items-center rounded-md bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-500" type="submit">Create</button>
</form>
</div>
)
}