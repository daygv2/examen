USE chn_prestamos;
GO -- 1. Crear Tabla de Clientes
    CREATE TABLE tbl_clientes (
        id_cliente INT IDENTITY(1, 1) PRIMARY KEY,
        dpi VARCHAR(13) NOT NULL UNIQUE,
        nombre VARCHAR(50) NOT NULL,
        apellido VARCHAR(50) NOT NULL,
        fecha_nacimiento DATE NOT NULL,
        direccion VARCHAR(255),
        correo_electronico VARCHAR(100) UNIQUE,
        telefono VARCHAR(20)
    );
-- 2. Crear Tabla de Referencias de Contacto
CREATE TABLE tbl_referencias_contacto (
    id_referencia INT IDENTITY(1, 1) PRIMARY KEY,
    id_cliente INT NOT NULL,
    nombre_contacto VARCHAR(100) NOT NULL,
    telefono_contacto VARCHAR(20) NOT NULL,
    parentesco VARCHAR(50) NULL,
    CONSTRAINT FK_Referencias_Clientes FOREIGN KEY (id_cliente) REFERENCES tbl_clientes(id_cliente) ON DELETE CASCADE
);
-- 3. Crear Tabla de Solicitudes de Préstamo
CREATE TABLE tbl_solicitudes_prestamo (
    id_solicitud INT IDENTITY(1, 1) PRIMARY KEY,
    id_cliente INT NOT NULL,
    monto_solicitado DECIMAL(18, 2) NOT NULL,
    plazo_meses INT NOT NULL,
    tasa_interes DECIMAL(5, 2) NOT NULL CONSTRAINT DF_Tasa DEFAULT 12.00,
    monto_interes_total DECIMAL(18, 2) NULL,
    monto_mora_acumulada DECIMAL(18, 2) NOT NULL CONSTRAINT DF_Mora DEFAULT 0.00,
    estado VARCHAR(20) NOT NULL CONSTRAINT DF_Estado DEFAULT 'EN PROCESO',
    fecha_solicitud DATETIME NOT NULL CONSTRAINT DF_FechaSol DEFAULT GETDATE(),
    detalles_resolucion VARCHAR(500) NULL,
    saldo_pendiente DECIMAL(18, 2) NULL,
    CONSTRAINT FK_Solicitudes_Clientes FOREIGN KEY (id_cliente) REFERENCES tbl_clientes(id_cliente) ON DELETE CASCADE,
    CONSTRAINT CHK_Estado_Valido CHECK (
        estado IN ('EN PROCESO', 'APROBADO', 'RECHAZADO')
    )
);
-- 4. Crear Tabla de Pagos
CREATE TABLE tbl_pagos_prestamo (
    id_pago INT IDENTITY(1, 1) PRIMARY KEY,
    id_solicitud INT NOT NULL,
    monto_pagado DECIMAL(18, 2) NOT NULL,
    fecha_pago DATETIME NOT NULL CONSTRAINT DF_FechaPago DEFAULT GETDATE(),
    CONSTRAINT FK_Pagos_Solicitudes FOREIGN KEY (id_solicitud) REFERENCES tbl_solicitudes_prestamo(id_solicitud) ON DELETE CASCADE
);