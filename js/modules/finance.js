/**
 * MÓDULO DE FINANZAS
 * Realiza todos los cálculos financieros
 * PROMPT IA #2: Funciones de cálculo y agregaciones de datos
 */

const FinanceCalculator = {
  /**
   * Calcula el balance total de un usuario
   * @param {number} userId - ID del usuario
   * @returns {number} - Balance total
   */
  calculateUserBalance(userId) {
    const movements = StorageManager.getUserMovements(userId);
    let balance = 0;

    movements.forEach((movement) => {
      if (movement.type === "income") {
        balance += parseFloat(movement.amount) || 0;
      } else if (movement.type === "expense") {
        balance -= parseFloat(movement.amount) || 0;
      }
    });

    return parseFloat(balance.toFixed(2));
  },

  /**
   * Calcula los ingresos totales de un usuario
   * @param {number} userId - ID del usuario
   * @param {string} yearMonth - Año-mes en formato 'YYYY-MM' (opcional)
   * @returns {number} - Total de ingresos
   */
  calculateTotalIncome(userId, yearMonth = null) {
    const movements = StorageManager.getUserMovements(userId);
    return movements
      .filter((m) => {
        const isIncome = m.type === "income";
        if (!yearMonth) return isIncome;
        return isIncome && m.date.startsWith(yearMonth);
      })
      .reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0);
  },

  /**
   * Calcula los gastos totales de un usuario
   * @param {number} userId - ID del usuario
   * @param {string} yearMonth - Año-mes en formato 'YYYY-MM' (opcional)
   * @returns {number} - Total de gastos
   */
  calculateTotalExpense(userId, yearMonth = null) {
    const movements = StorageManager.getUserMovements(userId);
    return movements
      .filter((m) => {
        const isExpense = m.type === "expense";
        if (!yearMonth) return isExpense;
        return isExpense && m.date.startsWith(yearMonth);
      })
      .reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0);
  },

  /**
   * Calcula disponible en presupuesto
   * @param {number} userId - ID del usuario
   * @param {string} yearMonth - Año-mes en formato 'YYYY-MM'
   * @returns {object} - { budget, spent, available, percentage }
   */
  calculateBudgetStatus(userId, yearMonth) {
    const budget = StorageManager.getUserBudget(userId, yearMonth);
    const spent = this.calculateTotalExpense(userId, yearMonth);

    if (!budget) {
      return {
        budget: 0,
        spent: spent,
        available: 0,
        percentage: 0,
        isOverBudget: false,
        message: "No hay presupuesto establecido",
      };
    }

    const budgetAmount = parseFloat(budget.amount) || 0;
    const available = budgetAmount - spent;
    const percentage = (spent / budgetAmount) * 100;
    const isOverBudget = spent > budgetAmount;

    return {
      budget: budgetAmount,
      spent: parseFloat(spent.toFixed(2)),
      available: parseFloat(available.toFixed(2)),
      percentage: parseFloat(percentage.toFixed(2)),
      isOverBudget: isOverBudget,
      message: isOverBudget
        ? "⚠️ SOBREPRESUPUESTO"
        : "✓ Dentro del presupuesto",
    };
  },

  /**
   * Agrupa gastos por categoría
   * @param {number} userId - ID del usuario
   * @param {string} yearMonth - Año-mes opcional
   * @returns {array} - Array con objetos {categoryId, categoryName, total, color}
   */
  getExpensesByCategory(userId, yearMonth = null) {
    const movements = StorageManager.getUserMovements(userId);
    const expenses = movements.filter((m) => {
      const isExpense = m.type === "expense";
      if (!yearMonth) return isExpense;
      return isExpense && m.date.startsWith(yearMonth);
    });

    const grouped = {};

    expenses.forEach((expense) => {
      if (!grouped[expense.categoryId]) {
        const category = StorageManager.getCategoryById(expense.categoryId);
        grouped[expense.categoryId] = {
          categoryId: expense.categoryId,
          categoryName: category ? category.name : "Sin categoría",
          color: category ? category.color : "#cccccc",
          total: 0,
        };
      }
      grouped[expense.categoryId].total += parseFloat(expense.amount) || 0;
    });

    return Object.values(grouped)
      .map((item) => ({
        ...item,
        total: parseFloat(item.total.toFixed(2)),
      }))
      .sort((a, b) => b.total - a.total);
  },

  /**
   * Obtiene movimientos recientes
   * @param {number} userId - ID del usuario
   * @param {number} limit - Cantidad de movimientos a retornar
   * @returns {array} - Array de movimientos ordenados por fecha descendente
   */
  getRecentMovements(userId, limit = 10) {
    const movements = StorageManager.getUserMovements(userId);
    return movements
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  },

  /**
   * Filtra movimientos por criterios
   * @param {number} userId - ID del usuario
   * @param {object} filters - {type, categoryId, dateFrom, dateTo}
   * @returns {array} - Array de movimientos filtrados
   */
  filterMovements(userId, filters = {}) {
    let movements = StorageManager.getUserMovements(userId);

    if (filters.type && filters.type !== "") {
      movements = movements.filter((m) => m.type === filters.type);
    }

    if (filters.categoryId && filters.categoryId !== "") {
      movements = movements.filter(
        (m) => m.categoryId === parseInt(filters.categoryId),
      );
    }

    if (filters.dateFrom) {
      movements = movements.filter((m) => m.date >= filters.dateFrom);
    }

    if (filters.dateTo) {
      movements = movements.filter((m) => m.date <= filters.dateTo);
    }

    return movements.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  /**
   * Calcula estadísticas mensuales
   * @param {number} userId - ID del usuario
   * @param {number} months - Cantidad de meses a analizar
   * @returns {array} - Array de meses con stats
   */
  getMonthlySummary(userId, months = 12) {
    const movements = StorageManager.getUserMovements(userId);
    const summary = {};

    // Inicializa últimos 12 meses
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const yearMonth = date.toISOString().slice(0, 7);
      summary[yearMonth] = { income: 0, expense: 0, balance: 0 };
    }

    // Agrupa movimientos
    movements.forEach((movement) => {
      const yearMonth = movement.date.slice(0, 7);
      if (summary[yearMonth]) {
        if (movement.type === "income") {
          summary[yearMonth].income += parseFloat(movement.amount) || 0;
        } else {
          summary[yearMonth].expense += parseFloat(movement.amount) || 0;
        }
      }
    });

    // Calcula balance
    Object.keys(summary).forEach((month) => {
      summary[month].balance = summary[month].income - summary[month].expense;
      summary[month].income = parseFloat(summary[month].income.toFixed(2));
      summary[month].expense = parseFloat(summary[month].expense.toFixed(2));
      summary[month].balance = parseFloat(summary[month].balance.toFixed(2));
    });

    return Object.entries(summary).map(([month, stats]) => ({
      month,
      ...stats,
    }));
  },

  /**
   * Obtiene usuarios en sobrepresupuesto (ADMIN)
   * @returns {array} - Array de usuarios con sobrepresupuesto
   */
  getOverBudgetUsers() {
    const users = StorageManager.getAllUsers().filter((u) => u.role === "user");
    const currentMonth = new Date().toISOString().slice(0, 7);

    return users.filter((user) => {
      const status = this.calculateBudgetStatus(user.id, currentMonth);
      return status.isOverBudget;
    });
  },

  /**
   * Obtiene resumen financiero global (ADMIN)
   * @returns {object} - {totalIncome, totalExpense, totalBalance, userCount}
   */
  getGlobalFinancialSummary() {
    const users = StorageManager.getAllUsers().filter((u) => u.role === "user");
    let totalIncome = 0;
    let totalExpense = 0;

    users.forEach((user) => {
      totalIncome += this.calculateTotalIncome(user.id);
      totalExpense += this.calculateTotalExpense(user.id);
    });

    return {
      totalIncome: parseFloat(totalIncome.toFixed(2)),
      totalExpense: parseFloat(totalExpense.toFixed(2)),
      totalBalance: parseFloat((totalIncome - totalExpense).toFixed(2)),
      userCount: users.length,
      averageBalance:
        users.length > 0
          ? parseFloat(((totalIncome - totalExpense) / users.length).toFixed(2))
          : 0,
    };
  },

  /**
   * Genera reporte mensual
   * @param {number} userId - ID del usuario
   * @param {string} yearMonth - Formato 'YYYY-MM'
   * @returns {object} - Reporte con estadísticas del mes
   */
  generateMonthlyReport(userId, yearMonth) {
    const income = this.calculateTotalIncome(userId, yearMonth);
    const expense = this.calculateTotalExpense(userId, yearMonth);
    const byCategory = this.getExpensesByCategory(userId, yearMonth);
    const budgetStatus = this.calculateBudgetStatus(userId, yearMonth);

    return {
      month: yearMonth,
      income: parseFloat(income.toFixed(2)),
      expense: parseFloat(expense.toFixed(2)),
      balance: parseFloat((income - expense).toFixed(2)),
      byCategory: byCategory,
      budget: budgetStatus,
    };
  },

  /**
   * Genera reporte anual
   * @param {number} userId - ID del usuario
   * @param {number} year - Año (ej: 2024)
   * @returns {object} - Reporte anual
   */
  generateYearlyReport(userId, year) {
    const movements = StorageManager.getUserMovements(userId);
    const yearStr = year.toString();

    const filtered = movements.filter((m) => m.date.startsWith(yearStr));

    const income = filtered
      .filter((m) => m.type === "income")
      .reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0);

    const expense = filtered
      .filter((m) => m.type === "expense")
      .reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0);

    return {
      year: year,
      income: parseFloat(income.toFixed(2)),
      expense: parseFloat(expense.toFixed(2)),
      balance: parseFloat((income - expense).toFixed(2)),
      movementCount: filtered.length,
    };
  },
};
