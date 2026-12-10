/**
 * Semilla inicial: Puebla las 5 tablas con datos de prueba realistas para GRUPOJAVAL.
 * - 30 trabajadores (personas)
 * - 3 procesos de sufragio (2 pasados + 1 activo hoy)
 * - 10 candidatos en total (entre 3 y 4 por proceso, respetando el máximo de 5)
 * - 30 propuestas (3 por cada candidato)
 * - Votos simulados (sufragios) para probar resultados y validación de voto duplicado
 */

/**
 * Helper para obtener la fecha local en formato YYYY-MM-DD.
 * Nota: NO usamos new Date().toISOString() porque usa hora UTC y en Perú (UTC-5)
 * a partir de las 7:00 PM devolvería la fecha del día siguiente.
 */
function obtenerFechaLocalHoy() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

exports.seed = async function (knex) {
  // 1. LIMPIEZA EN ORDEN INVERSO (de tablas hijas a tablas padre)
  // Es obligatorio borrar primero las tablas que contienen llaves foráneas para evitar errores de integridad.
  await knex('sufragios').del();
  await knex('propuestas').del();
  await knex('candidatos').del();
  await knex('procesos').del();
  await knex('personas').del();

  // 2. INSERTAR 30 TRABAJADORES (PERSONAS)
  // Asignamos IDs explícitos para enlazar fácilmente candidatos y votos en esta semilla.
  await knex('personas').insert([
    { id: 1,  dni: '77885500', apellidos: 'Alvarez Mendoza',   nombres: 'Mateo Daniel',      genero: 'M', fecha_nacimiento: '1992-05-14', tipo_contrato: 'directo' },
    { id: 2,  dni: '45128934', apellidos: 'Perez Morales',     nombres: 'Juan Carlos',       genero: 'M', fecha_nacimiento: '1990-08-21', tipo_contrato: 'directo' },
    { id: 3,  dni: '72341908', apellidos: 'Atuncar Quispe',    nombres: 'Luis Alberto',      genero: 'M', fecha_nacimiento: '1994-11-03', tipo_contrato: 'directo' },
    { id: 4,  dni: '71892345', apellidos: 'Tasayco Mendoza',   nombres: 'Roxana Milagros',   genero: 'F', fecha_nacimiento: '1993-02-19', tipo_contrato: 'directo' },
    { id: 5,  dni: '46781239', apellidos: 'Perez Salazar',     nombres: 'Miguel Angel',      genero: 'M', fecha_nacimiento: '1989-07-11', tipo_contrato: 'tercero' },
    { id: 6,  dni: '70451298', apellidos: 'Rojas Castillo',    nombres: 'Carla Patricia',    genero: 'F', fecha_nacimiento: '1995-03-27', tipo_contrato: 'directo' },
    { id: 7,  dni: '43908712', apellidos: 'Vargas Paredes',    nombres: 'Diego Alonso',      genero: 'M', fecha_nacimiento: '1988-09-15', tipo_contrato: 'directo' },
    { id: 8,  dni: '75612389', apellidos: 'Huaman Flores',     nombres: 'Lucia Fernanda',    genero: 'F', fecha_nacimiento: '1997-01-08', tipo_contrato: 'tercero' },
    { id: 9,  dni: '48234561', apellidos: 'Chavez Gutierrez',  nombres: 'Marco Antonio',     genero: 'M', fecha_nacimiento: '1991-12-04', tipo_contrato: 'directo' },
    { id: 10, dni: '73198456', apellidos: 'Diaz Romero',       nombres: 'Valeria Sofia',     genero: 'F', fecha_nacimiento: '1996-06-30', tipo_contrato: 'directo' },
    { id: 11, dni: '74561289', apellidos: 'Torres Medina',     nombres: 'Andres Felipe',     genero: 'M', fecha_nacimiento: '1994-04-12', tipo_contrato: 'tercero' },
    { id: 12, dni: '42987654', apellidos: 'Mendoza Rios',      nombres: 'Patricia Elena',    genero: 'F', fecha_nacimiento: '1987-10-22', tipo_contrato: 'directo' },
    { id: 13, dni: '76234190', apellidos: 'Quispe Navarro',    nombres: 'Kevin Alexander',   genero: 'M', fecha_nacimiento: '1998-08-05', tipo_contrato: 'tercero' },
    { id: 14, dni: '44871236', apellidos: 'Castillo Vega',     nombres: 'Sandra Isabel',     genero: 'F', fecha_nacimiento: '1990-01-17', tipo_contrato: 'directo' },
    { id: 15, dni: '71239845', apellidos: 'Salazar Cruz',      nombres: 'Jorge Luis',        genero: 'M', fecha_nacimiento: '1993-09-29', tipo_contrato: 'directo' },
    { id: 16, dni: '75901234', apellidos: 'Herrera Campos',    nombres: 'Diana Carolina',    genero: 'F', fecha_nacimiento: '1995-11-18', tipo_contrato: 'tercero' },
    { id: 17, dni: '41765432', apellidos: 'Gomez Espinoza',    nombres: 'Roberto Carlos',    genero: 'M', fecha_nacimiento: '1985-05-06', tipo_contrato: 'directo' },
    { id: 18, dni: '72908123', apellidos: 'Silva Aguilar',     nombres: 'Fiorella Jazmin',   genero: 'F', fecha_nacimiento: '1996-03-14', tipo_contrato: 'directo' },
    { id: 19, dni: '47345678', apellidos: 'Ramos Cordova',     nombres: 'Hector Manuel',     genero: 'M', fecha_nacimiento: '1991-07-25', tipo_contrato: 'tercero' },
    { id: 20, dni: '76891234', apellidos: 'Paredes Leon',      nombres: 'Camila Alejandra',  genero: 'F', fecha_nacimiento: '1999-02-09', tipo_contrato: 'tercero' },
    { id: 21, dni: '45678912', apellidos: 'Flores Cabrera',    nombres: 'Cesar Augusto',     genero: 'M', fecha_nacimiento: '1989-12-19', tipo_contrato: 'directo' },
    { id: 22, dni: '73456129', apellidos: 'Morales Pacheco',   nombres: 'Gabriela Nicole',   genero: 'F', fecha_nacimiento: '1997-04-28', tipo_contrato: 'directo' },
    { id: 23, dni: '49123456', apellidos: 'Ortega Fuentes',    nombres: 'Christian Javier',  genero: 'M', fecha_nacimiento: '1992-06-11', tipo_contrato: 'tercero' },
    { id: 24, dni: '70981234', apellidos: 'Delgado Luna',      nombres: 'Katherin Lizeth',   genero: 'F', fecha_nacimiento: '1994-10-03', tipo_contrato: 'directo' },
    { id: 25, dni: '46234890', apellidos: 'Cardenas Soto',     nombres: 'Victor Hugo',       genero: 'M', fecha_nacimiento: '1988-08-16', tipo_contrato: 'directo' },
    { id: 26, dni: '74123987', apellidos: 'Peña Bautista',     nombres: 'Melissa Andrea',    genero: 'F', fecha_nacimiento: '1995-07-07', tipo_contrato: 'tercero' },
    { id: 27, dni: '43567891', apellidos: 'Guerrero Ponce',    nombres: 'Oscar Eduardo',     genero: 'M', fecha_nacimiento: '1986-11-24', tipo_contrato: 'directo' },
    { id: 28, dni: '75345612', apellidos: 'Zambrano Reyes',    nombres: 'Natalia Belen',     genero: 'F', fecha_nacimiento: '1998-01-31', tipo_contrato: 'tercero' },
    { id: 29, dni: '48901234', apellidos: 'Medina Carranza',   nombres: 'Bruno Sebastian',   genero: 'M', fecha_nacimiento: '1991-03-08', tipo_contrato: 'directo' },
    { id: 30, dni: '71678923', apellidos: 'Navarro Palacios',  nombres: 'Claudia Vanessa',   genero: 'F', fecha_nacimiento: '1993-05-20', tipo_contrato: 'directo' }
  ]);

  // 3. INSERTAR 3 PROCESOS DE SUFRAGIO
  // Dos pasados (para consultar en "Comicios pasados") y uno activo hoy todo el día (para probar votaciones).
  const fechaHoy = obtenerFechaLocalHoy();

  await knex('procesos').insert([
    {
      id: 1,
      objetivo: 'Comité de Seguridad y Salud 2026-1',
      periodo: '2026-I',
      fecha_sufragio: '2026-06-15',
      hora_inicio: '08:00:00',
      hora_fin: '17:00:00'
    },
    {
      id: 2,
      objetivo: 'Comité de Bienestar Social 2026-2',
      periodo: '2026-II',
      fecha_sufragio: '2026-10-20',
      hora_inicio: '08:00:00',
      hora_fin: '17:00:00'
    },
    {
      id: 3,
      objetivo: 'Comité deporte 2027-1',
      periodo: '2027-I',
      fecha_sufragio: fechaHoy, // Siempre activo hoy al correr db:reset
      hora_inicio: '00:00:00',
      hora_fin: '23:59:59'
    }
  ]);

  // 4. INSERTAR CANDIDATOS (máximo 5 por proceso)
  await knex('candidatos').insert([
    // Proceso 1: Comité de Seguridad y Salud 2026-1 (3 candidatos)
    { id: 1, proceso_id: 1, persona_id: 1,  slogan: 'Cuerpo sano en mente sana' },
    { id: 2, proceso_id: 1, persona_id: 5,  slogan: 'Cuidando nuestra salud' },
    { id: 3, proceso_id: 1, persona_id: 6,  slogan: 'Prevención y seguridad para todos' },

    // Proceso 2: Comité de Bienestar Social 2026-2 (4 candidatos)
    { id: 4, proceso_id: 2, persona_id: 7,  slogan: 'Unidos por un mejor clima laboral' },
    { id: 5, proceso_id: 2, persona_id: 8,  slogan: 'Escuchamos tu voz, creamos cambios' },
    { id: 6, proceso_id: 2, persona_id: 9,  slogan: 'Bienestar real para cada equipo' },
    { id: 7, proceso_id: 2, persona_id: 10, slogan: 'Más integración, mejores resultados' },

    // Proceso 3 (ACTIVO): Comité deporte 2027-1 (3 candidatos del mockup)
    { id: 8,  proceso_id: 3, persona_id: 2, slogan: 'Deporte que une a toda la empresa' },
    { id: 9,  proceso_id: 3, persona_id: 3, slogan: 'Energía, disciplina y juego limpio' },
    { id: 10, proceso_id: 3, persona_id: 4, slogan: 'Más espacios deportivos para todos' }
  ]);

  // 5. INSERTAR PROPUESTAS (mínimo 3 por cada candidato)
  await knex('propuestas').insert([
    // Candidato 1 (Mateo Daniel Alvarez Mendoza)
    { candidato_id: 1, descripcion: 'Implementar pausas activas guiadas de 10 minutos cada turno' },
    { candidato_id: 1, descripcion: 'Renovar sillas ergonómicas y soportes en las áreas operativas' },
    { candidato_id: 1, descripcion: 'Realizar chequeos médicos preventivos cada semestre' },

    // Candidato 2 (Miguel Angel Perez Salazar)
    { candidato_id: 2, descripcion: 'Ampliar los botiquines de primeros auxilios en cada sede' },
    { candidato_id: 2, descripcion: 'Dictar talleres trimestrales de manejo del estrés laboral' },
    { candidato_id: 2, descripcion: 'Habilitar un canal rápido para reportar incidentes de seguridad' },

    // Candidato 3 (Carla Patricia Rojas Castillo)
    { candidato_id: 3, descripcion: 'Ejecutar simulacros prácticos de evacuación con brigadas capacitadas' },
    { candidato_id: 3, descripcion: 'Mejorar la señalización e iluminación en zonas de tránsito' },
    { candidato_id: 3, descripcion: 'Entregar equipos de protección renovados al inicio de cada periodo' },

    // Candidato 4 (Diego Alonso Vargas Paredes)
    { candidato_id: 4, descripcion: 'Gestionar convenios de descuento con gimnasios y centros educativos' },
    { candidato_id: 4, descripcion: 'Organizar celebraciones mensuales para cumpleañeros del área' },
    { candidato_id: 4, descripcion: 'Mejorar el equipamiento del comedor y zona de descanso' },

    // Candidato 5 (Lucia Fernanda Huaman Flores)
    { candidato_id: 5, descripcion: 'Crear campañas de reconocimiento mensual al desempeño en equipo' },
    { candidato_id: 5, descripcion: 'Impulsar voluntariados corporativos con impacto en la comunidad' },
    { candidato_id: 5, descripcion: 'Implementar encuestas anónimas semestrales de satisfacción laboral' },

    // Candidato 6 (Marco Antonio Chavez Gutierrez)
    { candidato_id: 6, descripcion: 'Organizar jornadas de integración familiar dos veces al año' },
    { candidato_id: 6, descripcion: 'Habilitar salas de lactancia y bienestar adecuadas en sede central' },
    { candidato_id: 6, descripcion: 'Promover talleres de finanzas personales para todos los trabajadores' },

    // Candidato 7 (Valeria Sofia Diaz Romero)
    { candidato_id: 7, descripcion: 'Lanzar clubes culturales de lectura, música y fotografía' },
    { candidato_id: 7, descripcion: 'Gestionar vales de alimentación adicionales en fechas festivas' },
    { candidato_id: 7, descripcion: 'Crear un boletín mensual con logros y noticias del personal' },

    // Candidato 8 (Juan Carlos Perez Morales - Proceso Activo)
    { candidato_id: 8, descripcion: 'Organizar campeonato relámpago interáreas de fútbol y vóley mixto' },
    { candidato_id: 8, descripcion: 'Gestionar alquiler semanal de canchas sintéticas subvencionadas' },
    { candidato_id: 8, descripcion: 'Entregar indumentaria deportiva oficial a todos los equipos inscritos' },

    // Candidato 9 (Luis Alberto Atuncar Quispe - Proceso Activo)
    { candidato_id: 9, descripcion: 'Crear el club de running y caminatas saludables de fin de semana' },
    { candidato_id: 9, descripcion: 'Incluir torneos de ajedrez, tenis de mesa y básquet en las olimpiadas' },
    { candidato_id: 9, descripcion: 'Establecer convenios con nutricionistas deportivos para el personal' },

    // Candidato 10 (Roxana Milagros Tasayco Mendoza - Proceso Activo)
    { candidato_id: 10, descripcion: 'Implementar clases gratuitas de funcional y baile después del horario laboral' },
    { candidato_id: 10, descripcion: 'Garantizar categorías femeninas y mixtas en todos los torneos internos' },
    { candidato_id: 10, descripcion: 'Premiar la participación constante con incentivos y días libres' }
  ]);

  // 6. INSERTAR VOTOS SIMULADOS (SUFRAGIOS)
  // Proceso 1 (pasado): 20 votos distribuidos
  const votosProceso1 = [
    // 9 votos para candidato 1
    { proceso_id: 1, persona_id: 1,  candidato_id: 1 },
    { proceso_id: 1, persona_id: 2,  candidato_id: 1 },
    { proceso_id: 1, persona_id: 3,  candidato_id: 1 },
    { proceso_id: 1, persona_id: 4,  candidato_id: 1 },
    { proceso_id: 1, persona_id: 7,  candidato_id: 1 },
    { proceso_id: 1, persona_id: 8,  candidato_id: 1 },
    { proceso_id: 1, persona_id: 9,  candidato_id: 1 },
    { proceso_id: 1, persona_id: 10, candidato_id: 1 },
    { proceso_id: 1, persona_id: 11, candidato_id: 1 },
    // 6 votos para candidato 2
    { proceso_id: 1, persona_id: 5,  candidato_id: 2 },
    { proceso_id: 1, persona_id: 12, candidato_id: 2 },
    { proceso_id: 1, persona_id: 13, candidato_id: 2 },
    { proceso_id: 1, persona_id: 14, candidato_id: 2 },
    { proceso_id: 1, persona_id: 15, candidato_id: 2 },
    { proceso_id: 1, persona_id: 16, candidato_id: 2 },
    // 5 votos para candidato 3
    { proceso_id: 1, persona_id: 6,  candidato_id: 3 },
    { proceso_id: 1, persona_id: 17, candidato_id: 3 },
    { proceso_id: 1, persona_id: 18, candidato_id: 3 },
    { proceso_id: 1, persona_id: 19, candidato_id: 3 },
    { proceso_id: 1, persona_id: 20, candidato_id: 3 }
  ];

  // Proceso 2 (pasado): 18 votos distribuidos
  const votosProceso2 = [
    // 6 votos para candidato 4
    { proceso_id: 2, persona_id: 1,  candidato_id: 4 },
    { proceso_id: 2, persona_id: 2,  candidato_id: 4 },
    { proceso_id: 2, persona_id: 3,  candidato_id: 4 },
    { proceso_id: 2, persona_id: 7,  candidato_id: 4 },
    { proceso_id: 2, persona_id: 11, candidato_id: 4 },
    { proceso_id: 2, persona_id: 12, candidato_id: 4 },
    // 5 votos para candidato 5
    { proceso_id: 2, persona_id: 4,  candidato_id: 5 },
    { proceso_id: 2, persona_id: 8,  candidato_id: 5 },
    { proceso_id: 2, persona_id: 13, candidato_id: 5 },
    { proceso_id: 2, persona_id: 14, candidato_id: 5 },
    { proceso_id: 2, persona_id: 15, candidato_id: 5 },
    // 4 votos para candidato 6
    { proceso_id: 2, persona_id: 5,  candidato_id: 6 },
    { proceso_id: 2, persona_id: 9,  candidato_id: 6 },
    { proceso_id: 2, persona_id: 16, candidato_id: 6 },
    { proceso_id: 2, persona_id: 17, candidato_id: 6 },
    // 3 votos para candidato 7
    { proceso_id: 2, persona_id: 6,  candidato_id: 7 },
    { proceso_id: 2, persona_id: 10, candidato_id: 7 },
    { proceso_id: 2, persona_id: 18, candidato_id: 7 }
  ];

  // Proceso 3 (ACTIVO): 6 votos iniciales.
  // Dejamos libre a persona_id 1 (DNI 77885500 - Mateo Alvarez) para votar en vivo,
  // y ya marcados a los IDs 11 al 16 (ej. DNI 74561289) para probar el bloqueo por voto repetido.
  const votosProceso3 = [
  //  { proceso_id: 3, persona_id: 11, candidato_id: 8 },
  //  { proceso_id: 3, persona_id: 12, candidato_id: 8 },
  //  { proceso_id: 3, persona_id: 13, candidato_id: 9 },
  // { proceso_id: 3, persona_id: 14, candidato_id: 9 },
  //  { proceso_id: 3, persona_id: 15, candidato_id: 9 },
  //  { proceso_id: 3, persona_id: 16, candidato_id: 10 }
  ];

  await knex('sufragios').insert([
    ...votosProceso1,
    ...votosProceso2,
    ...votosProceso3
  ]);
};