# Frontend - Biblioteca App

Este es el frontend de la aplicación Biblioteca, una interfaz web simple desarrollada con HTML, CSS y JavaScript.

## Estructura

```
frontend/
├── index.html   # Página principal
├── styles.css   # Estilos de la aplicación
├── app.js       # Lógica de la aplicación
└── README.md    # Este archivo
```

## Ejecución

Hay dos formas de ejecutar el frontend:

1. Abriendo directamente el archivo `index.html` en un navegador web

2. Usando un servidor local (recomendado):
```powershell
python -m http.server 5500
```
Luego abra `http://localhost:5500` en su navegador.

## Configuración

- La URL del backend se puede configurar en `app.js`
- Por defecto, el frontend espera que el backend esté corriendo en `http://localhost:8000`

## Notas de Desarrollo

- Asegúrese de que el backend esté en ejecución antes de usar la aplicación
- La aplicación es compatible con los navegadores modernos (Chrome, Firefox, Edge)
- Para desarrollo, se recomienda usar el servidor local para evitar problemas de CORS
