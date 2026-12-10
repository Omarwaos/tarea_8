exports.up = function (knex) {
  return knex.schema.createTable('sufragios', (table) => {
    table.increments('id').primary();

    table
      .integer('proceso_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('procesos')
      .onDelete('RESTRICT');

    table
      .integer('persona_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('personas')
      .onDelete('RESTRICT');

    table
      .integer('candidato_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('candidatos')
      .onDelete('RESTRICT');

    table.unique(['proceso_id', 'persona_id'], 'uk_sufragio_proceso_persona');

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table
      .timestamp('updated_at')
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('sufragios');
};