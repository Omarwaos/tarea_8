exports.up = function (knex) {
  return knex.schema.createTable('personas', (table) => {
    table.increments('id').primary();

    table.string('dni', 8).notNullable().unique();
    table.string('apellidos', 100).notNullable();
    table.string('nombres', 100).notNullable();

    table.enum('genero', ['M', 'F']).notNullable();
    table.date('fecha_nacimiento').notNullable();
    table.enum('tipo_contrato', ['directo', 'tercero']).notNullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table
      .timestamp('updated_at')
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('personas');
};