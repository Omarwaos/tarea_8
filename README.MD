# GRUPOJAVAL — Sistema de Sufragio Electrónico

Aplicación web full-stack para el control de personal y la gestión de procesos de elección interna de comités en **GRUPOJAVAL**. Desarrollada con **Node.js, Express, Knex.js, MySQL** y **JavaScript modular (ES Modules)** sin frameworks externos en el frontend.

---

## Características y Módulos

* **Home (Resultados en tiempo real):** Visualización dinámica del proceso electoral activo mediante tabla de resumen, conteo de puntos, porcentajes y barras de progreso, además de un selector para consultar el historial de comicios anteriores.
* **Gestión de Trabajadores (CRUD completo):**
  * Registro, edición y eliminación del personal (`id`, `dni`, `apellidos`, `nombres`, `genero`, `fecha_nacimiento`, `tipo_contrato`: `directo` o `tercero`).
  * Buscador instantáneo por DNI, apellidos o nombres y **paginación dinámica (10 registros por página)**.
  * Validación en frontend y backend (DNI numérico de 8 dígitos, nombres alfabéticos y rango de edad válido entre 18 y 100 años).
* **Equipos y Propuestas:** Consulta de los candidatos inscritos por proceso electoral junto con su slogan y propuestas.
* **Sufragio Electrónico:**
  * Identificación del trabajador mediante su número de **DNI**.
  * Validación automática de proceso electoral activo y verificación de voto previo.
  * Solicitud de confirmación explícita antes de registrar el sufragio y reinicio automático de la vista para el siguiente votante.
* **Diseño Responsive:** Interfaz adaptable a escritorio, tablet y móvil con menú hamburguesa desplegable.

---

## Reglas de Negocio e Integridad de Datos

El sistema garantiza la transparencia del proceso electoral tanto en la lógica de negocio como en el motor de base de datos MySQL:

1. **Padrón unificado:** Todo trabajador registrado en `personas` forma parte automáticamente del padrón electoral y puede ejercer su voto o postular como candidato.
2. **Prevención de doble voto (`UNIQUE`):** La tabla `sufragios` cuenta con la restricción única compuesta `uk_sufragio_proceso_persona (proceso_id, persona_id)`. Dado que el voto se vincula al `id` interno y no al DNI, modificar los datos personales de un trabajador no le permite sufragar dos veces.
3. **Protección del historial electoral (`ON DELETE RESTRICT`):** Las llaves foráneas en `sufragios` y `candidatos` utilizan `ON DELETE RESTRICT`, complementadas con una validación previa en el controlador (`HTTP 409 Conflict`), impidiendo eliminar trabajadores que ya tengan votos emitidos o candidaturas registradas.
4. **Seguridad HTTP y manejo de errores:** Implementación de cabeceras seguras con `helmet`, limitación de peticiones (`express-rate-limit`) y middleware centralizado para capturar errores de integridad relacional de MySQL (`ER_DUP_ENTRY`, `ER_ROW_IS_REFERENCED_2`, `ER_NO_REFERENCED_ROW_2`).

---

## Stack Tecnológico

* **Backend:** Node.js, Express, Knex.js, MySQL2, Dotenv, Helmet, Express Rate Limit.
* **Frontend:** HTML5, CSS3 (Grid / Flexbox / Media Queries), JavaScript Vanilla (`type="module"`).
* **Base de Datos:** MySQL (Migraciones y Seeds gestionados con Knex).

---

## Instalación y ejecución local

1. Clona el repositorio y instala las dependencias correspondientes
```
git clone -b proyecto-final [https://github.com/Omarwaos/tarea_8.git](https://github.com/Omarwaos/tarea_8.git)
cd tarea_8
npm install
```
2. Crea un archivo .env en la raíz del proyecto con las credenciales del servidor

3. Crear la base de datos y ejecutar migraciones + semillas:
Crea la base de datos vacía en MySQL con el nombre definido en DB_NAME y ejecuta lo siguiente:
```
npm run db:reset
```
4. Para levantar el servidor usa este comando:
```
npm run dev
```