/**
 * MÓDULO DE INTERFAZ DE USUARIO
 * Maneja la manipulación del DOM y actualización de vistas
 * PROMPT IA #4: Refactorización de código y manejo de eventos DOM
 */

const UIManager = {
  /**
   * Formatea un número como moneda
   * @param {number} amount - Cantidad a formatear
   * @returns {string} - Cantidad formateada
   */
  formatMoney(amount) {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(amount);
  },

  /**
   * Formatea una fecha
   * @param {string} date - Fecha en formato ISO
   * @returns {string} - Fecha formateada
   */
  formatDate(date) {
    return new Intl.DateTimeFormat("es-MX").format(new Date(date));
  },

  /**
   * Limpia los campos de un formulario
   * @param {string} formId - ID del formulario
   */
  clearForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
      form.reset();
    }
  },

  /**
   * Muestra una alerta de éxito
   * @param {string} message - Mensaje a mostrar
   */
  showSuccess(message) {
    this.showAlert(message, "success");
  },

  /**
   * Muestra una alerta de error
   * @param {string} message - Mensaje a mostrar
   */
  showError(message) {
    this.showAlert(message, "danger");
  },

  /**
   * Muestra una alerta genérica
   * @param {string} message - Mensaje a mostrar
   * @param {string} type - Tipo de alerta (success, danger, warning, info)
   */
  showAlert(message, type = "info") {
    const alertHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;

    const container = document.querySelector(".container-fluid");
    if (container) {
      const alertDiv = document.createElement("div");
      alertDiv.innerHTML = alertHTML;
      container.insertBefore(
        alertDiv.firstElementChild,
        container.firstElementChild,
      );

      // Auto-dismiss después de 4 segundos
      setTimeout(() => {
        const alert = document.querySelector(".alert");
        if (alert) {
          alert.remove();
        }
      }, 4000);
    }
  },

  /**
   * Carga las opciones de categorías en un select
   * @param {string} selectId - ID del select
   * @param {string} type - Tipo de categoría ('income' o 'expense')
   * @param {number} selectedId - ID a seleccionar (opcional)
   */
  loadCategoriesSelect(selectId, type = null, selectedId = null) {
    const select = document.getElementById(selectId);
    if (!select) return;

    let categories = StorageManager.getAllCategories();

    if (type) {
      categories = categories.filter((c) => c.type === type);
    }

    select.innerHTML = '<option value="">Seleccionar categoría...</option>';
    categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.textContent = cat.name;
      option.dataset.color = cat.color;
      if (selectedId && cat.id === selectedId) {
        option.selected = true;
      }
      select.appendChild(option);
    });
  },

  /**
   * Actualiza el dashboard del usuario
   * @param {number} userId - ID del usuario
   */
  updateUserDashboard(userId) {
    const currentMonth = new Date().toISOString().slice(0, 7);

    // Actualiza cards principales
    const totalIncome = FinanceCalculator.calculateTotalIncome(
      userId,
      currentMonth,
    );
    const totalExpense = FinanceCalculator.calculateTotalExpense(
      userId,
      currentMonth,
    );
    const balance = FinanceCalculator.calculateUserBalance(userId);
    const budgetStatus = FinanceCalculator.calculateBudgetStatus(
      userId,
      currentMonth,
    );

    document.getElementById("totalIncome").textContent =
      this.formatMoney(totalIncome);
    document.getElementById("totalExpense").textContent =
      this.formatMoney(totalExpense);
    document.getElementById("generalBalance").textContent =
      this.formatMoney(balance);
    document.getElementById("budgetStatus").textContent = this.formatMoney(
      budgetStatus.available,
    );

    // Últimos movimientos
    this.updateRecentMovements(userId);

    // Gastos por categoría
    this.updateExpenseByCategory(userId);
  },

  /**
   * Actualiza la tabla de últimos movimientos
   * @param {number} userId - ID del usuario
   */
  updateRecentMovements(userId) {
    const container = document.getElementById("recentMovements");
    const movements = FinanceCalculator.getRecentMovements(userId, 5);

    if (movements.length === 0) {
      container.innerHTML = '<p class="text-muted">Sin movimientos</p>';
      return;
    }

    let html = "";
    movements.forEach((mov) => {
      const category = StorageManager.getCategoryById(mov.categoryId);
      const icon = mov.type === "income" ? "↓" : "↑";
      const color = mov.type === "income" ? "text-success" : "text-danger";

      html += `
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                    <div>
                        <strong>${category ? category.name : "Sin categoría"}</strong>
                        <small class="d-block text-muted">${this.formatDate(mov.date)}</small>
                    </div>
                    <strong class="${color}">${icon} ${this.formatMoney(mov.amount)}</strong>
                </div>
            `;
    });

    container.innerHTML = html;
  },

  /**
   * Actualiza gráfico de gastos por categoría
   * @param {number} userId - ID del usuario
   */
  updateExpenseByCategory(userId) {
    const container = document.getElementById("expenseByCategory");
    const currentMonth = new Date().toISOString().slice(0, 7);
    const expenses = FinanceCalculator.getExpensesByCategory(
      userId,
      currentMonth,
    );

    if (expenses.length === 0) {
      container.innerHTML = '<p class="text-muted">Sin gastos registrados</p>';
      return;
    }

    let html = "";
    const total = expenses.reduce((sum, e) => sum + e.total, 0);

    expenses.forEach((exp) => {
      const percentage = (exp.total / total) * 100;
      html += `
                <div class="mb-3">
                    <div class="d-flex justify-content-between mb-1">
                        <strong>${exp.categoryName}</strong>
                        <span>${this.formatMoney(exp.total)} (${Math.round(percentage)}%)</span>
                    </div>
                    <div class="progress" style="height: 20px;">
                        <div class="progress-bar" style="width: ${percentage}%; background-color: ${exp.color};">
                        </div>
                    </div>
                </div>
            `;
    });

    container.innerHTML = html;
  },

  /**
   * Recarga la tabla de movimientos
   * @param {number} userId - ID del usuario
   * @param {array} movements - Array de movimientos (si es null, carga todos)
   */
  updateMovementsTable(userId, movements = null) {
    const table = document.getElementById("movementsTable");

    if (!movements) {
      movements = StorageManager.getUserMovements(userId);
    }

    if (movements.length === 0) {
      table.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">Sin movimientos registrados</td>
                </tr>
            `;
      return;
    }

    // Ordena por fecha descendente
    movements = movements.sort((a, b) => new Date(b.date) - new Date(a.date));

    let html = "";
    movements.forEach((mov) => {
      const category = StorageManager.getCategoryById(mov.categoryId);
      const categoryName = category ? category.name : "Sin categoría";
      const typeIcon =
        mov.type === "income"
          ? '<span class="badge bg-success">Ingreso</span>'
          : '<span class="badge bg-danger">Gasto</span>';
      const amountClass =
        mov.type === "income" ? "text-success" : "text-danger";
      const amountSymbol = mov.type === "income" ? "+" : "-";

      html += `
                <tr>
                    <td>${this.formatDate(mov.date)}</td>
                    <td>${typeIcon}</td>
                    <td>
                        <span class="badge" style="background-color: ${category?.color || "#cccccc"}">
                            ${categoryName}
                        </span>
                    </td>
                    <td><small>${mov.description || "-"}</small></td>
                    <td class="${amountClass}"><strong>${amountSymbol}${this.formatMoney(mov.amount)}</strong></td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary edit-movement-btn" data-id="${mov.id}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-movement-btn" data-id="${mov.id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
    });

    table.innerHTML = html;

    // Agrega event listeners a botones de editar y eliminar
    document.querySelectorAll(".edit-movement-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const movementId = parseInt(e.currentTarget.dataset.id);
        const movement = StorageManager.getAllMovements().find(
          (m) => m.id === movementId,
        );
        if (movement) {
          this.openEditMovementModal(movement);
        }
      });
    });

    document.querySelectorAll(".delete-movement-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const movementId = parseInt(e.currentTarget.dataset.id);
        if (confirm("¿Está seguro de que desea eliminar este movimiento?")) {
          StorageManager.deleteMovement(movementId);
          this.showSuccess("Movimiento eliminado correctamente");
          this.updateMovementsTable(userId);
          this.updateUserDashboard(userId);
        }
      });
    });
  },

  /**
   * Abre el modal para editar un movimiento
   * @param {object} movement - Objeto de movimiento
   */
  openEditMovementModal(movement) {
    document.getElementById("editMovementId").value = movement.id;
    document.getElementById("editMovementType").value = movement.type;
    document.getElementById("editMovementAmount").value = movement.amount;
    document.getElementById("editMovementDate").value = movement.date;
    document.getElementById("editMovementDescription").value =
      movement.description || "";

    this.loadCategoriesSelect(
      "editMovementCategory",
      movement.type,
      movement.categoryId,
    );

    const modal = new bootstrap.Modal(
      document.getElementById("editMovementModal"),
    );
    modal.show();
  },

  /**
   * Carga las categorías en la tabla de categorías
   * @param {number} userId - ID del usuario (no se usa pero se mantiene por consistencia)
   */
  updateCategoriesList() {
    const container = document.getElementById("categoriesList");
    const categories = StorageManager.getAllCategories().filter((c) => {
      // Solo muestra categorías que no sean las predeterminadas
      return c.id > 8; // Las 8 primeras son default
    });

    if (categories.length === 0) {
      container.innerHTML =
        '<p class="text-muted">Sin categorías personalizadas</p>';
      return;
    }

    let html = "";
    categories.forEach((cat) => {
      const typeIcon = cat.type === "income" ? "↓" : "↑";
      const typeName = cat.type === "income" ? "Ingreso" : "Gasto";

      html += `
                <div class="card mb-2">
                    <div class="card-body d-flex justify-content-between align-items-center">
                        <div>
                            <strong>${cat.name}</strong>
                            <small class="d-block text-muted">${typeIcon} ${typeName}</small>
                        </div>
                        <div>
                            <div class="badge" style="background-color: ${cat.color}; width: 30px; height: 30px;"></div>
                            <button class="btn btn-sm btn-outline-danger ms-2 delete-category-btn" data-id="${cat.id}">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
    });

    container.innerHTML = html;

    // Event listeners para borrar categorías
    document.querySelectorAll(".delete-category-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const catId = parseInt(e.currentTarget.dataset.id);
        if (confirm("¿Está seguro de que desea eliminar esta categoría?")) {
          StorageManager.deleteCategory(catId);
          this.showSuccess("Categoría eliminada");
          this.updateCategoriesList();
        }
      });
    });
  },

  /**
   * Actualiza el estado del presupuesto
   * @param {number} userId - ID del usuario
   */
  updateBudgetStatus(userId) {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const status = FinanceCalculator.calculateBudgetStatus(
      userId,
      currentMonth,
    );
    const container = document.getElementById("budgetStatus");

    if (status.budget === 0) {
      container.innerHTML =
        '<p class="text-muted">No hay presupuesto establecido</p>';
      return;
    }

    const statusClass = status.isOverBudget ? "bg-danger" : "bg-success";

    container.innerHTML = `
            <div class="alert alert-${status.isOverBudget ? "danger" : "success"}" style="padding: 1rem; margin: 0;">
                <h6 style="margin-bottom: 1rem; font-size: 0.95rem;">${status.message}</h6>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; font-size: 0.9rem;">
                    <div>
                        <p style="margin-bottom: 0.5rem;"><strong>Presupuesto:</strong></p>
                        <p style="margin-bottom: 0;">${this.formatMoney(status.budget)}</p>
                    </div>
                    <div>
                        <p style="margin-bottom: 0.5rem;"><strong>Disponible:</strong></p>
                        <p style="margin-bottom: 0;">${this.formatMoney(status.available)}</p>
                    </div>
                    <div>
                        <p style="margin-bottom: 0.5rem;"><strong>Gastado:</strong></p>
                        <p style="margin-bottom: 0;">${this.formatMoney(status.spent)}</p>
                    </div>
                    <div>
                        <p style="margin-bottom: 0.5rem;"><strong>Uso:</strong></p>
                        <p style="margin-bottom: 0;">${status.percentage}%</p>
                    </div>
                </div>
                <div class="progress mt-3" style="height: 25px; margin-top: 1rem;">
                    <div class="progress-bar ${statusClass}" style="width: ${Math.min(status.percentage, 100)}%;">
                        ${Math.round(status.percentage)}%
                    </div>
                </div>
            </div>
        `;
  },
};
