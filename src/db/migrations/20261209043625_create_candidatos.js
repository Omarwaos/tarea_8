exports.up = function (knex) {
  return knex.schema.createTable('candidatos', (table) => {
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

    table.string('slogan', 200).notNullable();

    table.unique(['proceso_id', 'persona_id'], 'uk_candidato_proceso_persona');

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table
      .timestamp('updated_at')
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('candidatos');
};