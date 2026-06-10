# Sistema de Gestión de Préstamos Bancarios - CHN

Este proyecto es una solución web completa para la administración de clientes, solicitudes de créditos, aprobaciones/rechazos, control de mora y abonos en efectivo para el **Crédito Hipotecario Nacional de Guatemala**.

## 🛠️ Tecnologías Utilizadas

* **Backend:** Spring Boot (Java 21), Spring Data JPA, Hibernate.
* **Frontend:** React 19 (Vite), CSS Custom Styles.
* **Base de Datos:** Microsoft SQL Server 2022.
* **Orquestación:** Docker y Docker Compose.

---

## 📊 Diagrama Entidad-Relación (DER)

A continuación se muestra el diseño de la base de datos relacional. *(GitHub renderiza este diagrama Mermaid automáticamente)*:

```mermaid
erDiagram
    tbl_clientes ||--o{ tbl_referencias_contacto : "tiene"
    tbl_clientes ||--o{ tbl_solicitudes_prestamo : "solicita"
    tbl_solicitudes_prestamo ||--o{ tbl_pagos_prestamo : "recibe"

    tbl_clientes {
        int id_cliente PK "IDENTITY"
        string dpi UK "13 chars"
        string nombre "not null"
        string apellido "not null"
        date fecha_nacimiento "not null"
        string direccion
        string correo_electronico UK
        string telefono
    }

    tbl_referencias_contacto {
        int id_referencia PK "IDENTITY"
        int id_cliente FK "Cascade Delete"
        string nombre_contacto "not null"
        string telefono_contacto "not null"
        string parentesco
    }

    tbl_solicitudes_prestamo {
        int id_solicitud PK "IDENTITY"
        int id_cliente FK "Cascade Delete"
        decimal monto_solicitado "not null"
        int plazo_meses "not null"
        decimal tasa_interes "default 12.00"
        decimal monto_interes_total
        decimal monto_mora_acumulada "default 0.00"
        string estado "default 'EN PROCESO'"
        datetime fecha_solicitud "default GETDATE()"
        string detalles_resolucion
        decimal saldo_pendiente
    }

    tbl_pagos_prestamo {
        int id_pago PK "IDENTITY"
        int id_solicitud FK "Cascade Delete"
        decimal monto_pagado "not null"
        datetime fecha_pago "default GETDATE()"
    }
```

---

## 🚀 Despliegue Rápido con Docker Compose

La forma más recomendada para evaluar y ejecutar el proyecto completo sin configuraciones complejas es a través de Docker Compose. Este método levanta automáticamente SQL Server, crea la base de datos y tablas, compila el backend y sirve el frontend.

### Requisitos Previos:
* Tener instalado **Docker** y **Docker Desktop** (con soporte para contenedores Linux/amd64).

### Instrucciones de ejecución:

1. Dirígete a la raíz del proyecto backend (donde se ubica el archivo `docker-compose.yml`):
   ```bash
   cd chn-examen-backend
   ```
2. Ejecuta el comando para compilar y levantar los contenedores:
   ```bash
   docker compose up --build
   ```
3. El proceso realizará los siguientes pasos automáticamente:
   * Levanta **SQL Server** en el puerto `1433`.
   * Un servicio de inicialización (`db-init`) esperará a que SQL Server esté listo para crear la base de datos `chn_prestamos` e importar los scripts `BD_CHN-Creacion-Base-Datos.sql` y `BD_CHN-Creacion-Tablas.sql`.
   * Compila el backend de **Spring Boot** y lo levanta en el puerto `8080`.
   * Construye el frontend de **React** y lo sirve a través de **Nginx** en el puerto `80`.

