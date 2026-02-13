/**
 * MÓDULO DE ALMACENAMIENTO
 * Gestiona todas las operaciones de localStorage
 * PROMPT IA #1: Modelado de datos y estructura de almacenamiento
 */

const StorageManager = {
  // Keys para localStorage
  KEYS: {
    USERS: "finance_users",
    CURRENT_USER: "finance_current_user",
    MOVEMENTS: "finance_movements",
    CATEGORIES: "finance_categories",
    BUDGETS: "finance_budgets",
  },

  /**
   * Inicializa los datos por defecto si no existen
   */
  init() {
    if (!this.getItem(this.KEYS.USERS)) {
      // Usuarios de demo
      const defaultUsers = [
        {
          id: 1,
          name: "Usuario Demo",
          email: "user@test.com",
          password: "1234",
          role: "user",
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          name: "Admin Demo",
          email: "admin@test.com",
          password: "admin123",
          role: "admin",
          createdAt: new Date().toISOString(),
        },
      ];
      this.setItem(this.KEYS.USERS, defaultUsers);
    }

    if (!this.getItem(this.KEYS.MOVEMENTS)) {
      this.setItem(this.KEYS.MOVEMENTS, []);
    }

    if (!this.getItem(this.KEYS.CATEGORIES)) {
      // Categorías predeterminadas
      const defaultCategories = [
        { id: 1, name: "Salario", type: "income", color: "#28a745" },
        { id: 2, name: "Freelance", type: "income", color: "#20c997" },
        { id: 3, name: "Inversiones", type: "income", color: "#0dcaf0" },
        { id: 4, name: "Comida", type: "expense", color: "#dc3545" },
        { id: 5, name: "Transporte", type: "expense", color: "#fd7e14" },
        { id: 6, name: "Utilidades", type: "expense", color: "#6f42c1" },
        { id: 7, name: "Diversión", type: "expense", color: "#e83e8c" },
        { id: 8, name: "Salud", type: "expense", color: "#17a2b8" },
      ];
      this.setItem(this.KEYS.CATEGORIES, defaultCategories);
    }

    if (!this.getItem(this.KEYS.BUDGETS)) {
      this.setItem(this.KEYS.BUDGETS, []);
    }
  },

  /**
   * Obtiene un item del localStorage
   * @param {string} key - Clave del item
   * @returns {any} - Valor del item parseado
   */
  getItem(key) {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  },

  /**
   * Guarda un item en localStorage
   * @param {string} key - Clave del item
   * @param {any} value - Valor a guardar
   */
  setItem(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  /**
   * USUARIOS - Obtiene todos los usuarios
   */
  getAllUsers() {
    return this.getItem(this.KEYS.USERS) || [];
  },

  /**
   * USUARIOS - Obtiene un usuario por ID
   */
  getUserById(userId) {
    const users = this.getAllUsers();
    return users.find((u) => u.id === userId);
  },

  /**
   * USUARIOS - Obtiene un usuario por email
   */
  getUserByEmail(email) {
    const users = this.getAllUsers();
    return users.find((u) => u.email === email);
  },

  /**
   * USUARIOS - Crea un nuevo usuario
   */
  createUser(user) {
    const users = this.getAllUsers();
    const newUser = {
      id: Date.now(),
      ...user,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    this.setItem(this.KEYS.USERS, users);
    return newUser;
  },

  /**
   * USUARIOS - Actualiza un usuario
   */
  updateUser(userId, updates) {
    const users = this.getAllUsers();
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updates };
      this.setItem(this.KEYS.USERS, users);
      return users[userIndex];
    }
    return null;
  },

  /**
   * SESIÓN - Establece el usuario actual
   */
  setCurrentUser(user) {
    this.setItem(this.KEYS.CURRENT_USER, user);
  },

  /**
   * SESIÓN - Obtiene el usuario actual
   */
  getCurrentUser() {
    return this.getItem(this.KEYS.CURRENT_USER);
  },

  /**
   * SESIÓN - Limpia la sesión actual
   */
  clearCurrentUser() {
    localStorage.removeItem(this.KEYS.CURRENT_USER);
  },

  /**
   * MOVIMIENTOS - Obtiene todos los movimientos
   */
  getAllMovements() {
    return this.getItem(this.KEYS.MOVEMENTS) || [];
  },

  /**
   * MOVIMIENTOS - Obtiene movimientos de un usuario
   */
  getUserMovements(userId) {
    const movements = this.getAllMovements();
    return movements.filter((m) => m.userId === userId);
  },

  /**
   * MOVIMIENTOS - Crea un nuevo movimiento
   */
  createMovement(movement) {
    const movements = this.getAllMovements();
    const newMovement = {
      id: Date.now(),
      ...movement,
      createdAt: new Date().toISOString(),
    };
    movements.push(newMovement);
    this.setItem(this.KEYS.MOVEMENTS, movements);
    return newMovement;
  },

  /**
   * MOVIMIENTOS - Actualiza un movimiento
   */
  updateMovement(movementId, updates) {
    const movements = this.getAllMovements();
    const movementIndex = movements.findIndex((m) => m.id === movementId);
    if (movementIndex !== -1) {
      movements[movementIndex] = { ...movements[movementIndex], ...updates };
      this.setItem(this.KEYS.MOVEMENTS, movements);
      return movements[movementIndex];
    }
    return null;
  },

  /**
   * MOVIMIENTOS - Elimina un movimiento
   */
  deleteMovement(movementId) {
    const movements = this.getAllMovements();
    const filtered = movements.filter((m) => m.id !== movementId);
    this.setItem(this.KEYS.MOVEMENTS, filtered);
    return true;
  },

  /**
   * CATEGORÍAS - Obtiene todas las categorías
   */
  getAllCategories() {
    return this.getItem(this.KEYS.CATEGORIES) || [];
  },

  /**
   * CATEGORÍAS - Obtiene categorías por tipo
   */
  getCategoriesByType(type) {
    const categories = this.getAllCategories();
    return categories.filter((c) => c.type === type);
  },

  /**
   * CATEGORÍAS - Crea una nueva categoría
   */
  createCategory(category) {
    const categories = this.getAllCategories();
    const newCategory = {
      id: Date.now(),
      ...category,
    };
    categories.push(newCategory);
    this.setItem(this.KEYS.CATEGORIES, categories);
    return newCategory;
  },

  /**
   * CATEGORÍAS - Obtiene una categoría por ID
   */
  getCategoryById(categoryId) {
    const categories = this.getAllCategories();
    return categories.find((c) => c.id === categoryId);
  },

  /**
   * CATEGORÍAS - Elimina una categoría
   */
  deleteCategory(categoryId) {
    const categories = this.getAllCategories();
    const filtered = categories.filter((c) => c.id !== categoryId);
    this.setItem(this.KEYS.CATEGORIES, filtered);
    return true;
  },

  /**
   * PRESUPUESTOS - Obtiene todos los presupuestos
   */
  getAllBudgets() {
    return this.getItem(this.KEYS.BUDGETS) || [];
  },

  /**
   * PRESUPUESTOS - Obtiene presupuesto de un usuario en un mes
   */
  getUserBudget(userId, yearMonth) {
    const budgets = this.getAllBudgets();
    return budgets.find(
      (b) => b.userId === userId && b.yearMonth === yearMonth,
    );
  },

  /**
   * PRESUPUESTOS - Crea o actualiza un presupuesto
   */
  setUserBudget(userId, yearMonth, amount) {
    const budgets = this.getAllBudgets();
    const existingIndex = budgets.findIndex(
      (b) => b.userId === userId && b.yearMonth === yearMonth,
    );

    if (existingIndex !== -1) {
      budgets[existingIndex] = { userId, yearMonth, amount };
    } else {
      budgets.push({ userId, yearMonth, amount });
    }

    this.setItem(this.KEYS.BUDGETS, budgets);
    return budgets[existingIndex !== -1 ? existingIndex : budgets.length - 1];
  },

  /**
   * UTILIDADES - Limpia todos los datos (para testing)
   */
  clearAll() {
    localStorage.clear();
    this.init();
  },
};

// Inicializa el almacenamiento al cargar
StorageManager.init();
