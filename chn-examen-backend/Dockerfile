# Etapa 1: Compilación de la aplicación
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copiar archivos pom.xml y mvnw
COPY pom.xml mvnw ./
COPY .mvn .mvn

# Dar permisos de ejecución al mvnw
RUN chmod +x mvnw

# Descargar dependencias sin compilar el código fuente
RUN ./mvnw dependency:go-offline -B

# Copiar el código fuente y compilar el archivo jar
COPY src ./src
RUN ./mvnw clean package -DskipTests

# Etapa 2: Imagen para ejecución
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copiar el jar compilado desde la etapa de construcción
COPY --from=build /app/target/examen-0.0.1-SNAPSHOT.jar app.jar

# Exponer el puerto del backend
EXPOSE 8080

# Comando para ejecutar la aplicación
ENTRYPOINT ["java", "-jar", "app.jar"]
