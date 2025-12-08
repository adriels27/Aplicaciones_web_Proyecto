document.addEventListener("DOMContentLoaded", () => {
  
  const current = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!current) {
    alert("Inicia sesión primero.");
    return (window.location.href = "login.html");
  }

  const usuario = current.email;
  const listaCursos = document.getElementById("listaCursos");
  const estadoSolicitudes = document.getElementById("estadoSolicitudes");

  let cursos = JSON.parse(localStorage.getItem("cursos") || "[]");
  let solicitudes = JSON.parse(localStorage.getItem("solicitudes") || "[]");


  // GLOBAL SOLO JSON

  function getAppData() {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const cursosLS = JSON.parse(localStorage.getItem("cursos") || "[]");
    const solicitudesLS = JSON.parse(localStorage.getItem("solicitudes") || "[]");
    const progresoTareas = JSON.parse(
      localStorage.getItem("progresoTareas") || "{}"
    );

    return { users, cursos: cursosLS, solicitudes: solicitudesLS, progresoTareas };
  }

  function updateDatosJSON() {
    const data = getAppData();
    const jsonStr = JSON.stringify(data, null, 2);
    localStorage.setItem("datosJSON", jsonStr);
  }

  renderCursos();
  renderEstado();


  //  Renderizar cursos disponibles

  function renderCursos() {
    listaCursos.innerHTML = "";

    if (cursos.length === 0) {
      listaCursos.innerHTML = "<p>No hay cursos disponibles por el momento.</p>";
      return;
    }

    cursos.forEach((curso, index) => {
      if (!curso.estudiantes) curso.estudiantes = [];
      if (!curso.tareas) curso.tareas = [];

      const yaInscrito = curso.estudiantes.some((e) => e.email === usuario);
      const yaSolicitado = solicitudes.some(
        (s) => s.usuario === usuario && s.curso === curso.nombre && s.estado === "pendiente"
      );

      const card = document.createElement("div");
      card.className = "curso-card";
      card.innerHTML = `
        <h2>${curso.nombre}</h2>
        <p>${curso.descripcion}</p>
        <p><strong>Instructor:</strong> ${curso.instructor}</p>
        <p><strong>Cupo:</strong> ${curso.estudiantes.length}/${curso.limite}</p>
        <button class="btn-solicitar" data-index="${index}">
          ${
            yaInscrito
              ? "Ya estás inscrito"
              : yaSolicitado
              ? "Solicitud enviada"
              : "Solicitar inscripción"
          }
        </button>
        <div id="tareas-${index}" class="tareas-curso"></div>
      `;

      listaCursos.appendChild(card);

      const btn = card.querySelector(".btn-solicitar");
      if (yaInscrito || yaSolicitado) {
        btn.disabled = true;
      }

      // Mostrar tareas si el usuario está inscrito
      if (yaInscrito) {
        mostrarTareas(curso, index);
      }
    });

    // Evento para solicitar inscripción
    document.querySelectorAll(".btn-solicitar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        const curso = cursos[index];

        const yaInscrito = curso.estudiantes.some((e) => e.email === usuario);
        const yaSolicitado = solicitudes.some(
          (s) => s.usuario === usuario && s.curso === curso.nombre && s.estado === "pendiente"
        );

        if (yaInscrito) {
          alert("Ya estás inscrito en este curso.");
          return;
        }
        if (yaSolicitado) {
          alert("Ya enviaste una solicitud para este curso.");
          return;
        }

        solicitudes.push({ usuario, curso: curso.nombre, estado: "pendiente" });
        localStorage.setItem("solicitudes", JSON.stringify(solicitudes));
        updateDatosJSON();
        alert(`Solicitud enviada para: ${curso.nombre}`);
        renderCursos();
        renderEstado();
      })
    );
  }


  //  Renderizar estado de solicitudes

  function renderEstado() {
    estadoSolicitudes.innerHTML = "";
    const mias = solicitudes.filter((s) => s.usuario === usuario);

    if (mias.length === 0) {
      estadoSolicitudes.innerHTML = "<li>No has enviado solicitudes todavía.</li>";
      return;
    }

    mias.forEach((s) => {
      const li = document.createElement("li");
      li.textContent = `${s.curso} — ${s.estado}`;
      estadoSolicitudes.appendChild(li);
    });
  }


  //  Mostrar tareas y progreso por curso

  function mostrarTareas(curso, index) {
    const contenedor = document.getElementById(`tareas-${index}`);
    contenedor.innerHTML = "<h4>Tareas del curso</h4>";

    if (!curso.tareas || curso.tareas.length === 0) {
      contenedor.innerHTML += "<p>No hay tareas asignadas.</p>";
      return;
    }

    // Progreso del usuario
    let progresoData = JSON.parse(
      localStorage.getItem("progresoTareas") || "{}"
    );
    if (!progresoData[usuario]) progresoData[usuario] = {};
    if (!progresoData[usuario][curso.nombre])
      progresoData[usuario][curso.nombre] = [];

    const completadas = progresoData[usuario][curso.nombre];

    const ul = document.createElement("ul");
    curso.tareas.forEach((tarea) => {
      const li = document.createElement("li");
      const checked = completadas.includes(tarea.titulo) ? "checked" : "";
      li.innerHTML = `
        <label>
          <input type="checkbox" ${checked}
            data-curso="${curso.nombre}"
            data-tarea="${tarea.titulo}">
          ${tarea.titulo} — <small>${tarea.descripcion}</small> (vence: ${tarea.fecha})
        </label>
      `;
      ul.appendChild(li);
    });

    contenedor.appendChild(ul);

    // Barra de progreso
    const barra = document.createElement("div");
    barra.className = "progreso-container";
    const porcentaje = Math.round(
      (completadas.length / curso.tareas.length) * 100
    );
    barra.innerHTML = `
      <div class="progreso-texto">Progreso: ${porcentaje}%</div>
      <div class="progreso-barra">
        <div class="barra" style="width: ${porcentaje}%"></div>
      </div>
    `;
    contenedor.appendChild(barra);

    // Manejar cambios en las tareas (checkbox)
    ul.querySelectorAll("input[type='checkbox']").forEach((chk) =>
      chk.addEventListener("change", (e) => {
        const tituloTarea = e.target.dataset.tarea;
        let progresoData = JSON.parse(
          localStorage.getItem("progresoTareas") || "{}"
        );
        if (!progresoData[usuario]) progresoData[usuario] = {};
        if (!progresoData[usuario][curso.nombre])
          progresoData[usuario][curso.nombre] = [];

        const lista = progresoData[usuario][curso.nombre];

        if (e.target.checked) {
          if (!lista.includes(tituloTarea)) lista.push(tituloTarea);
        } else {
          const idx = lista.indexOf(tituloTarea);
          if (idx !== -1) lista.splice(idx, 1);
        }

        progresoData[usuario][curso.nombre] = lista;
        localStorage.setItem("progresoTareas", JSON.stringify(progresoData));
        updateDatosJSON();

        // Actualizar barra
        const nuevoPorcentaje = Math.round(
          (lista.length / curso.tareas.length) * 100
        );
        barra.querySelector(".barra").style.width = `${nuevoPorcentaje}%`;
        barra.querySelector(
          ".progreso-texto"
        ).textContent = `Progreso: ${nuevoPorcentaje}%`;
      })
    );
  }

 
  //  Cerrar sesión

  const logout = document.getElementById("logoutBtn");
  if (logout) {
    logout.addEventListener("click", () => {
      localStorage.removeItem("currentUser");
      alert("Sesión cerrada.");
      window.location.href = "index.html";
    });
  }
});
