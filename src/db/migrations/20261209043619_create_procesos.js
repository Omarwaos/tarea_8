/**
 * Migración: Tabla de procesos de elección (comicios)
 * Almacena el objetivo, el periodo y la ventana única de fecha/hora habilitada para votar.
 */
exports.up = function (knex) {
  return knex.schema.createTable('procesos', (table) => {
    table.increments('id').primary();

    table.string('objetivo', 150).notNullable(); // Ej: "Comité deporte 2027-1"
    table.string('periodo', 50).notNullable();   // Ej: "2027-I"

    // Separamos fecha y horas para validar fácilmente si el comicio está activo en el momento actual
    table.date('fecha_sufragio').notNullable();
    table.time('hora_inicio').notNullable();
    table.time('hora_fin').notNullable();

    // created_at cumple además con el requisito de saber exactamente cuándo se creó el proceso
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table
      .timestamp('updated_at')
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('procesos');
};