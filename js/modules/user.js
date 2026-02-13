/**
 * MÓDULO DE USUARIO
 * Maneja todas las funcionalidades del rol usuario
 * PROMPT IA #5: Lógica de negocios y manejo de eventos
 */

const UserModule = {
  /**
   * Inicializa todos los event listeners del usuario
   */
  initializeEventListeners() {
    // Formulario de movimiento
    const movementForm = document.getElementById("movementForm");
    if (movementForm) {
      movementForm.addEventListener("submit", (e) => this.handleAddMovement(e));
    }

    // Cambio de tipo de movimiento
    const movementType = document.getElementById("movementType");
    if (movementType) {
      movementType.addEventListener("change", (e) => {
        this.updateMovementCategories(e.target.value);
      });
    }

    // Hoy por defecto en el campo de fecha
    const movementDate = document.getElementById("movementDate");
    if (movementDate) {
      const today = new Date().toISOString().split("T")[0];
      movementDate.value = today;
    }

    // Mes actual por defecto en presupuesto
    const budgetMonth = document.getElementById("budgetMonth");
    if (budgetMonth) {
      const today = new Date().toISOString().slice(0, 7);
      budgetMonth.value = today;
    }

    // Formulario de categoría
    const categoryForm = document.getElementById("categoryForm");
    if (categoryForm) {
      categoryForm.addEventListener("submit", (e) => this.handleAddCategory(e));
    }

    // Formulario de presupuesto
    const budgetForm = document.getElementById("budgetForm");
    if (budgetForm) {
      budgetForm.addEventListener("submit", (e) => this.handleSetBudget(e));
    }

    // Filtros de movimientos
    const applyFiltersBtn = document.getElementById("applyFiltersBtn");
    if (applyFiltersBtn) {
      applyFiltersBtn.addEventListener("click", () =>
        this.applyMovementFilters(),
      );
    }

    // Formulario de edición
    const editForm = document.getElementById("editMovementForm");
    if (editForm) {
      editForm.addEventListener("submit", (e) => this.handleEditMovement(e));
    }

    // Cambio en tipo de edición para actualizar categorías
    const editType = document.getElementById("editMovementType");
    if (editType) {
      editType.addEventListener("change", (e) => {
        UIManager.loadCategoriesSelect("editMovementCategory", e.target.value);
      });
    }

    // Botones de reportes
    document
      .getElementById("reportMonthlyBtn")
      ?.addEventListener("click", () => this.generateMonthlyReport());
    document
      .getElementById("reportYearlyBtn")
      ?.addEventListener("click", () => this.generateYearlyReport());
    document
      .getElementById("reportCategoryBtn")
      ?.addEventListener("click", () => this.generateCategoryReport());
    document
      .getElementById("reportExportBtn")
      ?.addEventListener("click", () => this.exportToCSV());
  },

  /**
   * Agrega un nuevo movimiento
   */
  handleAddMovement(e) {
    e.preventDefault();

    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const type = document.getElementById("movementType").value;
    const categoryId = parseInt(
      document.getElementById("movementCategory").value,
    );
    const amount = parseFloat(document.getElementById("movementAmount").value);
    const date = document.getElementById("movementDate").value;
    const description = document.getElementById("movementDescription").value;

    if (!type || !categoryId || !amount || !date) {
      UIManager.showError("Por favor completa todos los campos obligatorios");
      return;
    }

    if (amount <= 0) {
      UIManager.showError("El monto debe ser mayor a 0");
      return;
    }

    const movement = StorageManager.createMovement({
      userId: user.id,
      type: type,
      categoryId: categoryId,
      amount: amount,
      date: date,
      description: description,
    });

    UIManager.showSuccess("Movimiento registrado correctamente");
    UIManager.clearForm("movementForm");
    document.getElementById("movementDate").value = new Date()
      .toISOString()
      .split("T")[0];

    // Recarga vistas
    UIManager.updateMovementsTable(user.id);
    UIManager.updateUserDashboard(user.id);
    UIManager.updateBudgetStatus(user.id);
  },

  /**
   * Actualiza las categorías disponibles según el tipo
   */
  updateMovementCategories(type) {
    UIManager.loadCategoriesSelect("movementCategory", type);
  },

  /**
   * Agrega una nueva categoría
   */
  handleAddCategory(e) {
    e.preventDefault();

    const name = document.getElementById("categoryName").value;
    const type = document.getElementById("categoryType").value;
    const color = document.getElementById("categoryColor").value;

    if (!name || !type) {
      UIManager.showError("Por favor completa todos los campos");
      return;
    }

    StorageManager.createCategory({
      name: name,
      type: type,
      color: color,
    });

    UIManager.showSuccess("Categoría creada correctamente");
    UIManager.clearForm("categoryForm");

    // Recarga
    UIManager.updateCategoriesList();
    const user = AuthManager.getCurrentUser();
    UIManager.updateMovementsTable(user.id);
  },

  /**
   * Establece el presupuesto mensual
   */
  handleSetBudget(e) {
    e.preventDefault();

    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const month = document.getElementById("budgetMonth").value;
    const amount = parseFloat(document.getElementById("budgetAmount").value);

    if (!month || !amount || amount <= 0) {
      UIManager.showError("Por favor completa todos los campos correctamente");
      return;
    }

    StorageManager.setUserBudget(user.id, month, amount);

    UIManager.showSuccess("Presupuesto establecido correctamente");
    UIManager.clearForm("budgetForm");
    const today = new Date().toISOString().slice(0, 7);
    document.getElementById("budgetMonth").value = today;

    UIManager.updateBudgetStatus(user.id);
  },

  /**
   * Aplica filtros a los movimientos
   */
  applyMovementFilters() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const filters = {
      type: document.getElementById("filterType").value,
      categoryId: document.getElementById("filterCategory").value,
      dateFrom: document.getElementById("filterDateFrom").value,
      dateTo: document.getElementById("filterDateTo").value,
    };

    const filtered = FinanceCalculator.filterMovements(user.id, filters);
    UIManager.updateMovementsTable(user.id, filtered);
  },

  /**
   * Edita un movimiento existente
   */
  handleEditMovement(e) {
    e.preventDefault();

    const movementId = parseInt(
      document.getElementById("editMovementId").value,
    );
    const type = document.getElementById("editMovementType").value;
    const categoryId = parseInt(
      document.getElementById("editMovementCategory").value,
    );
    const amount = parseFloat(
      document.getElementById("editMovementAmount").value,
    );
    const date = document.getElementById("editMovementDate").value;
    const description = document.getElementById(
      "editMovementDescription",
    ).value;

    if (!type || !categoryId || !amount || !date) {
      UIManager.showError("Por favor completa todos los campos");
      return;
    }

    StorageManager.updateMovement(movementId, {
      type: type,
      categoryId: categoryId,
      amount: amount,
      date: date,
      description: description,
    });

    UIManager.showSuccess("Movimiento actualizado correctamente");

    // Cierra modal
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("editMovementModal"),
    );
    modal.hide();

    // Recarga
    const user = AuthManager.getCurrentUser();
    UIManager.updateMovementsTable(user.id);
    UIManager.updateUserDashboard(user.id);
    UIManager.updateBudgetStatus(user.id);
  },

  /**
   * Genera reporte mensual
   */
  generateMonthlyReport() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const currentMonth = new Date().toISOString().slice(0, 7);
    const report = FinanceCalculator.generateMonthlyReport(
      user.id,
      currentMonth,
    );

    let html = `
            <div class="card mb-3">
                <div class="card-body">
                    <h5>Reporte de ${currentMonth}</h5>
                    <div class="row mt-3">
                        <div class="col-md-3">
                            <p><small class="text-muted">Ingresos</small></p>
                            <h5 class="text-success">${UIManager.formatMoney(report.income)}</h5>
                        </div>
                        <div class="col-md-3">
                            <p><small class="text-muted">Gastos</small></p>
                            <h5 class="text-danger">${UIManager.formatMoney(report.expense)}</h5>
                        </div>
                        <div class="col-md-3">
                            <p><small class="text-muted">Balance</small></p>
                            <h5 class="text-info">${UIManager.formatMoney(report.balance)}</h5>
                        </div>
                        <div class="col-md-3">
                            <p><small class="text-muted">Presupuesto</small></p>
                            <h5 class="text-warning">${report.budget.isOverBudget ? "⚠️" : "✓"} ${report.budget.percentage}%</h5>
                        </div>
                    </div>
                </div>
            </div>
        `;

    if (report.byCategory.length > 0) {
      html += "<h6>Gastos por Categoría</h6>";
      report.byCategory.forEach((cat) => {
        html += `
                    <div class="mb-2">
                        <div class="d-flex justify-content-between">
                            <strong>${cat.categoryName}</strong>
                            <span>${UIManager.formatMoney(cat.total)}</span>
                        </div>
                    </div>
                `;
      });
    }

    document.getElementById("reportContent").innerHTML = html;
  },

  /**
   * Genera reporte anual
   */
  generateYearlyReport() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const currentYear = new Date().getFullYear();
    const report = FinanceCalculator.generateYearlyReport(user.id, currentYear);

    const html = `
            <div class="card mb-3">
                <div class="card-body">
                    <h5>Reporte Anual ${report.year}</h5>
                    <div class="row mt-3">
                        <div class="col-md-3">
                            <p><small class="text-muted">Ingresos</small></p>
                            <h5 class="text-success">${UIManager.formatMoney(report.income)}</h5>
                        </div>
                        <div class="col-md-3">
                            <p><small class="text-muted">Gastos</small></p>
                            <h5 class="text-danger">${UIManager.formatMoney(report.expense)}</h5>
                        </div>
                        <div class="col-md-3">
                            <p><small class="text-muted">Balance</small></p>
                            <h5 class="text-info">${UIManager.formatMoney(report.balance)}</h5>
                        </div>
                        <div class="col-md-3">
                            <p><small class="text-muted">Movimientos</small></p>
                            <h5>${report.movementCount}</h5>
                        </div>
                    </div>
                </div>
            </div>
        `;

    document.getElementById("reportContent").innerHTML = html;
  },

  /**
   * Genera reporte por categorías
   */
  generateCategoryReport() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const currentMonth = new Date().toISOString().slice(0, 7);
    const expenses = FinanceCalculator.getExpensesByCategory(
      user.id,
      currentMonth,
    );
    const incomes = this.getIncomeByCategory(user.id, currentMonth);

    let html = '<div class="row">';

    // Gastos por categoría
    if (expenses.length > 0) {
      html += '<div class="col-md-6"><h6>Gastos por Categoría</h6>';
      const totalExpense = expenses.reduce((sum, e) => sum + e.total, 0);

      expenses.forEach((exp) => {
        const percentage = (exp.total / totalExpense) * 100;
        html += `
                    <div class="mb-3">
                        <div class="d-flex justify-content-between mb-1">
                            <strong>${exp.categoryName}</strong>
                            <span>${UIManager.formatMoney(exp.total)} (${Math.round(percentage)}%)</span>
                        </div>
                        <div class="progress" style="height: 20px;">
                            <div class="progress-bar bg-danger" style="width: ${percentage}%;"></div>
                        </div>
                    </div>
                `;
      });
      html += "</div>";
    }

    // Ingresos por categoría
    if (incomes.length > 0) {
      html += '<div class="col-md-6"><h6>Ingresos por Categoría</h6>';
      const totalIncome = incomes.reduce((sum, i) => sum + i.total, 0);

      incomes.forEach((inc) => {
        const percentage = (inc.total / totalIncome) * 100;
        html += `
                    <div class="mb-3">
                        <div class="d-flex justify-content-between mb-1">
                            <strong>${inc.categoryName}</strong>
                            <span>${UIManager.formatMoney(inc.total)} (${Math.round(percentage)}%)</span>
                        </div>
                        <div class="progress" style="height: 20px;">
                            <div class="progress-bar bg-success" style="width: ${percentage}%;"></div>
                        </div>
                    </div>
                `;
      });
      html += "</div>";
    }

    html += "</div>";
    document.getElementById("reportContent").innerHTML = html;
  },

  /**
   * Obtiene ingresos agrupados por categoría
   */
  getIncomeByCategory(userId, yearMonth = null) {
    const movements = StorageManager.getUserMovements(userId);
    const incomes = movements.filter((m) => {
      const isIncome = m.type === "income";
      if (!yearMonth) return isIncome;
      return isIncome && m.date.startsWith(yearMonth);
    });

    const grouped = {};

    incomes.forEach((income) => {
      if (!grouped[income.categoryId]) {
        const category = StorageManager.getCategoryById(income.categoryId);
        grouped[income.categoryId] = {
          categoryId: income.categoryId,
          categoryName: category ? category.name : "Sin categoría",
          total: 0,
        };
      }
      grouped[income.categoryId].total += parseFloat(income.amount) || 0;
    });

    return Object.values(grouped)
      .map((item) => ({
        ...item,
        total: parseFloat(item.total.toFixed(2)),
      }))
      .sort((a, b) => b.total - a.total);
  },

  /**
   * Exporta los movimientos a CSV
   */
  exportToCSV() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const movements = StorageManager.getUserMovements(user.id);
    if (movements.length === 0) {
      UIManager.showError("No hay movimientos para exportar");
      return;
    }

    let csv = "Fecha,Tipo,Categoría,Descripción,Monto\n";

    movements.forEach((mov) => {
      const category = StorageManager.getCategoryById(mov.categoryId);
      const categoryName = category ? category.name : "Sin categoría";
      const description = (mov.description || "").replace(/"/g, '""');

      csv += `"${mov.date}","${mov.type}","${categoryName}","${description}","${mov.amount}"\n`;
    });

    // Descarga
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/csv;charset=utf-8," + encodeURIComponent(csv),
    );
    element.setAttribute(
      "download",
      `finanzas_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    UIManager.showSuccess("Archivo CSV descargado correctamente");
  },
};