4. Acceso:
   * **Frontend (App Web):** [http://localhost](http://localhost)
   * **API Backend:** [http://localhost:8080/api](http://localhost:8080/api)

---

## 💻 Ejecución Local Manual (Sin Docker)

Si prefieres ejecutar los componentes de manera individual en tu entorno local:

### 1. Base de Datos (SQL Server)
1. Levanta una instancia de SQL Server.
2. Ejecuta los scripts SQL en el siguiente orden:
   1. `BD_CHN-Creacion-Base-Datos.sql` (Crea la base de datos `chn_prestamos`).
   2. `BD_CHN-Creacion-Tablas.sql` (Crea las tablas y relaciones necesarias).

### 2. Backend (Spring Boot)
1. Asegúrate de tener instalado Java 21 y Maven.
2. Revisa la configuración de conexión en `src/main/resources/application.properties` (ajusta el usuario `sa` y la contraseña si es necesario).
3. Compila y ejecuta la aplicación:
   ```bash
   mvn clean spring-boot:run
   ```

### 3. Frontend (React + Vite)
1. Instala las dependencias en el directorio del frontend:
   ```bash
   cd ../chn-examen-frontend
   npm install
   ```
2. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abre el navegador en la URL indicada por la terminal (usualmente `http://localhost:5173`).

---

## 📖 Guía de Pruebas y Uso del Sistema (Flujo de Evaluación)

Esta sección describe el flujo lógico del sistema a través de sus tres pantallas unificadas para realizar una evaluación completa del examen:

### 1. Pantalla de Clientes (`Gestión de Clientes`)
* **Objetivo:** Registrar a los cuentahabientes que solicitarán créditos.
* **Flujo de prueba:**
  1. Llena el formulario. Ingresa un **DPI válido de 13 dígitos** (solo números) y una fecha de nacimiento (el sistema valida la política institucional del CHN: **mínimo 18 años** de edad).
  2. Si deseas, añade un contacto alterno de referencia.
  3. Haz clic en **Registrar en Sistema**. Verás el spinner de carga y un modal institucional confirmando el registro del cuentahabiente.
  4. El cliente aparecerá en la tabla inferior. Puedes editar sus datos o eliminarlo (su eliminación borrará en cascada sus préstamos asociados).

### 2. Pantalla de Solicitudes (`Solicitudes de Crédito`)
* **Objetivo:** Radicar y dictaminar solicitudes de crédito para los clientes del banco.
* **Flujo de prueba:**
  1. Haz clic en el buscador de cliente solicitante. Escribe el nombre o DPI del cliente registrado en el paso anterior y elígelo del **menú interactivo**.
  2. Al seleccionarlo, se desplegará el historial crediticio del cliente y el formulario para ingresar el **Monto Solicitado** y el **Plazo de Amortización (en meses)**.
  3. Haz clic en **Radicar Solicitud de Crédito**. La solicitud se registrará en la tabla inferior bajo el estado inicial `EN PROCESO`.
  4. **Dictamen del Comité (Aprobación/Rechazo):** En la tabla inferior, haz clic en **Aprobar** o **Rechazar** sobre la solicitud activa. Se abrirá un modal donde deberás ingresar los motivos o justificaciones técnicas del dictamen (el sistema asignará automáticamente el estado `APROBADO` o `RECHAZADO` según el botón que hayas presionado). Escribe la justificación y haz clic en **Registrar Dictamen** para confirmar.

### 3. Pantalla de Pagos (`Control de Pagos & Caja`)
* **Objetivo:** Realizar abonos de efectivo a los créditos aprobados y aplicar recargos por mora en tiempo real.
* **Flujo de prueba:**
  1. Busca y selecciona al cliente del buscador predictivo. Se activará la sección de caja a la izquierda y el panel derecho con el resumen de saldos.
  2. **Selección del Crédito:** Abre el selector de crédito activo y elige el préstamo que acabas de aprobar de la lista.
  3. El sistema calculará y mostrará en una caja azul la **Cuota Sugerida mensual** (Mensualidad Base + Mora Acumulada).
  4. **Aplicar Pago:** Ingresa el monto en el campo "Efectivo Recibido en Caja (Q)" y haz clic en **Aplicar Pago en Caja**. Los saldos se actualizarán al instante y se generará un **Váucher de Pago Virtual** con formato de ticketera térmica de 80mm. Si haces clic en **Mandar a Ticketera (PDF)**, podrás guardar o imprimir el recibo.
  5. **Aplicar Mora (+ Mora):** En la tarjeta del préstamo a la derecha, haz clic en el botón rojo **⚡ Cargar Mora**. Se abrirá un modal interactivo para ingresar el monto de la penalización. Al aplicarlo, verás cómo el saldo pendiente del préstamo y la cuota sugerida en la caja de abonos se incrementan en tiempo real.
