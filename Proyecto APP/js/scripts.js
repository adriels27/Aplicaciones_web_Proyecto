
const loadUsers = () =>
  JSON.parse(localStorage.getItem("users") || "[]");

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
  updateDatosJSON(); // actualizamos el JSON global
}

// Garantiza que siempre exista un administrador por defecto
function ensureAdmin() {
  const users = loadUsers();
  const existeAdmin = users.some((u) => u.role === "admin");
  if (!existeAdmin) {
    users.push({
      name: "Administrador",
      email: "admin@uleam.edu.ec",
      password: "admin123",
      role: "admin",
    });
    saveUsers(users);
  }
}


// 📦 SNAPSHOT GLOBAL SOLO JSON

function getAppData() {
  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const cursos = JSON.parse(localStorage.getItem("cursos") || "[]");
  const solicitudes = JSON.parse(localStorage.getItem("solicitudes") || "[]");
  const progresoTareas = JSON.parse(
    localStorage.getItem("progresoTareas") || "{}"
  );

  return { users, cursos, solicitudes, progresoTareas };
}

function updateDatosJSON() {
  const data = getAppData();
  const jsonStr = JSON.stringify(data, null, 2);
  localStorage.setItem("datosJSON", jsonStr);
}


//  REGISTRO

document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");
  if (!registerForm) return; // esta parte solo corre en registro.html

  ensureAdmin();

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document
      .getElementById("correo")
      .value.trim()
      .toLowerCase();
    const password = document.getElementById("password").value;

    if (!nombre || !correo || !password) {
      alert("Por favor completa todos los campos.");
      return;
    }

    if (!correo.endsWith("@uleam.edu.ec")) {
      alert("El correo debe ser institucional (@uleam.edu.ec).");
      return;
    }

    const users = loadUsers();
    const existe = users.some((u) => u.email === correo);
    if (existe) {
      alert("Este correo ya está registrado.");
      return;
    }

    users.push({
      name: nombre,
      email: correo,
      password: password,
      role: "student",
    });

    saveUsers(users); // también actualiza datosJSON
    alert("Registro exitoso 🎉 Ahora puedes iniciar sesión.");
    window.location.href = "login.html";
  });
});

// LOGIN

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return; // esta parte solo corre en login.html

  ensureAdmin();

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const correo = document
      .getElementById("correo")
      .value.trim()
      .toLowerCase();
    const password = document.getElementById("password").value;

    if (!correo || !password) {
      alert("Por favor completa todos los campos.");
      return;
    }

    if (!correo.endsWith("@uleam.edu.ec")) {
      alert("El correo debe ser institucional (@uleam.edu.ec).");
      return;
    }

    const users = loadUsers();
    const user = users.find(
      (u) => u.email === correo && u.password === password
    );

    if (!user) {
      alert("Credenciales incorrectas.");
      return;
    }

    // Guardar usuario en sesión
    localStorage.setItem(
      "currentUser",
      JSON.stringify({
        email: user.email,
        name: user.name,
        role: user.role,
      })
    );

    updateDatosJSON(); // refrescamos el JSON general

    if (user.role === "admin") {
      alert(`Bienvenido, ${user.name} (Administrador).`);
      window.location.href = "admin.html";
    } else {
      alert(`Bienvenido, ${user.name}.`);
      window.location.href = "cursos.html";
    }
  });
});


//  CIERRE DE SESIÓN 

document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");
  if (!logoutBtn) return;

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    alert("Sesión cerrada correctamente.");
    window.location.href = "index.html";
  });
});
