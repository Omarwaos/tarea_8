
exports.up = function (knex) {
  return knex.schema.createTable('procesos', (table) => {
    table.increments('id').primary();

    table.string('objetivo', 150).notNullable();
    table.string('periodo', 50).notNullable();

    table.date('fecha_sufragio').notNullable();
    table.time('hora_inicio').notNullable();
    table.time('hora_fin').notNullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table
      .timestamp('updated_at')
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('procesos');
};