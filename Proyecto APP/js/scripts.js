// ====== FUNCIONES AUXILIARES ======
const loadUsers = () => JSON.parse(localStorage.getItem("users") || "[]");
const saveUsers = (users) => localStorage.setItem("users", JSON.stringify(users));

// Garantiza que siempre exista un administrador
const ensureAdmin = () => {
  const users = loadUsers();
  const existeAdmin = users.some(u => u.role === "admin");
  if (!existeAdmin) {
    users.push({
      name: "Administrador",
      email: "admin@uleam.edu.ec",
      password: "admin123",
      role: "admin"
    });
    saveUsers(users);
  }
};

// ====== REGISTRO ======
document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    ensureAdmin();

    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nombre = document.getElementById("nombre").value.trim();
      const correo = document.getElementById("correo").value.trim().toLowerCase();
      const pass = document.getElementById("password").value;

      if (!nombre || !correo || !pass) {
        alert("Por favor completa todos los campos.");
        return;
      }

      if (!correo.endsWith("@uleam.edu.ec")) {
        alert("El correo debe ser institucional (@uleam.edu.ec).");
        return;
      }

      const users = loadUsers();

      // Evitar duplicados
      if (users.some(u => u.email === correo)) {
        alert("Este correo ya está registrado.");
        return;
      }

      // Guardar usuario nuevo
      users.push({
        name: nombre,
        email: correo,
        password: pass,
        role: "student"
      });

      saveUsers(users);
      alert("Registro exitoso 🎉 Ahora puedes iniciar sesión.");
      window.location.href = "login.html";
    });
  }
});

// ====== LOGIN ======
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    ensureAdmin();

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const correo = document.getElementById("correo").value.trim().toLowerCase();
      const pass = document.getElementById("password").value;

      if (!correo || !pass) {
        alert("Por favor completa todos los campos.");
        return;
      }

      if (!correo.endsWith("@uleam.edu.ec")) {
        alert("El correo debe ser institucional (@uleam.edu.ec).");
        return;
      }

      const users = loadUsers();
      const user = users.find(u => u.email === correo && u.password === pass);

      if (!user) {
        alert("Credenciales incorrectas.");
        return;
      }

      // Guardar usuario en sesión
      localStorage.setItem("currentUser", JSON.stringify({
        email: user.email,
        name: user.name,
        role: user.role
      }));

      if (user.role === "admin") {
        alert(`Bienvenido, ${user.name} (Administrador).`);
        window.location.href = "admin.html";
      } else {
        alert(`Bienvenido, ${user.name}.`);
        window.location.href = "cursos.html";
      }
    });
  }
});

// ====== CIERRE DE SESIÓN (EN TODAS LAS PÁGINAS) ======
document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("currentUser");
      alert("Sesión cerrada correctamente.");
      window.location.href = "index.html";
    });
  }
});
