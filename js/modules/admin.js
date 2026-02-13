/**
 * MÓDULO DE ADMINISTRADOR
 * Maneja todas las funcionalidades del rol administrador
 * PROMPT IA #6: Agregación de datos y análisis de múltiples registros
 */

const AdminModule = {
  /**
   * Inicializa los event listeners del admin
   */
  initializeEventListeners() {
    document
      .getElementById("adminReportBalanceBtn")
      ?.addEventListener("click", () => this.generateBalanceReport());
    document
      .getElementById("adminReportOverBudgetBtn")
      ?.addEventListener("click", () => this.generateOverBudgetReport());
    document
      .getElementById("adminReportExportBtn")
      ?.addEventListener("click", () => this.exportAdminDataToCSV());
  },

  /**
   * Actualiza el dashboard del administrador
   */
  updateAdminDashboard() {
    const summary = FinanceCalculator.getGlobalFinancialSummary();
    const overBudget = FinanceCalculator.getOverBudgetUsers();

    document.getElementById("totalUsers").textContent = summary.userCount;
    document.getElementById("adminTotalIncome").textContent =
      UIManager.formatMoney(summary.totalIncome);
    document.getElementById("adminTotalExpense").textContent =
      UIManager.formatMoney(summary.totalExpense);
    document.getElementById("overBudgetUsers").textContent = overBudget.length;

    this.updateAdminUsersTable();
  },

  /**
   * Actualiza la tabla de usuarios en admin
   */
  updateAdminUsersTable() {
    const table = document.getElementById("adminUsersTable");
    const users = StorageManager.getAllUsers().filter((u) => u.role === "user");

    if (users.length === 0) {
      table.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-muted">Sin usuarios registrados</td>
                </tr>
            `;
      return;
    }

    let html = "";
    const currentMonth = new Date().toISOString().slice(0, 7);

    users.forEach((user) => {
      const balance = FinanceCalculator.calculateUserBalance(user.id);
      const income = FinanceCalculator.calculateTotalIncome(user.id);
      const expense = FinanceCalculator.calculateTotalExpense(user.id);
      const budgetStatus = FinanceCalculator.calculateBudgetStatus(
        user.id,
        currentMonth,
      );
      const statusBadge = budgetStatus.isOverBudget
        ? '<span class="badge bg-danger">⚠️ Sobrepresupuesto</span>'
        : '<span class="badge bg-success">✓ Normal</span>';

      html += `
                <tr>
                    <td><strong>${user.name}</strong></td>
                    <td>${user.email}</td>
                    <td><strong>${UIManager.formatMoney(balance)}</strong></td>
                    <td>${UIManager.formatMoney(income)}</td>
                    <td>${UIManager.formatMoney(expense)}</td>
                    <td>
                        ${
                          budgetStatus.budget > 0
                            ? `${budgetStatus.percentage}% (${UIManager.formatMoney(budgetStatus.spent)}/${UIManager.formatMoney(budgetStatus.budget)})`
                            : "No establecido"
                        }
                    </td>
                    <td>${statusBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary view-user-details-btn" data-user-id="${user.id}">
                            <i class="bi bi-eye"></i> Ver
                        </button>
                    </td>
                </tr>
            `;
    });

    table.innerHTML = html;

    // Event listener para ver detalles
    document.querySelectorAll(".view-user-details-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const userId = parseInt(e.currentTarget.dataset.userId);
        this.showUserDetailsModal(userId);
      });
    });
  },

  /**
   * Muestra detalles de un usuario en un modal
   */
  showUserDetailsModal(userId) {
    const user = StorageManager.getUserById(userId);
    if (!user) return;

    const balance = FinanceCalculator.calculateUserBalance(userId);
    const income = FinanceCalculator.calculateTotalIncome(userId);
    const expense = FinanceCalculator.calculateTotalExpense(userId);
    const movements = StorageManager.getUserMovements(userId);
    const recentMovements = FinanceCalculator.getRecentMovements(userId, 5);

    let movementsHtml = "";
    recentMovements.forEach((mov) => {
      const category = StorageManager.getCategoryById(mov.categoryId);
      const icon = mov.type === "income" ? "↓" : "↑";
      const color = mov.type === "income" ? "text-success" : "text-danger";

      movementsHtml += `
                <tr>
                    <td>${UIManager.formatDate(mov.date)}</td>
                    <td>${category ? category.name : "Sin categoría"}</td>
                    <td class="${color}">${icon} ${UIManager.formatMoney(mov.amount)}</td>
                </tr>
            `;
    });

    const html = `
            <div class="modal fade" id="userDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">Detalles de ${user.name}</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row mb-4">
                                <div class="col-md-3">
                                    <p class="text-muted small">Balance Total</p>
                                    <h5>${UIManager.formatMoney(balance)}</h5>
                                </div>
                                <div class="col-md-3">
                                    <p class="text-muted small">Ingresos</p>
                                    <h5 class="text-success">${UIManager.formatMoney(income)}</h5>
                                </div>
                                <div class="col-md-3">
                                    <p class="text-muted small">Gastos</p>
                                    <h5 class="text-danger">${UIManager.formatMoney(expense)}</h5>
                                </div>
                                <div class="col-md-3">
                                    <p class="text-muted small">Movimientos</p>
                                    <h5>${movements.length}</h5>
                                </div>
                            </div>

                            <h6>Últimos Movimientos</h6>
                            <table class="table table-sm">
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Categoría</th>
                                        <th>Monto</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${movementsHtml || '<tr><td colspan="3" class="text-center text-muted">Sin movimientos</td></tr>'}
                                </tbody>
                            </table>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

    // Insertar modal
    let modalContainer = document.getElementById("userDetailsModalContainer");
    if (!modalContainer) {
      modalContainer = document.createElement("div");
      modalContainer.id = "userDetailsModalContainer";
      document.body.appendChild(modalContainer);
    }
    modalContainer.innerHTML = html;

    // Mostrar modal
    const modal = new bootstrap.Modal(
      document.getElementById("userDetailsModal"),
    );
    modal.show();
  },

  /**
   * Genera reporte de balance general
   */
  generateBalanceReport() {
    const summary = FinanceCalculator.getGlobalFinancialSummary();
    const users = StorageManager.getAllUsers().filter((u) => u.role === "user");

    let html = `
            <div class="card mb-4">
                <div class="card-body">
                    <h5>Resumen Financiero Global</h5>
                    <div class="row mt-3">
                        <div class="col-md-4">
                            <p class="text-muted small">Ingresos Totales</p>
                            <h4 class="text-success">${UIManager.formatMoney(summary.totalIncome)}</h4>
                        </div>
                        <div class="col-md-4">
                            <p class="text-muted small">Gastos Totales</p>
                            <h4 class="text-danger">${UIManager.formatMoney(summary.totalExpense)}</h4>
                        </div>
                        <div class="col-md-4">
                            <p class="text-muted small">Balance General</p>
                            <h4 class="text-info">${UIManager.formatMoney(summary.totalBalance)}</h4>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-md-6">
                            <p class="text-muted small">Total de Usuarios</p>
                            <h4>${summary.userCount}</h4>
                        </div>
                        <div class="col-md-6">
                            <p class="text-muted small">Balance Promedio por Usuario</p>
                            <h4>${UIManager.formatMoney(summary.averageBalance)}</h4>
                        </div>
                    </div>
                </div>
            </div>
        `;

    // Análisis por usuario
    html += "<h6>Balance Detallado por Usuario</h6>";
    html +=
      '<table class="table table-hover"><thead class="table-light"><tr><th>Usuario</th><th>Balance</th><th>Ingresos</th><th>Gastos</th></tr></thead><tbody>';

    users.forEach((user) => {
      const userBalance = FinanceCalculator.calculateUserBalance(user.id);
      const userIncome = FinanceCalculator.calculateTotalIncome(user.id);
      const userExpense = FinanceCalculator.calculateTotalExpense(user.id);

      html += `
                <tr>
                    <td><strong>${user.name}</strong></td>
                    <td>${UIManager.formatMoney(userBalance)}</td>
                    <td class="text-success">${UIManager.formatMoney(userIncome)}</td>
                    <td class="text-danger">${UIManager.formatMoney(userExpense)}</td>
                </tr>
            `;
    });

    html += "</tbody></table>";

    document.getElementById("adminReportContent").innerHTML = html;
  },

  /**
   * Genera reporte de usuarios en sobrepresupuesto
   */
  generateOverBudgetReport() {
    const overBudgetUsers = FinanceCalculator.getOverBudgetUsers();
    const currentMonth = new Date().toISOString().slice(0, 7);

    if (overBudgetUsers.length === 0) {
      document.getElementById("adminReportContent").innerHTML = `
                <div class="alert alert-success">
                    <strong>✓ Excelente:</strong> Ningún usuario está en sobrepresupuesto
                </div>
            `;
      return;
    }

    let html = `
            <div class="alert alert-warning">
                <strong>⚠️ Alerta:</strong> ${overBudgetUsers.length} usuario(s) en sobrepresupuesto
            </div>
            <table class="table table-hover">
                <thead class="table-light">
                    <tr>
                        <th>Usuario</th>
                        <th>Presupuesto</th>
                        <th>Gastado</th>
                        <th>Exceso</th>
                        <th>% de Exceso</th>
                    </tr>
                </thead>
                <tbody>
        `;

    overBudgetUsers.forEach((user) => {
      const status = FinanceCalculator.calculateBudgetStatus(
        user.id,
        currentMonth,
      );
      const excess = status.spent - status.budget;
      const excessPercentage = ((excess / status.budget) * 100).toFixed(2);

      html += `
                <tr class="table-danger">
                    <td><strong>${user.name}</strong></td>
                    <td>${UIManager.formatMoney(status.budget)}</td>
                    <td>${UIManager.formatMoney(status.spent)}</td>
                    <td class="text-danger"><strong>${UIManager.formatMoney(excess)}</strong></td>
                    <td><strong>${excessPercentage}%</strong></td>
                </tr>
            `;
    });

    html += "</tbody></table>";

    document.getElementById("adminReportContent").innerHTML = html;
  },

  /**
   * Exporta todos los datos a CSV
   */
  exportAdminDataToCSV() {
    const users = StorageManager.getAllUsers().filter((u) => u.role === "user");

    if (users.length === 0) {
      UIManager.showError("No hay usuarios para exportar");
      return;
    }

    let csv =
      "Usuario,Email,Balance Total,Ingresos,Gastos,Presupuesto,Gastado en Presupuesto,Estado\n";

    const currentMonth = new Date().toISOString().slice(0, 7);

    users.forEach((user) => {
      const balance = FinanceCalculator.calculateUserBalance(user.id);
      const income = FinanceCalculator.calculateTotalIncome(user.id);
      const expense = FinanceCalculator.calculateTotalExpense(user.id);
      const budgetStatus = FinanceCalculator.calculateBudgetStatus(
        user.id,
        currentMonth,
      );
      const status = budgetStatus.isOverBudget ? "Sobrepresupuesto" : "Normal";

      csv += `"${user.name}","${user.email}","${balance}","${income}","${expense}","${budgetStatus.budget}","${budgetStatus.spent}","${status}"\n`;
    });

    // Descarga
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/csv;charset=utf-8," + encodeURIComponent(csv),
    );
    element.setAttribute(
      "download",
      `admin_report_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    UIManager.showSuccess("Reporte CSV descargado correctamente");
  },
};
