const express = require('express');
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// utilities
function ticketToPublic(t) {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    sla_minutes: t.sla_minutes,
    sla_due_at: t.sla_due_at,
    created_by: t.created_by,
    assigned_to: t.assigned_to,
    version: t.version,
    created_at: t.created_at,
    updated_at: t.updated_at
  };
}

// POST /api/tickets
router.post('/', async (req, res, next) => {
  try {
    // idempotency is handled by middleware - req.idempotency may be present
    const { title, description, sla_minutes, priority } = req.body;
    if (!title) return res.status(400).json({ error: { code: 'FIELD_REQUIRED', field: 'title', message: 'Title required' } });
    const id = uuidv4();
    const created_at = new Date();
    const slaMin = typeof sla_minutes === 'number' ? sla_minutes : 24*60;
    const sla_due_at = new Date(created_at.getTime() + slaMin*60*1000);

    const ticket = {
      id,
      title,
      description: description || '',
      sla_minutes: slaMin,
      sla_due_at: sla_due_at.toISOString(),
      priority: priority || 'medium',
      created_by: req.user.id,
      version: 1
    };

    await db('tickets').insert(ticket);
    // timeline
    await db('timeline').insert({ ticket_id: id, actor_id: req.user.id, action_type: 'CREATE', details: JSON.stringify({ title }) });

    // save idempotency mapping if present
    if (req.idempotency) {
      await db('idempotency_keys').insert({ key: req.idempotency.key, user_id: req.user.id, endpoint: req.idempotency.endpoint, resource_id: id });
    }

    const out = ticketToPublic(Object.assign({}, ticket));
    res.status(201).json({ ticket: out });
  } catch (e) { next(e); }
});

// GET /api/tickets
router.get('/', async (req, res, next) => {
  try {
    let { limit = 10, offset = 0, search = '', status, assigned_to, breached } = req.query;
    limit = Math.min(100, parseInt(limit) || 10);
    offset = parseInt(offset) || 0;

    // base query
    const base = db('tickets').select('tickets.*');

    if (status) base.where('tickets.status', status);
    if (assigned_to) base.where('tickets.assigned_to', assigned_to);

    // join latest comment text via subquery
    const latestComment = db('comments').select('content').whereRaw('comments.ticket_id = tickets.id').orderBy('created_at', 'desc').limit(1);

    if (search) {
      base.where(function() {
        this.where('tickets.title', 'like', `%${search}%`)
            .orWhere('tickets.description', 'like', `%${search}%`)
            .orWhere(latestComment, 'like', `%${search}%`);
      });
    }

    if (breached === 'true' || breached === true) {
      base.whereRaw("datetime(tickets.sla_due_at) < datetime('now') AND tickets.status != 'resolved'");
    }

    // count total (for next_offset decisions) — light approach
    const items = await base.clone().limit(limit).offset(offset).orderBy('created_at','desc');

    const mapped = items.map(ticketToPublic);

    const next_offset = mapped.length === limit ? offset + limit : null;
    res.json({ items: mapped, next_offset });
  } catch (e) { next(e); }
});

// GET /api/tickets/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const ticket = await db('tickets').where({ id }).first();
    if (!ticket) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Ticket not found' } });
    const comments = await db('comments').where({ ticket_id: id }).orderBy('created_at','asc');
    const timeline = await db('timeline').where({ ticket_id: id }).orderBy('created_at','desc');
    res.json({ ticket: ticketToPublic(ticket), comments, timeline });
  } catch (e) { next(e); }
});

// PATCH /api/tickets/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const cur = await db('tickets').where({ id }).first();
    if (!cur) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Ticket not found' } });

    const clientVersion = req.body.version;
    if (typeof clientVersion === 'undefined') return res.status(400).json({ error: { code: 'FIELD_REQUIRED', field: 'version', message: 'version required for optimistic locking' } });
    if (clientVersion !== cur.version) return res.status(409).json({ error: { code: 'STALE_UPDATE', message: 'Ticket is stale. Refresh and retry.' } });

    const updates = {};
    const allowed = ['title','description','status','assigned_to','priority','sla_minutes'];
    for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];

    // if sla_minutes changed, update sla_due_at relative to updated_at
    if (updates.sla_minutes) {
      const now = new Date();
      updates.sla_due_at = new Date(now.getTime() + updates.sla_minutes*60*1000).toISOString();
    }

    updates.version = cur.version + 1;
    updates.updated_at = new Date().toISOString();

    await db('tickets').where({ id, version: clientVersion }).update(updates);

    // timeline
    await db('timeline').insert({ ticket_id: id, actor_id: req.user.id, action_type: 'UPDATE', details: JSON.stringify(updates) });

    const updated = await db('tickets').where({ id }).first();
    res.json({ ticket: ticketToPublic(updated) });
  } catch (e) { next(e); }
});

// POST /api/tickets/:id/comments
router.post('/:id/comments', async (req, res, next) => {
  try {
    const id = req.params.id;
    const ticket = await db('tickets').where({ id }).first();
    if (!ticket) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Ticket not found' } });
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: { code: 'FIELD_REQUIRED', field: 'content', message: 'Content required' } });

    // idempotency mapping if present: req.idempotency
    const commentId = uuidv4();
    await db('comments').insert({ id: commentId, ticket_id: id, user_id: req.user.id, content });
    await db('tickets').where({ id }).update({ updated_at: new Date().toISOString() });
    await db('timeline').insert({ ticket_id: id, actor_id: req.user.id, action_type: 'COMMENT', details: JSON.stringify({ content }) });

    if (req.idempotency) {
      await db('idempotency_keys').insert({ key: req.idempotency.key, user_id: req.user.id, endpoint: req.idempotency.endpoint, resource_id: commentId });
    }

    const comment = await db('comments').where({ id: commentId }).first();
    res.status(201).json({ comment });
  } catch (e) { next(e); }
});

module.exports = router;