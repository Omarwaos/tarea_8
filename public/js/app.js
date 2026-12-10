import { cargarHome } from './home.js';
import { cargarTrabajadores } from './trabajadores.js';
import { cargarEquipos } from './equipos.js';
import { iniciarSufragio } from './sufragio.js';

/**
 * Helper centralizado para hacer peticiones a nuestra API REST.
 * Convierte la respuesta a JSON y lanza un error legible si el backend responde 4xx/5xx.
 */
export async function apiFetch(url, opciones = {}) {
  const respuesta = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(opciones.headers || {}) },
    ...opciones
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || 'Error al comunicarse con el servidor');
  }

  return datos;
}

/**
 * Mapa de acciones: cada vez que entramos a una vista, ejecutamos su carga inicial.
 */
const cargadoresVista = {
  home: cargarHome,
  trabajadores: cargarTrabajadores,
  equipos: cargarEquipos,
  sufragio: iniciarSufragio
};

/**
 * Cambia la sección visible y resalta el botón correspondiente en el Navbar.
 */
function cambiarVista(nombreVista) {
  // 1. Ocultamos todas las vistas y mostramos solo la elegida
  document.querySelectorAll('.vista').forEach((seccion) => {
    seccion.classList.toggle('activa', seccion.id === `vista-${nombreVista}`);
  });

  // 2. Actualizamos el estado activo del botón en el Navbar
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('activo', btn.dataset.vista === nombreVista);
  });

  // 3. Ejecutamos el módulo JS correspondiente a esa pantalla
  if (cargadoresVista[nombreVista]) {
    cargadoresVista[nombreVista]();
  }
}

// Configuramos los clics del Navbar y del menú hamburguesa al cargar el documento
document.addEventListener('DOMContentLoaded', () => {
  const btnMenu = document.getElementById('btn-menu-movil');
  const navLinks = document.getElementById('navbar-links');

  const cerrarMenuMovil = () => {
    navLinks.classList.remove('abierto');
    btnMenu.classList.remove('abierto');
    btnMenu.setAttribute('aria-expanded', 'false');
  };

  btnMenu.addEventListener('click', () => {
    const abierto = navLinks.classList.toggle('abierto');
    btnMenu.classList.toggle('abierto', abierto);
    btnMenu.setAttribute('aria-expanded', String(abierto));
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      cambiarVista(btn.dataset.vista);
      cerrarMenuMovil();
    });
  });

  // Vista por defecto al abrir la web: Home
  cambiarVista('home');
});