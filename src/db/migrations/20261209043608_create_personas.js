/**
 * Migración: Tabla de trabajadores (padrón electoral)
 * exports.up   -> Se ejecuta al correr `db:migrate` (crea la estructura).
 * exports.down -> Se ejecuta al correr `db:rollback` (deshace los cambios).
 */
exports.up = function (knex) {
  return knex.schema.createTable('personas', (table) => {
    // increments() crea un INT UNSIGNED AUTO_INCREMENT y lo define como llave primaria
    table.increments('id').primary();

    // unique() impide registrar dos trabajadores con el mismo DNI y crea un índice para búsquedas rápidas
    table.string('dni', 8).notNullable().unique();
    table.string('apellidos', 100).notNullable();
    table.string('nombres', 100).notNullable();

    // enum() restringe la columna en MySQL para aceptar únicamente los valores listados
    table.enum('genero', ['M', 'F']).notNullable();
    table.date('fecha_nacimiento').notNullable();
    table.enum('tipo_contrato', ['directo', 'tercero']).notNullable();

    // Auditoría: created_at se llena al insertar; updated_at se actualiza solo en cada UPDATE de MySQL
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table
      .timestamp('updated_at')
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('personas');
};