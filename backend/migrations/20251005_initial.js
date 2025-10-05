exports.up = function(knex) {
    return knex.schema
      .createTable('users', table => {
        table.uuid('id').primary();
        table.string('name');
        table.string('email').unique().notNullable();
        table.string('password_hash').notNullable();
        table.string('role').notNullable().defaultTo('user');
        table.timestamp('created_at').defaultTo(knex.fn.now());
      })
      .createTable('tickets', table => {
        table.uuid('id').primary();
        table.string('title').notNullable();
        table.text('description');
        table.string('status').notNullable().defaultTo('open');
        table.string('priority').notNullable().defaultTo('medium');
        table.integer('sla_minutes').defaultTo(24*60);
        table.timestamp('sla_due_at');
        table.uuid('created_by').references('id').inTable('users').onDelete('SET NULL');
        table.uuid('assigned_to').references('id').inTable('users').onDelete('SET NULL');
        table.integer('version').notNullable().defaultTo(1);
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());
      })
      .createTable('comments', table => {
        table.uuid('id').primary();
        table.uuid('ticket_id').references('id').inTable('tickets').onDelete('CASCADE');
        table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');
        table.text('content').notNullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());
      })
      .createTable('timeline', table => {
        table.increments('id').primary();
        table.uuid('ticket_id').references('id').inTable('tickets').onDelete('CASCADE');
        table.uuid('actor_id').references('id').inTable('users').onDelete('SET NULL');
        table.string('action_type');
        table.json('details');
        table.timestamp('created_at').defaultTo(knex.fn.now());
      })
      .createTable('idempotency_keys', table => {
        table.increments('id').primary();
        table.string('key').notNullable();
        table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.string('endpoint').notNullable();
        table.string('resource_id');
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.unique(['key','user_id','endpoint']);
      });
  };
  
  exports.down = function(knex) {
    return knex.schema
      .dropTableIfExists('idempotency_keys')
      .dropTableIfExists('timeline')
      .dropTableIfExists('comments')
      .dropTableIfExists('tickets')
      .dropTableIfExists('users');
  };