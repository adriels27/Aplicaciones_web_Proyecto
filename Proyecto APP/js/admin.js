document.addEventListener("DOMContentLoaded", () => {
 
  const current = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!current || current.role !== "admin") {
    alert("Acceso restringido a administradores.");
    return (window.location.href = "login.html");
  }

  //  Elementos del DOM
  const formCurso = document.getElementById("formCurso");
  const listaCursos = document.getElementById("listaCursos");
  const formTarea = document.getElementById("formTarea");
  const selectCurso = document.getElementById("cursoTarea");
  const listaTareas = document.getElementById("listaTareas");

  //  Datos en localStorage
  let cursos = JSON.parse(localStorage.getItem("cursos") || "[]");
  let solicitudes = JSON.parse(localStorage.getItem("solicitudes") || "[]");
  let editando = null; // índice del curso que se está editando

  
  //  SNAPSHOT GLOBAL SOLO JSON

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

 
  //  Guardar cursos / solicitudes
 
  function guardarCursos() {
    localStorage.setItem("cursos", JSON.stringify(cursos));
    updateDatosJSON();
  }

  function guardarSolicitudes() {
    localStorage.setItem("solicitudes", JSON.stringify(solicitudes));
    updateDatosJSON();
  }


  //  Render inicial
 
  renderCursos();
  renderCursosEnSelect();
  renderTareas();
  renderSolicitudes();
  updateDatosJSON();

  //  CREAR / EDITAR CURSOS
  
  formCurso.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombreCurso").value.trim();
    const descripcion = document.getElementById("descripcionCurso").value.trim();
    const instructor = document.getElementById("instructorCurso").value.trim();
    const limite = parseInt(
      document.getElementById("limiteCurso").value.trim(),
      10
    );

    if (!nombre || !descripcion || !instructor || !limite) {
      alert("Completa todos los campos del curso.");
      return;
    }

    if (editando !== null) {
      cursos[editando] = {
        ...cursos[editando],
        nombre,
        descripcion,
        instructor,
        limite,
      };
      editando = null;
      alert("Curso actualizado ✅");
    } else {
      cursos.push({
        nombre,
        descripcion,
        instructor,
        limite,
        estudiantes: [],
        tareas: [],
      });
      alert("Curso creado 🎓");
    }

    guardarCursos();
    formCurso.reset();
    renderCursos();
    renderCursosEnSelect();
    renderTareas();
  });


  //  RENDERIZAR CURSOS

  function renderCursos() {
    listaCursos.innerHTML = "";

    if (cursos.length === 0) {
      listaCursos.innerHTML = "<li>No hay cursos creados todavía.</li>";
      return;
    }

    cursos.forEach((curso, index) => {
      if (!curso.estudiantes) curso.estudiantes = [];
      if (!curso.tareas) curso.tareas = [];

      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${curso.nombre}</strong><br>
        ${curso.descripcion}<br>
        <em>Instructor:</em> ${curso.instructor}<br>
        <em>Cupo:</em> ${curso.estudiantes.length}/${curso.limite}<br>
        <button class="verEstudiantes" data-index="${index}">👥 Ver Estudiantes</button>
        <button class="editar" data-index="${index}">✏️ Editar</button>
        <button class="eliminar" data-index="${index}">🗑️ Eliminar</button>
      `;
      listaCursos.appendChild(li);
    });

    // Eventos de botones
    document.querySelectorAll(".verEstudiantes").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const curso = cursos[e.target.dataset.index];
        mostrarEstudiantes(curso);
      })
    );

    document.querySelectorAll(".editar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        const curso = cursos[index];
        document.getElementById("nombreCurso").value = curso.nombre;
        document.getElementById("descripcionCurso").value = curso.descripcion;
        document.getElementById("instructorCurso").value = curso.instructor;
        document.getElementById("limiteCurso").value = curso.limite;
        editando = index;
        alert("Editando curso. Guarda para aplicar cambios.");
      })
    );

    document.querySelectorAll(".eliminar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        const confirmar = confirm(
          "¿Seguro que deseas eliminar este curso y sus tareas?"
        );
        if (!confirmar) return;

        cursos.splice(index, 1);
        guardarCursos();
        renderCursos();
        renderCursosEnSelect();
        renderTareas();
      })
    );
  }

  function mostrarEstudiantes(curso) {
    const lista = curso.estudiantes || [];
    if (lista.length === 0) {
      alert(`No hay estudiantes en ${curso.nombre}.`);
      return;
    }

    let texto = `👥 Estudiantes en ${curso.nombre}:\n\n`;
    lista.forEach((est, i) => {
      texto += `${i + 1}. ${est.email}\n`;
    });

    alert(texto);
  }


  //  SELECT DE CURSOS PARA TAREAS

  function renderCursosEnSelect() {
    if (!selectCurso) return;

    selectCurso.innerHTML = "";
    if (cursos.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "No hay cursos";
      selectCurso.appendChild(opt);
      return;
    }

    cursos.forEach((curso, index) => {
      const opt = document.createElement("option");
      opt.value = index;
      opt.textContent = curso.nombre;
      selectCurso.appendChild(opt);
    });
  }

  
  formTarea.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!selectCurso || selectCurso.value === "") {
      alert("Primero crea y selecciona un curso.");
      return;
    }

    const indexCurso = parseInt(selectCurso.value, 10);
    const curso = cursos[indexCurso];
    if (!curso) {
      alert("Curso no válido.");
      return;
    }

    const titulo = document.getElementById("tituloTarea").value.trim();
    const descripcion = document
      .getElementById("descripcionTarea")
      .value.trim();
    const fecha = document.getElementById("fechaTarea").value;

    if (!titulo || !descripcion || !fecha) {
      alert("Completa todos los campos de la tarea.");
      return;
    }

    if (!curso.tareas) curso.tareas = [];
    curso.tareas.push({ titulo, descripcion, fecha });

    guardarCursos();
    formTarea.reset();
    renderTareas();
    alert("Tarea creada ✅");
  });

  function renderTareas() {
    listaTareas.innerHTML = "";

    cursos.forEach((curso, iCurso) => {
      if (!curso.tareas || curso.tareas.length === 0) return;

      const cont = document.createElement("div");
      cont.className = "curso-tareas";
      cont.innerHTML = `<h3>${curso.nombre}</h3>`;

      const ul = document.createElement("ul");
      curso.tareas.forEach((t, iTarea) => {
        const li = document.createElement("li");
        li.innerHTML = `
          <strong>${t.titulo}</strong> — ${t.descripcion} (vence: ${t.fecha})
          <button class="eliminarTarea" data-curso="${iCurso}" data-tarea="${iTarea}">Eliminar</button>
        `;
        ul.appendChild(li);
      });

      cont.appendChild(ul);
      listaTareas.appendChild(cont);
    });

    document.querySelectorAll(".eliminarTarea").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const iCurso = parseInt(e.target.dataset.curso, 10);
        const iTarea = parseInt(e.target.dataset.tarea, 10);
        const curso = cursos[iCurso];
        if (!curso || !curso.tareas) return;

        const confirmar = confirm("¿Eliminar esta tarea?");
        if (!confirmar) return;

        curso.tareas.splice(iTarea, 1);
        guardarCursos();
        renderTareas();
      })
    );
  }

 
  //  SOLICITUDES DE INGRESO


  function renderSolicitudes() {
    const main = document.querySelector("main");
    if (!main) return;

    let section = document.getElementById("solicitudesSection");
    if (section) section.remove();

    section = document.createElement("section");
    section.id = "solicitudesSection";
    section.className = "admin-section";
    section.innerHTML = "<h2>Solicitudes de ingreso</h2>";
    main.appendChild(section);

    if (!solicitudes || solicitudes.length === 0) {
      section.innerHTML += "<p>No hay solicitudes registradas.</p>";
      return;
    }

    const ul = document.createElement("ul");
    solicitudes.forEach((solicitud, index) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>Usuario:</strong> ${solicitud.usuario}<br>
        <strong>Curso:</strong> ${solicitud.curso}<br>
        <strong>Estado:</strong> ${solicitud.estado}<br>
        <button class="aceptar" data-index="${index}">Aceptar</button>
        <button class="rechazar" data-index="${index}">Rechazar</button>
      `;
      ul.appendChild(li);
    });
    section.appendChild(ul);

    // Aceptar solicitud
    section.querySelectorAll(".aceptar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = parseInt(e.target.dataset.index, 10);
        const solicitud = solicitudes[index];
        if (!solicitud || solicitud.estado === "aceptado") return;

        const curso = cursos.find((c) => c.nombre === solicitud.curso);
        if (!curso) {
          alert("Curso no encontrado.");
          return;
        }
        if (!curso.estudiantes) curso.estudiantes = [];

        const yaExiste = curso.estudiantes.some(
          (est) => est.email === solicitud.usuario
        );
        if (!yaExiste) {
          curso.estudiantes.push({ email: solicitud.usuario });
        }

        solicitud.estado = "aceptado";
        guardarCursos();
        guardarSolicitudes();
        alert("Solicitud aceptada ✅");
        renderCursos();
        renderSolicitudes();
      })
    );

    // Rechazar solicitud
    section.querySelectorAll(".rechazar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = parseInt(e.target.dataset.index, 10);
        const solicitud = solicitudes[index];
        if (!solicitud) return;

        solicitud.estado = "rechazado";
        guardarSolicitudes();
        alert("Solicitud rechazada ❌");
        renderSolicitudes();
      })
    );
  }
});
