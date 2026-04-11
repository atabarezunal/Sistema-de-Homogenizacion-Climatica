# 🌦️ Sistema de Homogenización Climática

Aplicación full-stack para el procesamiento, validación y homogenización de datos climáticos mediante interpolación, con almacenamiento en base de datos y visualización interactiva.

---

## 🚀 Tecnologías utilizadas

### 🔹 Frontend

* **React** – Librería para interfaces de usuario
* **Vite** – Herramienta de desarrollo rápida
* **Axios** – Cliente HTTP para consumir la API
* **Chart.js** – Visualización de datos

### 🔹 Backend

* **Node.js** – Entorno de ejecución
* **Express** – Framework para API REST
* **Mongoose** – ODM para MongoDB
* **Express Validator** – Validación de datos

### 🔹 Base de Datos

* **MongoDB** – Base de datos NoSQL

### 🔹 Infraestructura

* **Docker** – Contenedorización de la aplicación
* **Docker Compose** – Orquestación de servicios

---

## 📁 Estructura del proyecto

```
Sistema-de-Homogenizacion-Climatica/
│
├── backend/        # API REST (Node + Express)
├── frontend/       # Aplicación React (Vite)
├── docker-compose.yml
└── .env
```

---

## ⚙️ Instalación y ejecución

### 🔹 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd Sistema-de-Homogenizacion-Climatica
```

---

## 🐳 Ejecución con Docker (Recomendado)

### 🔹 2. Construir y levantar los contenedores

```bash
docker compose up --build
```

---

### 🔹 3. Acceder a la aplicación

* Frontend:

```
http://localhost:3000
```

* Backend API:

```
http://localhost:5000/api/homogenize
```

---

### 🔹 4. Detener contenedores

```bash
docker compose down
```

---

## 🧪 Ejecución sin Docker (modo desarrollo)

### 🔹 Backend

```bash
cd backend
npm install
npm run dev
```

---

### 🔹 Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# 🔐 Configuración de Variables de Entorno

El proyecto utiliza variables de entorno para gestionar la configuración en diferentes contextos. Se proporcionan archivos `.env.example` como base.

---

## 🐳 Opción A: Con Docker (Recomendado)

Docker orquesta automáticamente el stack completo (**Frontend**, **Backend** y **Base de Datos**). Solo necesitas un archivo en la raíz.

**Copia el archivo de ejemplo:**

```bash
cp .env.example .env
```

> Docker leerá este archivo para configurar todos los servicios automáticamente.

---

## 💻 Opción B: Desarrollo Local (Sin Docker)

Debes configurar cada módulo de forma independiente creando un archivo `.env` en sus respectivas carpetas.

### 1. Configurar Backend

Ve a la carpeta `backend/`, crea su `.env` y define:

```ini
PORT=5000
MONGODB_URI=mongodb://localhost:27017/climate_homogenization
NODE_ENV=development
```

### 2. Configurar Frontend

Ve a la carpeta `frontend/`, crea su `.env` y define:

```ini
VITE_API_URL=http://localhost:5000/api
```


## 🔄 Flujo de la aplicación

1. El usuario carga datos climáticos
2. El frontend envía los datos al backend
3. El backend procesa la información (homogenización)
4. Se almacenan los resultados en MongoDB
5. Se devuelven los datos procesados al frontend

---

## 📊 Funcionalidades principales

* 📥 Carga de datos climáticos
* 🔍 Validación de datos
* 📈 Interpolación y homogenización
* 💾 Persistencia en base de datos
* 📊 Visualización de resultados

---

## 👨‍💻 Autor

Desarrollado por Alejandro Tabarez Rodriguez

---

## 📄 Licencia

MIT
