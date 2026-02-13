/**
 * DATOS DE EJEMPLO
 * Archivo opcional para cargar datos de prueba
 * Descomenta la línea al final para usar este archivo
 *
 * INSTRUCCIONES DE USO:
 * 1. Agrega esta línea en index.html justo antes de app.js:
 *    <script src="js/demo-data.js"></script>
 * 2. Abre la aplicación
 * 3. Los datos aparecerán automáticamente
 * 4. Comenta la línea para volver a datos vacíos
 */

// Datos de ejemplo para demostración
const DemoData = {
  /**
   * Carga datos de ejemplo
   */
  load() {
    // Solo cargar si no hay datos
    if (StorageManager.getAllMovements().length > 0) {
      return; // Ya hay datos
    }

    console.log("📊 Cargando datos de demostración...");

    // Agregar movimientos de ejemplo
    this.loadSampleMovements();

    console.log("✅ Datos de ejemplo cargados exitosamente!");
  },

  /**
   * Carga movimientos de ejemplo para el usuario demo
   */
  loadSampleMovements() {
    const userId = 1; // Usuario demo
    const today = new Date();

    // Datos de ejemplo
    const movements = [
      {
        userId: userId,
        type: "income",
        categoryId: 1,
        amount: 3000,
        date: "2026-02-01",
        description: "Salario febrero",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 4,
        amount: 50,
        date: "2026-02-02",
        description: "Compra en supermercado",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 5,
        amount: 200,
        date: "2026-02-03",
        description: "Gasolina y transporte",
      },
      {
        userId: userId,
        type: "income",
        categoryId: 2,
        amount: 500,
        date: "2026-02-04",
        description: "Proyecto freelance",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 6,
        amount: 150,
        date: "2026-02-05",
        description: "Recibos de servicios",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 7,
        amount: 80,
        date: "2026-02-06",
        description: "Cine y diversión",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 4,
        amount: 120,
        date: "2026-02-07",
        description: "Restaurante con amigos",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 8,
        amount: 200,
        date: "2026-02-08",
        description: "Consulta médica",
      },
      {
        userId: userId,
        type: "income",
        categoryId: 1,
        amount: 3000,
        date: "2026-02-15",
        description: "Salario primera quincena",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 5,
        amount: 100,
        date: "2026-02-10",
        description: "Taller mecánico",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 4,
        amount: 45,
        date: "2026-02-11",
        description: "Café y almuerzos",
      },
      {
        userId: userId,
        type: "income",
        categoryId: 3,
        amount: 250,
        date: "2026-02-12",
        description: "Dividendos de inversión",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 4,
        amount: 150,
        date: "2026-02-08",
        description: "Compra semanal",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 6,
        amount: 80,
        date: "2026-02-09",
        description: "Internet y telefonía",
      },
      {
        userId: userId,
        type: "expense",
        categoryId: 7,
        amount: 120,
        date: "2026-02-10",
        description: "Boletos de cine",
      },
    ];

    // Agregar movimientos al almacenamiento
    movements.forEach((mov) => {
      StorageManager.createMovement(mov);
    });

    // Agregar presupuesto de ejemplo
    const currentMonth = new Date().toISOString().slice(0, 7);
    StorageManager.setUserBudget(userId, currentMonth, 1500);

    // Agregar una categoría personalizada de ejemplo
    StorageManager.createCategory({
      name: "Mi Categoría Personal",
      type: "expense",
      color: "#FF6B6B",
    });

    console.log(
      `✅ ${movements.length} movimientos cargados para demostración`,
    );
  },
};

// Cargar datos de ejemplo cuando el DOM esté listo
// Descomentar la siguiente línea para activar datos de prueba
// DemoData.load();
