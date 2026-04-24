# ── Stage 1: Build the JAR ─────────────────────────────────────────────────
FROM maven:3.9.6-eclipse-temurin-17 AS builder

WORKDIR /app

# Cache dependencies first (only re-runs if pom.xml changes)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source and build
COPY src ./src
RUN mvn clean package -DskipTests -B

# ── Stage 2: Run the JAR ───────────────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copy the built JAR from Stage 1
COPY --from=builder /app/target/*.jar app.jar

# Railway sets PORT env var automatically
EXPOSE 8080

# Use Railway's PORT if set, otherwise default to 8080
ENTRYPOINT ["java", "-jar", "-Dserver.port=${PORT:8080}", "app.jar"]
