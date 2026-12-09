/**
 * Migración: Tabla de candidatos por proceso
 * Relaciona a un trabajador (personas) con una elección (procesos) y guarda su slogan.
 * Nota: El límite de máximo 5 candidatos por proceso se controlará en la lógica del backend.
 */
exports.up = function (knex) {
  return knex.schema.createTable('candidatos', (table) => {
    table.increments('id').primary();

    // IMPORTANTE en MySQL: toda llave foránea que apunte a un increments() DEBE llevar .unsigned()
    // para que los tipos de datos coincidan exactamente; si no, MySQL lanzará error de clave foránea.
    table
      .integer('proceso_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('procesos')
      .onDelete('CASCADE'); // Si se elimina un proceso, se eliminan sus candidatos automáticamente

    table
      .integer('persona_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('personas')
      .onDelete('CASCADE');

    table.string('slogan', 200).notNullable();

    // Llave única compuesta: evita que la misma persona sea registrada dos veces en el mismo comicio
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