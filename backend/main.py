from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import sqlite3
import json
#se crea la app de FastAPI
app = FastAPI()

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Modelos Pydantic
#Se define el modelo de datos para Autor, Libro y Prestamo
class Autor(BaseModel):
    id: Optional[int] = None
    nombre: str
    nacionalidad: str
    fecha_nacimiento: str

class Libro(BaseModel):
    id: Optional[int] = None
    titulo: str
    autor_id: int
    isbn: str
    año_publicacion: int
    disponible: bool = True

class Prestamo(BaseModel):
    id: Optional[int] = None
    libro_id: int
    nombre_usuario: str
    fecha_prestamo: str
    fecha_devolucion: Optional[str] = None
    devuelto: bool = False

# Funciones de base de datos
def get_db():
    conn = sqlite3.connect('biblioteca.db')
    conn.row_factory = sqlite3.Row #row factory para devolver filas como diccionarios
    return conn
# Inicialización de la base de datos
def init_db():
    conn = sqlite3.connect('biblioteca.db')
    cursor = conn.cursor()
    
    # Crear tablas
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS autores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            nacionalidad TEXT NOT NULL,
            fecha_nacimiento TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS libros (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            autor_id INTEGER NOT NULL,
            isbn TEXT NOT NULL UNIQUE,
            año_publicacion INTEGER NOT NULL,
            disponible BOOLEAN DEFAULT 1,
            FOREIGN KEY (autor_id) REFERENCES autores (id)
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS prestamos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            libro_id INTEGER NOT NULL,
            nombre_usuario TEXT NOT NULL,
            fecha_prestamo TEXT NOT NULL,
            fecha_devolucion TEXT,
            devuelto BOOLEAN DEFAULT 0,
            FOREIGN KEY (libro_id) REFERENCES libros (id)
        )
    ''')
    
    # Insertar datos de ejemplo
    cursor.execute("SELECT COUNT(*) FROM autores")
    if cursor.fetchone()[0] == 0:
        autores_data = [
            ('Gabriel García Márquez', 'Colombiano', '1927-03-06'),
            ('Jorge Luis Borges', 'Argentino', '1899-08-24'),
            ('Isabel Allende', 'Chilena', '1942-08-02'),
            ('Mario Vargas Llosa', 'Peruano', '1936-03-28'),
            ('Pablo Neruda', 'Chileno', '1904-07-12'),
            ('Julio Cortázar', 'Argentino', '1914-08-26'),
            ('Octavio Paz', 'Mexicano', '1914-03-31'),
            ('Carlos Fuentes', 'Mexicano', '1928-11-11'),
            ('Roberto Bolaño', 'Chileno', '1953-04-28'),
            ('Laura Esquivel', 'Mexicana', '1950-09-30'),
            ('Miguel de Cervantes', 'Español', '1547-09-29'),
            ('Federico García Lorca', 'Español', '1898-06-05')
        ]
        cursor.executemany('INSERT INTO autores (nombre, nacionalidad, fecha_nacimiento) VALUES (?, ?, ?)', autores_data)
        
        libros_data = [
            ('Cien años de soledad', 1, '978-0307474728', 1967, 1),
            ('El amor en los tiempos del cólera', 1, '978-0307389732', 1985, 1),
            ('Ficciones', 2, '978-0802130303', 1944, 1),
            ('El Aleph', 2, '978-8420633473', 1949, 1),
            ('La casa de los espíritus', 3, '978-1501117015', 1982, 1),
            ('La ciudad y los perros', 4, '978-8420412146', 1963, 1),
            ('Conversación en La Catedral', 4, '978-8420471358', 1969, 1),
            ('Veinte poemas de amor', 5, '978-8437604695', 1924, 1),
            ('Rayuela', 6, '978-8437604572', 1963, 1),
            ('Bestiario', 6, '978-8420471341', 1951, 1),
            ('El laberinto de la soledad', 7, '978-0802150424', 1950, 1),
            ('Como agua para chocolate', 10, '978-0385721233', 1989, 1),
            ('Don Quijote de la Mancha', 11, '978-8467033069', 1605, 1),
            ('Bodas de sangre', 12, '978-8437604541', 1933, 1)
        ]
        cursor.executemany('INSERT INTO libros (titulo, autor_id, isbn, año_publicacion, disponible) VALUES (?, ?, ?, ?, ?)', libros_data)
        
        prestamos_data = [
            (1, 'María González', '2024-10-15', '2024-10-29', 1),
            (3, 'Juan Pérez', '2024-10-20', '2024-11-03', 1),
            (5, 'Ana Martínez', '2024-10-25', None, 0),
            (7, 'Carlos López', '2024-10-28', None, 0),
            (9, 'Laura Fernández', '2024-11-01', None, 0),
            (2, 'Pedro Sánchez', '2024-09-10', '2024-09-24', 1),
            (4, 'Sofía Torres', '2024-09-15', '2024-09-29', 1),
            (6, 'Diego Ramírez', '2024-10-05', '2024-10-19', 1),
            (8, 'Valentina Ruiz', '2024-10-10', '2024-10-24', 1),
            (10, 'Mateo Silva', '2024-10-12', '2024-10-26', 1),
            (11, 'Camila Morales', '2024-10-18', None, 0),
            (12, 'Lucas Herrera', '2024-10-22', None, 0)
        ]
        cursor.executemany('INSERT INTO prestamos (libro_id, nombre_usuario, fecha_prestamo, fecha_devolucion, devuelto) VALUES (?, ?, ?, ?, ?)', prestamos_data)
    
    conn.commit()
    conn.close()

# Inicializar base de datos al iniciar
init_db()

# ENDPOINTS - AUTORES
@app.get("/autores")
def get_autores(): #lista todos los autores ordenados por nombre
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM autores ORDER BY nombre")
    autores = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return autores

@app.get("/autores/{autor_id}") #obtiene autor especifico xd
def get_autor(autor_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM autores WHERE id = ?", (autor_id,))
    autor = cursor.fetchone()
    conn.close()
    if autor is None:
        raise HTTPException(status_code=404, detail="Autor no encontrado")
    return dict(autor)

@app.post("/autores") #crea un nuevo autor
def create_autor(autor: Autor):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO autores (nombre, nacionalidad, fecha_nacimiento) VALUES (?, ?, ?)",
        (autor.nombre, autor.nacionalidad, autor.fecha_nacimiento)
    )
    conn.commit()
    autor_id = cursor.lastrowid
    conn.close()
    return {"id": autor_id, **autor.dict()}

@app.put("/autores/{autor_id}") #actualiza un autor existente
def update_autor(autor_id: int, autor: Autor):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE autores SET nombre = ?, nacionalidad = ?, fecha_nacimiento = ? WHERE id = ?",
        (autor.nombre, autor.nacionalidad, autor.fecha_nacimiento, autor_id)
    )
    conn.commit()
    conn.close()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Autor no encontrado")
    return {"id": autor_id, **autor.dict()}

@app.delete("/autores/{autor_id}") #elimina un autor
def delete_autor(autor_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM autores WHERE id = ?", (autor_id,))
    conn.commit()
    conn.close()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Autor no encontrado")
    return {"message": "Autor eliminado correctamente"}

# ENDPOINTS - LIBROS
@app.get("/libros") #lista todos los libros con el nombre del autor
def get_libros():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT l.*, a.nombre as autor_nombre 
        FROM libros l 
        JOIN autores a ON l.autor_id = a.id 
        ORDER BY l.titulo
    """)
    libros = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return libros

@app.get("/libros/{libro_id}") #obtiene un libro especifico con el nombre del autor
def get_libro(libro_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT l.*, a.nombre as autor_nombre 
        FROM libros l 
        JOIN autores a ON l.autor_id = a.id 
        WHERE l.id = ?
    """, (libro_id,))
    libro = cursor.fetchone()
    conn.close()
    if libro is None:
        raise HTTPException(status_code=404, detail="Libro no encontrado")
    return dict(libro)

@app.post("/libros") #crea un nuevo libro
def create_libro(libro: Libro):
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO libros (titulo, autor_id, isbn, año_publicacion, disponible) VALUES (?, ?, ?, ?, ?)",
            (libro.titulo, libro.autor_id, libro.isbn, libro.año_publicacion, libro.disponible)
        )
        conn.commit()
        libro_id = cursor.lastrowid
        conn.close()
        return {"id": libro_id, **libro.dict()}
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="El ISBN ya existe")

@app.put("/libros/{libro_id}") #actualiza un libro existente
def update_libro(libro_id: int, libro: Libro):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE libros SET titulo = ?, autor_id = ?, isbn = ?, año_publicacion = ?, disponible = ? WHERE id = ?",
        (libro.titulo, libro.autor_id, libro.isbn, libro.año_publicacion, libro.disponible, libro_id)
    )
    conn.commit()
    conn.close()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Libro no encontrado")
    return {"id": libro_id, **libro.dict()}

@app.delete("/libros/{libro_id}") #elimina un libro
def delete_libro(libro_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM libros WHERE id = ?", (libro_id,))
    conn.commit()
    conn.close()
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Libro no encontrado")
    return {"message": "Libro eliminado correctamente"}

# ENDPOINTS - PRÉSTAMOS
@app.get("/prestamos") #lista todos los préstamos con el título del libro y el nombre del autor
def get_prestamos():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT p.*, l.titulo as libro_titulo, a.nombre as autor_nombre
        FROM prestamos p
        JOIN libros l ON p.libro_id = l.id
        JOIN autores a ON l.autor_id = a.id
        ORDER BY p.fecha_prestamo DESC
    """)
    prestamos = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return prestamos

@app.post("/prestamos") #crea un nuevo préstamo
def create_prestamo(prestamo: Prestamo):
    conn = get_db()
    cursor = conn.cursor()
    
    # Verificar si el libro está disponible
    cursor.execute("SELECT disponible FROM libros WHERE id = ?", (prestamo.libro_id,))
    libro = cursor.fetchone()
    if not libro or not libro[0]:
        conn.close()
        raise HTTPException(status_code=400, detail="El libro no está disponible")
    
    # Crear préstamo
    cursor.execute(
        "INSERT INTO prestamos (libro_id, nombre_usuario, fecha_prestamo, fecha_devolucion, devuelto) VALUES (?, ?, ?, ?, ?)",
        (prestamo.libro_id, prestamo.nombre_usuario, prestamo.fecha_prestamo, prestamo.fecha_devolucion, prestamo.devuelto)
    )
    
    # Actualizar disponibilidad del libro
    cursor.execute("UPDATE libros SET disponible = 0 WHERE id = ?", (prestamo.libro_id,))
    
    conn.commit()
    prestamo_id = cursor.lastrowid
    conn.close()
    return {"id": prestamo_id, **prestamo.dict()}

@app.put("/prestamos/{prestamo_id}/devolver") #marca un préstamo como devuelto
def devolver_libro(prestamo_id: int):
    conn = get_db()
    cursor = conn.cursor()
    
    # Obtener el libro_id del préstamo
    cursor.execute("SELECT libro_id FROM prestamos WHERE id = ?", (prestamo_id,))
    prestamo = cursor.fetchone()
    if not prestamo:
        conn.close()
        raise HTTPException(status_code=404, detail="Préstamo no encontrado")
    
    libro_id = prestamo[0]
    fecha_actual = datetime.now().strftime("%Y-%m-%d")
    
    # Marcar como devuelto
    cursor.execute(
        "UPDATE prestamos SET devuelto = 1, fecha_devolucion = ? WHERE id = ?",
        (fecha_actual, prestamo_id)
    )
    
    # Actualizar disponibilidad del libro
    cursor.execute("UPDATE libros SET disponible = 1 WHERE id = ?", (libro_id,))
    
    conn.commit()
    conn.close()
    return {"message": "Libro devuelto correctamente"}

@app.delete("/prestamos/{prestamo_id}") #elimina un préstamo
def delete_prestamo(prestamo_id: int):
    conn = get_db()
    cursor = conn.cursor()
    
    # Obtener info del préstamo antes de eliminarlo
    cursor.execute("SELECT libro_id, devuelto FROM prestamos WHERE id = ?", (prestamo_id,))
    prestamo = cursor.fetchone()
    
    if not prestamo:
        conn.close()
        raise HTTPException(status_code=404, detail="Préstamo no encontrado")
    
    libro_id, devuelto = prestamo[0], prestamo[1]
    
    # Eliminar préstamo
    cursor.execute("DELETE FROM prestamos WHERE id = ?", (prestamo_id,))
    
    # Si no estaba devuelto, hacer el libro disponible
    if not devuelto:
        cursor.execute("UPDATE libros SET disponible = 1 WHERE id = ?", (libro_id,))
    
    conn.commit()
    conn.close()
    return {"message": "Préstamo eliminado correctamente"}

@app.get("/")
def root():
    return {"message": "API de Biblioteca - FastAPI + SQLite"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)