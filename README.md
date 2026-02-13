# Sistema de Gestión Financiera Multiperfil 💰

Una aplicación web completa para gestionar ingresos, gastos, presupuestos y reportes financieros con soporte para múltiples usuarios y roles administrativos.

## 🎯 Características Principales

### Para Usuarios Regulares

- ✅ Registro e identificación segura
- ✅ Registro de ingresos y gastos
- ✅ Creación de categorías personalizadas
- ✅ Establecimiento de presupuestos mensuales
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Filtros avanzados de movimientos
- ✅ Reportes mensuales, anuales y por categoría
- ✅ Exportación de datos a CSV

### Para Administradores

- ✅ Visualización de datos de todos los usuarios
- ✅ Dashboard con KPIs globales
- ✅ Identificación de usuarios en sobrepresupuesto
- ✅ Reportes generales del sistema
- ✅ Vista detallada de cada usuario
- ✅ Exportación de datos administrativos
- ✅ Sin capacidad de modificar datos personales (protección)

## 🛠️ Tecnología Utilizada

- **HTML5** - Estructura semántica
- **CSS3** - Estilos avanzados y responsive
- **Bootstrap 5** - Framework de UI
- **JavaScript Vanilla** - Lógica sin dependencias
- **localStorage** - Persistencia de datos

## 📦 Estructura del Proyecto

```
Sistema de Gestion Financiera con IA/
├── index.html                 # Página principal
├── css/
│   └── styles.css            # Estilos personalizados
├── js/
│   ├── app.js                # Archivo principal
│   └── modules/
│       ├── storage.js        # Gestión de localStorage
│       ├── finance.js        # Cálculos financieros
│       ├── auth.js           # Autenticación
│       ├── ui.js             # Interfaz de usuario
│       ├── user.js           # Lógica de usuario
│       └── admin.js          # Lógica de administrador
├── PROMPTS_IA.md             # Documentación de prompts
└── README.md                 # Este archivo
```

## 🚀 Cómo Usar

### 1. Instalación

1. Descarga o clona el proyecto
2. Abre `index.html` en un navegador moderno
3. ¡Listo! No requiere servidor. Los datos se guardan localmente

### 2. Primeros Pasos - Registro

1. En la pestaña "Registrarse":
   - Ingresa tu nombre
   - Email (ej: tumail@example.com)
   - Contraseña (mín. 4 caracteres)
   - Confirma la contraseña

2. ¡Bienvenido! Ahora tienes acceso a todas las funciones

### 3. Agregar Movimientos

1. Ve a la pestaña "Movimientos"
2. Completa el formulario:
   - **Tipo:** Ingreso o Gasto
   - **Categoría:** Selecciona o crea una
   - **Monto:** Cantidad
   - **Fecha:** Fecha del movimiento
   - **Descripción:** Detalles adicionales

3. Haz clic en "Agregar"

### 4. Crear Categorías Personalizadas

1. Ve a la pestaña "Categorías"
2. Completa:
   - **Nombre:** (ej: "Alimentación", "Transporte")
   - **Tipo:** Ingreso o Gasto
   - **Color:** Selecciona un color

3. Haz clic en "Crear Categoría"

### 5. Establecer Presupuesto

1. Ve a la pestaña "Presupuesto"
2. Selecciona el mes
3. Ingresa el límite de gastos
4. Haz clic en "Establecer Presupuesto"

> ⚠️ El sistema te alertará si excedes el presupuesto

### 6. Generar Reportes

Ve a la pestaña "Reportes" y elige:

- **Reporte Mensual:** Análisis del mes actual
- **Reporte Anual:** Análisis del año actual
- **Por Categorías:** Desglose de ingresos y gastos
- **Exportar CSV:** Descarga los datos

## 👨‍💼 Acceso como Administrador

### Credenciales de Demo

**Usuario Regular:**

- Email: `user@test.com`
- Contraseña: `1234`

**Administrador:**

- Email: `admin@test.com`
- Contraseña: `admin123`

