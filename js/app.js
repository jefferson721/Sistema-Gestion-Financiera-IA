/**
 * ARCHIVO PRINCIPAL DE LA APLICACIÓN
 * Orquesta todos los módulos y maneja el flujo principal
 * PROMPT IA #7: Arquitectura y flujo de aplicación
 */

const App = {
  /**
   * Inicializa la aplicación
   */
  init() {
    // Inicializar almacenamiento con datos por defecto
    StorageManager.init();
    this.setupEventListeners();
    this.checkUserSession();
  },

  /**
   * Configura los event listeners globales
   */
  setupEventListeners() {
    // LOGIN
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e));
    }

    // REGISTRO
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
      registerForm.addEventListener("submit", (e) => this.handleRegister(e));
    }

    // LOGOUT - Usuario
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => this.handleLogout());
    }

    // LOGOUT - Admin
    const adminLogoutBtn = document.getElementById("adminLogoutBtn");
    if (adminLogoutBtn) {
      adminLogoutBtn.addEventListener("click", () => this.handleLogout());
    }
  },

  /**
   * Maneja el login del usuario
   */
  handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const isAdmin = document.getElementById("adminCheck").checked;

    const result = AuthManager.login(email, password, isAdmin);

    if (result.success) {
      UIManager.showSuccess(result.message);
      // Limpiar formulario
      UIManager.clearForm("loginForm");
      document.getElementById("adminCheck").checked = false;
      // Esperar un poco antes de cambiar vista
      setTimeout(() => this.checkUserSession(), 500);
    } else {
      UIManager.showError(result.message);
    }
  },

  /**
   * Maneja el registro del usuario
   */
  handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById(
      "registerConfirmPassword",
    ).value;
    const role = document.querySelector(
      'input[name="registerRole"]:checked',
    ).value;

    if (password !== confirmPassword) {
      UIManager.showError("Las contraseñas no coinciden");
      return;
    }

    const result = AuthManager.register(name, email, password, role);

    if (result.success) {
      UIManager.showSuccess(result.message);
      // Limpiar formulario
      UIManager.clearForm("registerForm");
      // Restablecer rol a usuario
      document.getElementById("registerRoleUser").checked = true;
      // Cambiar a tab de login
      const loginTab = new bootstrap.Tab(document.getElementById("login-tab"));
      loginTab.show();
      // Cambiar vista
      setTimeout(() => this.checkUserSession(), 500);
    } else {
      UIManager.showError(result.message);
    }
  },

  /**
   * Maneja el logout
   */
  handleLogout() {
    AuthManager.logout();
    this.checkUserSession();
    UIManager.showSuccess("Sesión cerrada correctamente");
  },

  /**
   * Verifica la sesión del usuario y muestra la vista correspondiente
   */
  checkUserSession() {
    const user = AuthManager.getCurrentUser();

    if (!user) {
      // No hay sesión - mostrar login
      this.showLoginView();
    } else if (user.role === "admin") {
      // Usuario admin - mostrar vista admin
      this.showAdminView();
    } else {
      // Usuario normal - mostrar vista usuario
      this.showUserView();
    }
  },

  /**
   * Muestra la vista de login
   */
  showLoginView() {
    document.getElementById("login-view").classList.remove("d-none");
    document.getElementById("user-view").classList.add("d-none");
    document.getElementById("admin-view").classList.add("d-none");
  },

  /**
   * Muestra la vista del usuario
   */
  showUserView() {
    const user = AuthManager.getCurrentUser();

    // Actualizar nombre de usuario
    document.getElementById("userNameDisplay").textContent = user.name;

    // Mostrar/ocultar vistas
    document.getElementById("login-view").classList.add("d-none");
    document.getElementById("user-view").classList.remove("d-none");
    document.getElementById("admin-view").classList.add("d-none");

    // Cargar datos
    this.loadUserInterface(user.id);

    // Inicializar event listeners
    UserModule.initializeEventListeners();

    // Cargar categorías en filtros
    this.loadFilterCategories(user.id);
  },

  /**
   * Muestra la vista del administrador
   */
  showAdminView() {
    const user = AuthManager.getCurrentUser();

    // Actualizar nombre de admin
    document.getElementById("adminNameDisplay").textContent = user.name;

    // Mostrar/ocultar vistas
    document.getElementById("login-view").classList.add("d-none");
    document.getElementById("user-view").classList.add("d-none");
    document.getElementById("admin-view").classList.remove("d-none");

    // Cargar datos
    AdminModule.updateAdminDashboard();

    // Inicializar event listeners
    AdminModule.initializeEventListeners();
  },

  /**
   * Carga la interfaz del usuario
   */
  loadUserInterface(userId) {
    // Dashboard
    UIManager.updateUserDashboard(userId);

    // Tabla de movimientos
    UIManager.updateMovementsTable(userId);

    // Categorías
    UIManager.updateCategoriesList();

    // Presupuesto
    UIManager.updateBudgetStatus(userId);

    // Cargar categorías de movimiento
    UIManager.loadCategoriesSelect("movementCategory");

    // Cargar categorías de edición
    UIManager.loadCategoriesSelect("editMovementCategory");

    // Estableser fecha de hoy
    const today = new Date().toISOString().split("T")[0];
    const movementDate = document.getElementById("movementDate");
    if (movementDate) {
      movementDate.value = today;
    }

    // Establecer mes actual
    const budgetMonth = document.getElementById("budgetMonth");
    if (budgetMonth) {
      budgetMonth.value = new Date().toISOString().slice(0, 7);
    }
  },

  /**
   * Carga las categorías en los filtros
   */
  loadFilterCategories(userId) {
    const filterCategory = document.getElementById("filterCategory");
    if (!filterCategory) return;

    const categories = StorageManager.getAllCategories();
    filterCategory.innerHTML = '<option value="">Todas</option>';

    categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.textContent = cat.name;
      filterCategory.appendChild(option);
    });
  },
};

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
