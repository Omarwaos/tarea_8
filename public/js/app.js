import { cargarHome } from './home.js';
import { cargarTrabajadores } from './trabajadores.js';
import { cargarEquipos } from './equipos.js';
import { iniciarSufragio } from './sufragio.js';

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

const cargadoresVista = {
  home: cargarHome,
  trabajadores: cargarTrabajadores,
  equipos: cargarEquipos,
  sufragio: iniciarSufragio
};

function cambiarVista(nombreVista) {
  document.querySelectorAll('.vista').forEach((seccion) => {
    seccion.classList.toggle('activa', seccion.id === `vista-${nombreVista}`);
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('activo', btn.dataset.vista === nombreVista);
  });

  if (cargadoresVista[nombreVista]) {
    cargadoresVista[nombreVista]();
  }
}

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

  cambiarVista('home');
});