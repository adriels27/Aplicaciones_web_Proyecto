document.addEventListener("DOMContentLoaded", () => {
  // ✅ Verificar sesión de administrador
  const current = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!current || current.role !== "admin") {
    alert("Acceso restringido a administradores.");
    return (window.location.href = "login.html");
  }

  // 🎯 Elementos del DOM
  const formCurso = document.getElementById("formCurso");
  const listaCursos = document.getElementById("listaCursos");
  const formTarea = document.getElementById("formTarea");
  const selectCurso = document.getElementById("cursoTarea");
  const listaTareas = document.getElementById("listaTareas");

  // 📦 Datos en localStorage
  let cursos = JSON.parse(localStorage.getItem("cursos")) || [];
  let solicitudes = JSON.parse(localStorage.getItem("solicitudes")) || [];
  let editando = null;

  // 🚀 Render inicial
  renderCursos();
  renderSolicitudes();
  renderCursosEnSelect();
  renderTareas();

  // =========================
  // 🏫 CREAR / EDITAR CURSOS
  // =========================
  formCurso.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombreCurso").value.trim();
    const descripcion = document.getElementById("descripcionCurso").value.trim();
    const instructor = document.getElementById("instructorCurso").value.trim();
    const limite = parseInt(document.getElementById("limiteCurso").value.trim(), 10);

    if (!nombre || !descripcion || !instructor || !limite) {
      alert("Completa todos los campos.");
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

    localStorage.setItem("cursos", JSON.stringify(cursos));
    formCurso.reset();
    renderCursos();
    renderCursosEnSelect();
  });

  // =========================
  // 📋 RENDERIZAR CURSOS
  // =========================
  function renderCursos() {
    listaCursos.innerHTML = "";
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

    // 🧍‍♂️ Ver estudiantes
    document.querySelectorAll(".verEstudiantes").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const curso = cursos[e.target.dataset.index];
        mostrarEstudiantes(curso);
      })
    );

    // ✏️ Editar curso
    document.querySelectorAll(".editar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        const curso = cursos[index];
        document.getElementById("nombreCurso").value = curso.nombre;
        document.getElementById("descripcionCurso").value = curso.descripcion;
        document.getElementById("instructorCurso").value = curso.instructor;
        document.getElementById("limiteCurso").value = curso.limite;
        editando = index;
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
    );

    // 🗑️ Eliminar curso
    document.querySelectorAll(".eliminar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        if (confirm("¿Eliminar este curso?")) {
          cursos.splice(index, 1);
          localStorage.setItem("cursos", JSON.stringify(cursos));
          renderCursos();
          renderCursosEnSelect();
        }
      })
    );
  }

  // =========================
  // 📘 MOSTRAR ESTUDIANTES EN UN CURSO
  // =========================
  function mostrarEstudiantes(curso) {
    const lista = curso.estudiantes || [];
    if (lista.length === 0) {
      alert(`No hay estudiantes en ${curso.nombre}.`);
      return;
    }

    let texto = `👥 Estudiantes en ${curso.nombre}:\n\n`;
    lista.forEach((est, i) => {
      texto += `${i + 1}. ${est.name || est.email} (${est.email})\n`;
    });

    const eliminar = prompt(
      texto + "\nIngresa el correo del estudiante a eliminar (o deja vacío para cancelar):"
    );

    if (eliminar) {
      const index = curso.estudiantes.findIndex((e) => e.email === eliminar);
      if (index !== -1) {
        curso.estudiantes.splice(index, 1);
        localStorage.setItem("cursos", JSON.stringify(cursos));
        alert("Estudiante eliminado del curso.");
        renderCursos();
      } else {
        alert("No se encontró ese estudiante en el curso.");
      }
    }
  }

  // =========================
  // 📚 RENDERIZAR CURSOS EN SELECT (para tareas)
  // =========================
  function renderCursosEnSelect() {
    selectCurso.innerHTML = "";
    cursos.forEach((curso, i) => {
      const opt = document.createElement("option");
      opt.value = i;
      opt.textContent = curso.nombre;
      selectCurso.appendChild(opt);
    });
  }

  // =========================
  // 🧾 CREAR / EDITAR / ELIMINAR TAREAS
  // =========================
  formTarea.addEventListener("submit", (e) => {
    e.preventDefault();

    const indexCurso = selectCurso.value;
    const titulo = document.getElementById("tituloTarea").value.trim();
    const descripcion = document.getElementById("descripcionTarea").value.trim();
    const fecha = document.getElementById("fechaTarea").value;

    if (!titulo || !descripcion || !fecha) {
      alert("Completa todos los campos de la tarea.");
      return;
    }

    // Si estamos editando una tarea existente
    if (formTarea.dataset.editando === "true") {
      const cursoIndex = parseInt(formTarea.dataset.cursoIndex);
      const tareaIndex = parseInt(formTarea.dataset.tareaIndex);
      cursos[cursoIndex].tareas[tareaIndex] = { titulo, descripcion, fecha };
      alert("Tarea actualizada ✅");
      delete formTarea.dataset.editando;
      delete formTarea.dataset.cursoIndex;
      delete formTarea.dataset.tareaIndex;
    } else {
      cursos[indexCurso].tareas.push({ titulo, descripcion, fecha });
      alert("Tarea creada ✅");
    }

    localStorage.setItem("cursos", JSON.stringify(cursos));
    formTarea.reset();
    renderTareas();
  });

  // =========================
  // 📋 RENDERIZAR TAREAS
  // =========================
  function renderTareas() {
    listaTareas.innerHTML = "";
    cursos.forEach((curso, iCurso) => {
      if (!curso.tareas || curso.tareas.length === 0) return;

      const div = document.createElement("div");
      div.className = "curso-tareas";
      div.innerHTML = `<h3>${curso.nombre}</h3>`;

      const ul = document.createElement("ul");

      curso.tareas.forEach((t, iTarea) => {
        const li = document.createElement("li");
        li.innerHTML = `
          <strong>${t.titulo}</strong> — vence: ${t.fecha}<br>
          <em>${t.descripcion}</em><br>
          <button class="editarTarea" data-curso="${iCurso}" data-tarea="${iTarea}">✏️ Editar</button>
          <button class="eliminarTarea" data-curso="${iCurso}" data-tarea="${iTarea}">🗑️ Eliminar</button>
        `;
        ul.appendChild(li);
      });

      div.appendChild(ul);
      listaTareas.appendChild(div);
    });

    // ✏️ Editar tarea
    document.querySelectorAll(".editarTarea").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const iCurso = e.target.dataset.curso;
        const iTarea = e.target.dataset.tarea;
        const tarea = cursos[iCurso].tareas[iTarea];

        document.getElementById("cursoTarea").value = iCurso;
        document.getElementById("tituloTarea").value = tarea.titulo;
        document.getElementById("descripcionTarea").value = tarea.descripcion;
        document.getElementById("fechaTarea").value = tarea.fecha;

        // Marcamos que estamos editando
        formTarea.dataset.editando = "true";
        formTarea.dataset.cursoIndex = iCurso;
        formTarea.dataset.tareaIndex = iTarea;

        alert("Editando tarea: " + tarea.titulo);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
    );

    // 🗑️ Eliminar tarea
    document.querySelectorAll(".eliminarTarea").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const iCurso = e.target.dataset.curso;
        const iTarea = e.target.dataset.tarea;
        const tarea = cursos[iCurso].tareas[iTarea];

        if (confirm(`¿Eliminar la tarea "${tarea.titulo}"?`)) {
          cursos[iCurso].tareas.splice(iTarea, 1);
          localStorage.setItem("cursos", JSON.stringify(cursos));
          alert("Tarea eliminada 🗑️");
          renderTareas();
        }
      })
    );
  }

  // =========================
  // 📨 RENDERIZAR SOLICITUDES CON PERFIL
  // =========================
  function renderSolicitudes() {
    const main = document.querySelector("main");
    const seccion = document.createElement("section");
    seccion.classList.add("admin-section");
    seccion.innerHTML = "<h2>Solicitudes de ingreso</h2>";
    const lista = document.createElement("ul");
    seccion.appendChild(lista);
    main.appendChild(seccion);

    const pendientes = solicitudes.filter((s) => s.estado === "pendiente");
    const users = JSON.parse(localStorage.getItem("users") || "[]");

    if (pendientes.length === 0) {
      lista.innerHTML = "<p>No hay solicitudes pendientes.</p>";
      return;
    }

    pendientes.forEach((s, i) => {
      const user = users.find((u) => u.email === s.usuario);
      const perfilHTML = user
        ? `
          <div class="perfil-solicitud">
            <p><strong>Nombre:</strong> ${user.name}</p>
            <p><strong>Carrera:</strong> ${user.carrera || "-"}</p>
            <p><strong>Semestre:</strong> ${user.semestre || "-"}</p>
            <p><strong>Teléfono:</strong> ${user.telefono || "-"}</p>
          </div>`
        : "";

      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${s.usuario}</strong> solicita unirse a <em>${s.curso}</em>
        ${perfilHTML}
        <button class="aceptar" data-index="${i}">Aceptar</button>
        <button class="rechazar" data-index="${i}">Rechazar</button>
      `;
      lista.appendChild(li);
    });

    // ✅ Aceptar solicitud
    document.querySelectorAll(".aceptar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        const solicitud = solicitudes[index];
        const curso = cursos.find((c) => c.nombre === solicitud.curso);
        if (!curso.estudiantes) curso.estudiantes = [];

        solicitud.estado = "aceptado";
        curso.estudiantes.push({ email: solicitud.usuario });
        localStorage.setItem("solicitudes", JSON.stringify(solicitudes));
        localStorage.setItem("cursos", JSON.stringify(cursos));
        alert("Solicitud aceptada ✅");
        location.reload();
      })
    );

    // ❌ Rechazar solicitud
    document.querySelectorAll(".rechazar").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const index = e.target.dataset.index;
        solicitudes[index].estado = "rechazado";
        localStorage.setItem("solicitudes", JSON.stringify(solicitudes));
        alert("Solicitud rechazada ❌");
        location.reload();
      })
    );
  }
});
