# 🐾 ARKAIV PETS - Sistema de Gestión de Mascotas

**Convertimos el amor en prevención**

Sistema completo para gestionar el historial médico, recordatorios y emergencias de tus mascotas.

---

## 📋 Tabla de Contenidos

- [Requisitos Previos](#requisitos-previos)
- [Instalación y Configuración](#instalación-y-configuración)
- [Ejecutar el Proyecto](#ejecutar-el-proyecto)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Funcionalidades Implementadas](#funcionalidades-implementadas)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Troubleshooting](#troubleshooting)

---

## 🔧 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Python 3.9+** ([Descargar](https://www.python.org/downloads/))
- **Node.js 14+** y **npm** ([Descargar](https://nodejs.org/))
- **Git** ([Descargar](https://git-scm.com/))

### Verificar instalaciones:

```bash
python3 --version
node --version
npm --version
git --version
```

---

## 🚀 Instalación y Configuración

### 1. Clonar el Repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd "Arkaiv Pets/V1_Front"
```

### 2. Configurar el Backend (Django)

```bash
# Navegar a la carpeta backend
cd backend

# Crear entorno virtual
python3 -m venv venv

# Activar entorno virtual
# En macOS/Linux:
source venv/bin/activate
# En Windows:
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Aplicar migraciones
python manage.py migrate

# Crear superusuario (opcional)
python manage.py createsuperuser

# Volver a la raíz del proyecto
cd ..
```

### 3. Configurar el Frontend (React)

```bash
# Instalar dependencias de Node
npm install
```

---

## ▶️ Ejecutar el Proyecto

Tienes dos opciones para ejecutar el proyecto:

### Opción 1: Modo Desarrollo (Recomendado para desarrollo)

**Frontend y Backend en puertos separados:**

```bash
# Terminal 1 - Backend (Puerto 8000)
cd backend
source venv/bin/activate  # o venv\Scripts\activate en Windows
python manage.py runserver

# Terminal 2 - Frontend (Puerto 3000)
npm start
```

**Acceder a:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api
- Admin Django: http://localhost:8000/admin

### Opción 2: Modo Producción (Todo en un puerto)

**Frontend y Backend unificados en el puerto 8000:**

```bash
# Compilar frontend y servir con Django
./dev.sh prod

# O manualmente:
npm run build:prod
cd backend
source venv/bin/activate
python manage.py runserver
```

**Acceder a:** http://localhost:8000

---

## 📁 Estructura del Proyecto

```
V1_Front/
├── backend/                    # Django Backend
│   ├── arkaiv_pets/           # Configuración del proyecto
│   │   ├── settings.py        # Configuración principal
│   │   ├── urls.py            # URLs principales
│   │   └── csrf_middleware.py # Middleware personalizado
│   ├── pets/                  # App principal
│   │   ├── models.py          # Modelos de BD
│   │   ├── views.py           # Vistas de API
│   │   ├── views_auth.py      # Autenticación
│   │   ├── serializers.py     # Serializadores REST
│   │   └── urls.py            # URLs de la app
│   ├── static/                # Archivos estáticos compilados
│   ├── manage.py              # CLI de Django
│   └── requirements.txt       # Dependencias Python
├── src/                       # React Frontend
│   ├── components/            # Componentes React
│   │   ├── Login.js          # Autenticación
│   │   ├── OwnerDashboard.js # Dashboard principal
│   │   ├── PetProfileView.js # Perfil de mascota
│   │   ├── DataManager.js    # Gestión de estado
│   │   └── ...               # Modales y componentes
│   ├── services/             # Servicios (API calls)
│   ├── App.js                # Componente raíz
│   ├── index.js              # Entry point
│   └── index.css             # Estilos globales
├── public/                   # Archivos públicos
├── package.json              # Dependencias Node
├── dev.sh                    # Script de inicio
└── README.md                 # Este archivo
```

---

## ✨ Funcionalidades Implementadas

### 🔐 Autenticación
- ✅ Registro de usuarios (dueños y veterinarios)
- ✅ Login con email y contraseña
- ✅ Gestión de sesiones con tokens
- ✅ Persistencia de sesión

### 🐕 Gestión de Mascotas
- ✅ Registro de mascotas con información completa
- ✅ Edición y eliminación de mascotas
- ✅ Filtrado por usuario autenticado
- ✅ Visualización de perfil completo

### 🏥 Información General
- ✅ Agregar veterinario principal y secundarios
- ✅ Información de alimentación (tipo, marca, frecuencia)
- ✅ Registro de alergias con severidad
- ✅ Edición y eliminación de información

### 💉 Historial Médico
- ✅ Registro de vacunas con refuerzos
- ✅ Control de desparasitación
- ✅ Consultas médicas completas
- ✅ Seguimiento de tratamientos
- ✅ Registro de costos

### 📅 Recordatorios Automáticos
- ✅ Refuerzos de vacunas programados
- ✅ Próximas desparasitaciones (auto +3 meses)
- ✅ Citas de seguimiento
- ✅ Vista compacta (4 más próximos)
- ✅ Calendario completo mensual
- ✅ Colores por urgencia (urgente/advertencia/normal)

### 🆘 Emergencia
- ✅ Contactos de emergencia (principal y secundarios)
- ✅ Generación de QR de emergencia
- ✅ QR imprimible con información vital
- ✅ Descarga de QR en PNG

### 🎨 Diseño
- ✅ Interfaz moderna y responsive
- ✅ Sistema de colores consistente
- ✅ Animaciones y transiciones suaves
- ✅ Optimizado para móvil

---

## 🛠️ Tecnologías Utilizadas

### Backend
- **Django 4.2+** - Framework web
- **Django REST Framework** - API REST
- **SQLite** - Base de datos (desarrollo)
- **Token Authentication** - Autenticación

### Frontend
- **React 18** - Biblioteca UI
- **React Router** - Navegación
- **Context API** - Gestión de estado
- **CSS Variables** - Sistema de diseño
- **Fetch API** - Llamadas al backend

### APIs Externas
- **QR Server API** - Generación de códigos QR

---

## 🧪 Datos de Prueba

### Crear un Usuario de Prueba

**Opción 1: Desde la interfaz**
1. Ir a http://localhost:8000 (o :3000)
2. Click en "Registrarse como Dueño"
3. Llenar el formulario
4. Iniciar sesión

**Opción 2: Desde Django Admin**
1. Ir a http://localhost:8000/admin
2. Login con superusuario
3. Crear usuario en "Users"

### Probar Funcionalidades

1. **Registrar una mascota**
   - Dashboard → "➕ Registrar mi mascota"
   - Llenar información básica

2. **Completar perfil**
   - Click en la mascota → "Completar perfil"
   - Agregar veterinario, alimentación, alergias

3. **Registrar eventos médicos**
   - Desde dashboard: "📝 Agregar Evento Médico"
   - O desde perfil: Tab "Historial Médico"

4. **Ver recordatorios**
   - Dashboard: Sección superior muestra 4 próximos
   - Click "📅 Ver Calendario Completo" para vista mensual

5. **Generar QR de emergencia**
   - Perfil de mascota → Tab "🆘 Emergencia"
   - Agregar contacto de emergencia
   - Click "🔲 Generar QR de Emergencia"

---

## 🐛 Troubleshooting

### Error: `EMFILE: too many open files`

**macOS/Linux:**
```bash
ulimit -n 10240
```

**Windows:**
- Reiniciar el servicio de desarrollo
- Cerrar aplicaciones innecesarias

### Error: `Port 8000 already in use`

```bash
# Encontrar proceso
lsof -ti:8000

# Matar proceso
kill -9 $(lsof -ti:8000)

# O usar el script
pkill -f "python manage.py runserver"
```

### Error: `No module named 'rest_framework'`

```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
```

### Error: `npm: command not found`

Instalar Node.js desde: https://nodejs.org/

### Base de datos corrupta o errores de migración

```bash
cd backend
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

### Frontend no muestra datos

1. Verificar que el backend esté corriendo
2. Verificar en navegador: http://localhost:8000/api/pets/
3. Verificar token en localStorage (DevTools → Application → Local Storage)
4. Limpiar localStorage y volver a hacer login

### Cambios en CSS no se reflejan

```bash
# Modo desarrollo
Ctrl + Shift + R (hard refresh)

# Modo producción
npm run build:prod
cd backend
python manage.py collectstatic --noinput
```

---

## 📝 Variables de Entorno

### Backend (opcional)

Crear `backend/.env`:

```env
DEBUG=True
SECRET_KEY=tu-secret-key-aqui
ALLOWED_HOSTS=localhost,127.0.0.1
```

### Frontend

Crear `.env`:

```env
REACT_APP_API_URL=http://localhost:8000
```

---

## 🚀 Despliegue

### Preparar para Producción

```bash
# 1. Compilar frontend
npm run build:prod

# 2. Recolectar archivos estáticos
cd backend
python manage.py collectstatic --noinput

# 3. Configurar settings.py
DEBUG = False
ALLOWED_HOSTS = ['tu-dominio.com']

# 4. Usar base de datos PostgreSQL (recomendado)
# 5. Configurar servidor web (Nginx + Gunicorn)
```

---

## 📧 Contacto y Soporte

- **Proyecto:** Arkaiv Pets
- **Versión:** 1.0 MVP
- **Última actualización:** Octubre 2025

---

## 📄 Licencia

Este proyecto es privado y confidencial.

---

## 🎯 Roadmap Futuro

- [ ] Notificaciones push para recordatorios
- [ ] Integración con clínicas veterinarias
- [ ] Compartir historial médico con veterinarios
- [ ] Exportar historial en PDF
- [ ] Múltiples idiomas
- [ ] App móvil (React Native)
- [ ] Integración con wearables para mascotas
- [ ] Base de datos de veterinarios verificados
- [ ] Marketplace de productos para mascotas

---

**¡Gracias por usar Arkaiv Pets! 🐾**

*Convertimos el amor en prevención*
