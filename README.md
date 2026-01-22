# 🛒 MercadoLibre - Sistema de Verificación de Checkout

Sistema de verificación de datos de usuario antes de completar el checkout.

---

## 🚀 Inicio Rápido

### 1. Requisitos
- Node.js >= 18.0.0 (probado con v22.22.0)
- npm >= 9.0.0

### 2. Instalación

```bash
# Instalar dependencias
npm install
```

### 3. Configuración

Crea el archivo `.env` en la raíz del proyecto:

```bash
# Frontend
VITE_API_URL=http://localhost:3001/api
VITE_USER_TOKEN=demo-user-token-123456

# Backend
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
USER_TOKEN=demo-user-token-123456
```

⚠️ **IMPORTANTE:** 
- Las variables de frontend DEBEN empezar con `VITE_`
- Los tokens deben ser idénticos

### 4. Ejecutar

```bash
# Ejecutar frontend + backend
npm run dev:all
```

La aplicación estará disponible en:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001

---

## 📝 Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev:all` | Ejecuta frontend y backend simultáneamente |
| `npm run dev` | Solo frontend (puerto 3000) |
| `npm run dev:server` | Solo backend (puerto 3001) |
| `npm test` | Ejecutar tests |
| `npm run build` | Compilar para producción |

---

## 🐛 Problemas Comunes

### Variables .env no se cargan
```bash
# Verifica que .env existe y tiene el formato correcto
cat .env

# Reinicia completamente (Ctrl + C)
npm run dev:all
```

### Puerto en uso
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID  /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Error de instalación
```bash
# Limpiar e reinstalar
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Tecnologías

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Express + TypeScript
- **Testing**: Vitest + Testing Library

---

**¡Listo para usar!** 🎉