# Backend Biblioteca App

API REST desarrollada con FastAPI para gestionar una biblioteca digital.

## Tecnologías Utilizadas

- FastAPI: Framework web moderno y rápido para construir APIs con Python
- SQLite: Base de datos ligera y autocontenida
- Pydantic: Validación de datos y serialización
- Uvicorn: Servidor ASGI de alto rendimiento

## Requisitos Previos

- Python 3.8 o superior
- pip (gestor de paquetes de Python)

## Instalación

1. Crear un entorno virtual:
```powershell
python -m venv venv
.\venv\Scripts\Activate
```

2. Instalar las dependencias:
```powershell
pip install -r requirements.txt
```

## Ejecución

Para iniciar el servidor de desarrollo:
```powershell
uvicorn main:app --reload --port 8000
```

El servidor estará disponible en:
- API: http://localhost:8000
- Documentación Swagger: http://localhost:8000/docs
- Documentación ReDoc: http://localhost:8000/redoc

## Estructura del Proyecto

```
backend/
├── main.py           # Punto de entrada y definición de la API
├── requirements.txt  # Dependencias del proyecto
└── __pycache__/     # Archivos de caché de Python
```

## Características

- API RESTful con FastAPI
- Documentación automática con Swagger/OpenAPI
- Soporte CORS habilitado
- Validación de datos con Pydantic
- Base de datos SQLite

## Endpoints

La documentación detallada de los endpoints está disponible en la ruta `/docs` cuando el servidor está en ejecución.

## Notas de Desarrollo

- El servidor se ejecuta en el puerto 8000 por defecto
- La API tiene CORS habilitado para permitir peticiones desde cualquier origen
- Se recomienda usar el entorno virtual para manejar las dependencias
- Los cambios en el código se recargan automáticamente en modo desarrollo

## Solución de Problemas

1. Si el puerto 8000 está ocupado, puede usar un puerto diferente:
```powershell
uvicorn main:app --reload --port <puerto_alternativo>
```

2. Si hay problemas con las dependencias:
```powershell
pip install --upgrade -r requirements.txt
```
