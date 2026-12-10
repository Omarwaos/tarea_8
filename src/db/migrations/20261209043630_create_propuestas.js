exports.up = function (knex) {
  return knex.schema.createTable('propuestas', (table) => {
    table.increments('id').primary();

    table
      .integer('candidato_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('candidatos')
      .onDelete('CASCADE');

    table.string('descripcion', 255).notNullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table
      .timestamp('updated_at')
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('propuestas');
};