### Acceder como Admin

1. En el login, marca la casilla "Acceso de Administrador"
2. Ingresa las credenciales de admin
3. Tendrás acceso al panel administrativo

### Funciones del Admin

**Dashboard:**

- Número total de usuarios
- Ingresos y gastos totales del sistema
- Usuarios en sobrepresupuesto

**Usuarios:**

- Tabla con todos los usuarios
- Balance, ingresos, gastos de cada uno
- Estado de presupuesto
- Botón para ver detalles

**Reportes:**

- Resumen financiero global
- Usuarios en sobrepresupuesto
- Exportar datos en CSV

## 📊 Explicación de Pantallas

### Dashboard del Usuario

Muestra resumen visual con 4 tarjetas:

- **Ingresos:** Total del mes actual
- **Gastos:** Total del mes actual
- **Balance:** Suma acumulada
- **Presupuesto:** Disponible según límite

Plus: Últimos movimientos y gastos por categoría

### Pestaña Movimientos

- Formulario para agregar movimientos
- Filtros avanzados (tipo, categoría, fecha)
- Tabla con historial completo
- Botones para editar y eliminar

### Filtros Dinámicos

- **Tipo:** Todos, Ingresos, Gastos
- **Categoría:** Selecciona una o todas
- **Fecha:** Rango personalizado

## 💡 Consejos de Uso

### Mejores Prácticas

1. **Actualiza regularmente** - Registra movimientos el mismo día
2. **Usa categorías** - Facilita el análisis
3. **Revisa presupuesto** - Establece límites realistas
4. **Revisa reportes** - Identifica patrones de gasto
5. **Crea backups** - Exporta CSV regularmente

### Datos de Prueba

El sistema viene con:

- 8 categorías predeterminadas
- 2 usuarios de demo
- Ejemplos de movimientos opcionales

## 🔐 Seguridad y Privacidad

⚠️ **Importante:**

- Los datos se guardan en localStorage (local del navegador)
- No se envían a servidores
- Limpiar caché del navegador borra los datos
- No usar en computadoras públicas

## 🐛 Solución de Problemas

### "No puedo ver mis datos"

- Verifica que no hayas borrado el caché
- Intenta abrir en modo incógnito
- Usa la misma computadora

### "Los números no cuadran"

- Revisa las fechas de los movimientos
- Confirma los tipos (ingreso/gasto)
- Usa reportes para auditar

### "No puedo agregar movimiento"

- Verifica completar TODOS los campos obligatorios
- Monto debe ser > 0
- Selecciona una categoría válida

### "¿Por qué veo datos de otros?"

- Si eres admin, es normal ver todos los usuarios
- Si eres usuario regular, tus datos son privados

## 📱 Responsive

✅ Funciona en:

- Desktop (Chrome, Firefox, Safari, Edge)
- Tablet
- Móvil (con algunas limitaciones)

## 📝 Documentación Adicional

Ver `PROMPTS_IA.md` para:

- 8 Prompts de IA utilizados
- Análisis arquitectónico
- Mejoras recomendadas
- Decisiones técnicas

## 🚀 Mejoras Futuras

Estas características podrían agregarse:

- [ ] Integration con APIs bancarias
- [ ] Gráficos avanzados (Chart.js)
- [ ] Notificaciones push
- [ ] Sincronización en la nube
- [ ] Autorizaciones de múltiples firmas
- [ ] Categorización automática con IA
- [ ] Predicciones de gasto
- [ ] Billetera digital integrada

## 📄 Licencia

Proyecto educativo para la asignatura Frontend 2

## 👨‍💻 Autor

Sistema desarrollado como proyecto final para demostrar:

- Dominio de JavaScript vanilla
- Arquitectura de software
- UX/UI design
- Lógica financiera
- Uso efectivo de IA en desarrollo

---

**¿Preguntas o sugerencias?** Revisa el código - está bien documentado 😊

**Última actualización:** 2026-02-12  
**Versión:** 1.0
