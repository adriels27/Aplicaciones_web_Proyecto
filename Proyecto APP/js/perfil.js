document.addEventListener("DOMContentLoaded", () => {
  // Obtener usuario actual
  const current = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!current) {
    alert("Inicia sesión primero.");
    return (window.location.href = "login.html");
  }

  const user = current.email;
  const infoPerfil = document.getElementById("infoPerfil");
  const resumen = document.getElementById("resumenProgreso");
  const barraGlobal = document.getElementById("barraProgresoGlobal");
  const porcentajeGlobal = document.getElementById("porcentajeGlobal");
  const listaCompletados = document.getElementById("listaCompletados");

  // Cargar datos guardados
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const usuarioData = users.find(u => u.email === user);
  const cursos = JSON.parse(localStorage.getItem("cursos")) || [];
  const progreso = JSON.parse(localStorage.getItem("progresoTareas")) || {};

  // Mostrar perfil básico
  if (usuarioData) {
    infoPerfil.innerHTML = `
      <li><strong>Nombre:</strong> ${usuarioData.name}</li>
      <li><strong>Correo:</strong> ${usuarioData.email}</li>
      <li><strong>Teléfono:</strong> ${usuarioData.telefono || "-"}</li>
      <li><strong>Carrera:</strong> ${usuarioData.carrera || "-"}</li>
      <li><strong>Semestre:</strong> ${usuarioData.semestre || "-"}</li>
      <li><strong>Barrio:</strong> ${usuarioData.barrio || "-"}</li>
      <li><strong>Año de nacimiento:</strong> ${usuarioData.nacimiento || "-"}</li>
    `;
  }

  // Calcular progreso global
  let cursosInscritos = [];
  let totalPorcentajes = 0;
  let cursosCompletos = [];

  cursos.forEach((curso) => {
    const inscrito = curso.estudiantes?.some(e => e.email === user);
    if (!inscrito || !curso.tareas || curso.tareas.length === 0) return;

    cursosInscritos.push(curso);
    const tareasTotales = curso.tareas.length;
    const completadas = (progreso[user]?.[curso.nombre]?.length) || 0;
    const porcentaje = Math.round((completadas / tareasTotales) * 100);
    totalPorcentajes += porcentaje;

    if (porcentaje === 100) cursosCompletos.push(curso.nombre);
  });

  // Calcular promedio global
  const promedio = cursosInscritos.length > 0
    ? Math.round(totalPorcentajes / cursosInscritos.length)
    : 0;

  resumen.innerHTML = `
    <p><strong>Cursos inscritos:</strong> ${cursosInscritos.length}</p>
    <p><strong>Progreso promedio:</strong> ${promedio}%</p>
  `;
  barraGlobal.style.width = `${promedio}%`;
  porcentajeGlobal.textContent = `${promedio}%`;

  // Mostrar lista de cursos completados
  if (cursosCompletos.length > 0) {
    listaCompletados.innerHTML = cursosCompletos
      .map(c => `<li>✅ ${c}</li>`)
      .join("");
  } else {
    listaCompletados.innerHTML = "<li>No has completado ningún curso todavía.</li>";
  }

  // Cierre de sesión
  const logout = document.getElementById("logoutBtn");
  if (logout) {
    logout.addEventListener("click", () => {
      localStorage.removeItem("currentUser");
      alert("Sesión cerrada.");
      window.location.href = "index.html";
    });
  }
});
