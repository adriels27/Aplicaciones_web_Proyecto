document.addEventListener("DOMContentLoaded", () => {
  // 1️⃣ Verificar sesión
  const current = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!current) {
    alert("Inicia sesión primero.");
    return (window.location.href = "login.html");
  }

  const usuario = current.email;
  const listaCursos = document.getElementById("listaCursos");
  const estadoSolicitudes = document.getElementById("estadoSolicitudes");

  let cursos = JSON.parse(localStorage.getItem("cursos")) || [];
  let solicitudes = JSON.parse(localStorage.getItem("solicitudes")) || [];

  renderCursos();
  renderEstado();

  // ===============================
  // 🧱 Renderizar cursos disponibles
  // ===============================
  function renderCursos() {
    listaCursos.innerHTML = "";

    if (cursos.length === 0) {
      listaCursos.innerHTML = "<p>No hay cursos disponibles.</p>";
      return;
    }

    cursos.forEach((curso, index) => {
      if (!curso.estudiantes) curso.estudiantes = [];
      if (!curso.tareas) curso.tareas = [];

      const yaSolicitado = solicitudes.some(
        (s) => s.usuario === usuario && s.curso === curso.nombre
      );
      const yaInscrito = curso.estudiantes.some((e) => e.email === usuario);
      const lleno = curso.estudiantes.length >= curso.limite;

      const div = document.createElement("div");
      div.className = "curso-card";
      div.innerHTML = `
        <h3>${curso.nombre}</h3>
        <p>${curso.descripcion}</p>
        <p><strong>Instructor:</strong> ${curso.instructor}</p>
        <p><strong>Cupo:</strong> ${curso.estudiantes.length}/${curso.limite}</p>
        <button class="solicitar" data-index="${index}">Solicitar ingreso</button>
        <div class="tareas-container" id="tareas-${index}"></div>
      `;
      listaCursos.appendChild(div);

      const btn = div.querySelector(".solicitar");
      if (yaInscrito) {
        btn.disabled = true;
        btn.textContent = "Ya estás inscrito ✅";
        mostrarTareas(curso, index); // 🔹 Mostrar tareas solo si está inscrito
      } else if (yaSolicitado) {
        btn.disabled = true;
        btn.textContent = "Solicitud enviada 🕓";
      } else if (lleno) {
        btn.disabled = true;
        btn.textContent = "Curso lleno ❌";
      }

      btn.addEventListener("click", () => {
        if (curso.estudiantes.length >= curso.limite) {
          alert("El curso está lleno.");
          return;
        }
        if (yaSolicitado || yaInscrito) return;

        solicitudes.push({ usuario, curso: curso.nombre, estado: "pendiente" });
        localStorage.setItem("solicitudes", JSON.stringify(solicitudes));
        alert(`Solicitud enviada para: ${curso.nombre}`);
        renderCursos();
        renderEstado();
      });
    });
  }

  // ===============================
  // 🧾 Renderizar estado de solicitudes
  // ===============================
  function renderEstado() {
    estadoSolicitudes.innerHTML = "";
    const mias = solicitudes.filter((s) => s.usuario === usuario);

    if (mias.length === 0) {
      estadoSolicitudes.innerHTML = "<p>No tienes solicitudes aún.</p>";
      return;
    }

    mias.forEach((s) => {
      const li = document.createElement("li");
      li.textContent = `${s.curso} — Estado: ${s.estado}`;
      estadoSolicitudes.appendChild(li);
    });
  }

  // ===============================
  // 📋 Mostrar tareas del curso
  // ===============================
  function mostrarTareas(curso, index) {
    const contenedor = document.getElementById(`tareas-${index}`);
    contenedor.innerHTML = "<h4>Tareas del curso</h4>";

    if (!curso.tareas || curso.tareas.length === 0) {
      contenedor.innerHTML += "<p>No hay tareas asignadas.</p>";
      return;
    }

    // Cargar progreso del usuario
    let progresoData = JSON.parse(localStorage.getItem("progresoTareas")) || {};
    if (!progresoData[usuario]) progresoData[usuario] = {};
    if (!progresoData[usuario][curso.nombre]) progresoData[usuario][curso.nombre] = [];

    const completadas = progresoData[usuario][curso.nombre];

    // Crear lista de tareas
    const ul = document.createElement("ul");
    curso.tareas.forEach((tarea) => {
      const li = document.createElement("li");
      const checked = completadas.includes(tarea.titulo) ? "checked" : "";
      li.innerHTML = `
        <label>
          <input type="checkbox" ${checked} data-curso="${curso.nombre}" data-tarea="${tarea.titulo}">
          ${tarea.titulo} — <small>${tarea.descripcion}</small> (vence: ${tarea.fecha})
        </label>
      `;
      ul.appendChild(li);
    });

    contenedor.appendChild(ul);

    // Crear barra de progreso
    const barra = document.createElement("div");
    barra.className = "barra-progreso";
    const porcentaje = Math.round(
      (completadas.length / curso.tareas.length) * 100
    );
    barra.innerHTML = `
      <div class="barra" style="width:${porcentaje}%;"></div>
      <span>${porcentaje}% completado</span>
    `;
    contenedor.appendChild(barra);

    // Escuchar cambios en los checkboxes
    ul.querySelectorAll("input[type='checkbox']").forEach((check) => {
      check.addEventListener("change", (e) => {
        const tareaTitulo = e.target.dataset.tarea;
        const cursoNombre = e.target.dataset.curso;
        const completadas = progresoData[usuario][cursoNombre] || [];

        if (e.target.checked) {
          if (!completadas.includes(tareaTitulo)) completadas.push(tareaTitulo);
        } else {
          const i = completadas.indexOf(tareaTitulo);
          if (i !== -1) completadas.splice(i, 1);
        }

        progresoData[usuario][cursoNombre] = completadas;
        localStorage.setItem("progresoTareas", JSON.stringify(progresoData));

        // Actualizar barra
        const nuevoPorcentaje = Math.round(
          (completadas.length / curso.tareas.length) * 100
        );
        barra.querySelector(".barra").style.width = `${nuevoPorcentaje}%`;
        barra.querySelector("span").textContent = `${nuevoPorcentaje}% completado`;
      });
    });
  }

  // ===============================
  // 🚪 Cerrar sesión
  // ===============================
  const logout = document.getElementById("logoutBtn");
  if (logout) {
    logout.addEventListener("click", () => {
      localStorage.removeItem("currentUser");
      alert("Sesión cerrada.");
      window.location.href = "index.html";
    });
  }
});
