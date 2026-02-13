/**
 * MÓDULO DE AUTENTICACIÓN
 * Maneja login, registro y validación de sesiones
 * PROMPT IA #3: Lógica de autenticación y validación de datos
 */

const AuthManager = {
  /**
   * Realiza el login del usuario
   * @param {string} email - Email del usuario
   * @param {string} password - Contraseña
   * @param {boolean} isAdmin - Si es acceso de admin
   * @returns {object} - {success, user, message}
   */
  login(email, password, isAdmin = false) {
    const user = StorageManager.getUserByEmail(email);

    if (!user) {
      return {
        success: false,
        message: "Usuario no encontrado.",
      };
    }

    if (user.password !== password) {
      return {
        success: false,
        message: "Contraseña incorrecta.",
      };
    }

    if (isAdmin && user.role !== "admin") {
      return {
        success: false,
        message: "No tiene permisos de administrador.",
      };
    }

    if (!isAdmin && user.role === "admin") {
      return {
        success: false,
        message: "Use el formulario de administrador.",
      };
    }

    StorageManager.setCurrentUser(user);
    return {
      success: true,
      user: user,
      message: "¡Bienvenido!",
    };
  },

  /**
   * Registra un nuevo usuario
   * @param {string} name - Nombre del usuario
   * @param {string} email - Email del usuario
   * @param {string} password - Contraseña
   * @param {string} role - Rol del usuario ('user' o 'admin')
   * @returns {object} - {success, user, message}
   */
  register(name, email, password, role = "user") {
    // Validaciones
    if (!name || name.trim() === "") {
      return {
        success: false,
        message: "El nombre es requerido.",
      };
    }

    if (!email || !this.isValidEmail(email)) {
      return {
        success: false,
        message: "Email inválido.",
      };
    }

    if (!password || password.length < 4) {
      return {
        success: false,
        message: "La contraseña debe tener al menos 4 caracteres.",
      };
    }

    if (StorageManager.getUserByEmail(email)) {
      return {
        success: false,
        message: "Este email ya está registrado.",
      };
    }

    // Crea usuario
    const user = StorageManager.createUser({
      name: name.trim(),
      email: email.toLowerCase(),
      password: password,
      role: role,
    });

    StorageManager.setCurrentUser(user);

    return {
      success: true,
      user: user,
      message: "¡Registro exitoso!",
    };
  },

  /**
   * Cierra la sesión del usuario actual
   */
  logout() {
    StorageManager.clearCurrentUser();
  },

  /**
   * Obtiene el usuario actualmente logueado
   * @returns {object|null} - Usuario o null si no hay sesión
   */
  getCurrentUser() {
    return StorageManager.getCurrentUser();
  },

  /**
   * Verifica si hay un usuario logueado
   * @returns {boolean}
   */
  isUserLoggedIn() {
    return this.getCurrentUser() !== null;
  },

  /**
   * Obtiene el rol del usuario actual
   * @returns {string} - 'user', 'admin' o null
   */
  getCurrentUserRole() {
    const user = this.getCurrentUser();
    return user ? user.role : null;
  },

  /**
   * Verifica si el usuario actual es administrador
   * @returns {boolean}
   */
  isAdmin() {
    return this.getCurrentUserRole() === "admin";
  },

  /**
   * Valida formato de email
   * @param {string} email - Email a validar
   * @returns {boolean}
   */
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },
};
