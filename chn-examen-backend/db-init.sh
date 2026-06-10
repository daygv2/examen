#!/bin/bash

# Esperar a que SQL Server esté completamente listo y en línea
echo "Esperando a que SQL Server inicie..."
for i in {1..60}; do
    # Ejecutar una consulta simple en master para validar el estado del servidor
    /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Balam.4ever2026!" -C -Q "SELECT 1" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "SQL Server está listo. Iniciando creación de base de datos y tablas..."
        break
    fi
    echo "SQL Server no está listo aún, esperando 2 segundos ($i/60)..."
    sleep 2
done

# 1. Crear la Base de Datos si no existe
echo "Creando base de datos..."
/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Balam.4ever2026!" -C -i /usr/config/BD_CHN-Creacion-Base-Datos.sql

# 2. Crear las Tablas
echo "Creando tablas y relaciones..."
/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Balam.4ever2026!" -C -i /usr/config/BD_CHN-Creacion-Tablas.sql

echo "¡Inicialización de base de datos completada exitosamente!"
