const knex = require('knex');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

exports.seed = async function(knex) {
  await knex('idempotency_keys').del();
  await knex('timeline').del();
  await knex('comments').del();
  await knex('tickets').del();
  await knex('users').del();

  const pwd = await bcrypt.hash('Password123', 10);
  const users = [
    { id: uuidv4(), name: 'Admin', email: 'admin@example.com', password_hash: pwd, role: 'admin' },
    { id: uuidv4(), name: 'Agent', email: 'agent@example.com', password_hash: pwd, role: 'agent' },
    { id: uuidv4(), name: 'User', email: 'user@example.com', password_hash: pwd, role: 'user' }
  ];
  await knex('users').insert(users);

  // sample ticket
  const ticketId = uuidv4();
  await knex('tickets').insert({
    id: ticketId,
    title: 'Sample ticket: Printer issue',
    description: 'Printer is not working in room 101',
    status: 'open',
    priority: 'high',
    sla_minutes: 120,
    sla_due_at: new Date(Date.now() + 120*60*1000),
    created_by: users[2].id,
    assigned_to: users[1].id,
    version: 1
  });

  await knex('comments').insert({ id: uuidv4(), ticket_id: ticketId, user_id: users[1].id, content: 'Looking into it.' });
  await knex('timeline').insert({ ticket_id: ticketId, actor_id: users[2].id, action_type: 'CREATE', details: JSON.stringify({ title: 'Printer issue' }) });
};