// Configuración de la API
const API_URL = 'http://localhost:8000';

// Variables globales
let autores = [];
let libros = [];
let prestamos = [];
let currentFilter = 'all';

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSearch();
    initFilterTabs();
    loadAllData();
    setDefaultDate();
});

// NAVEGACIÓN
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            
            // Actualizar enlaces activos
            navLinks.forEach(l => l.classList.remove('active')); 
            link.classList.add('active');
            
            // Mostrar sección
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            document.getElementById(`section-${section}`).classList.add('active');
        });
    });
}

// BÚSQUEDA
function initSearch() {
    const searchLibros = document.getElementById('searchLibros');
    const searchAutores = document.getElementById('searchAutores');
    
    searchLibros.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = libros.filter(libro => 
            libro.titulo.toLowerCase().includes(term) ||
            libro.autor_nombre.toLowerCase().includes(term) ||
            libro.isbn.toLowerCase().includes(term)
        );
        renderLibros(filtered);
    });
    
    searchAutores.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = autores.filter(autor => 
            autor.nombre.toLowerCase().includes(term) ||
            autor.nacionalidad.toLowerCase().includes(term)
        );
        renderAutores(filtered);
    });
}

// FILTROS DE PRÉSTAMOS
function initFilterTabs() {
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            filterPrestamos();
        });
    });
}

function filterPrestamos() {
    let filtered = prestamos;
    
    if (currentFilter === 'active') {
        filtered = prestamos.filter(p => !p.devuelto);
    } else if (currentFilter === 'returned') {
        filtered = prestamos.filter(p => p.devuelto);
    }
    
    renderPrestamos(filtered);
}

// CARGAR DATOS
async function loadAllData() {
    await Promise.all([
        loadAutores(),
        loadLibros(),
        loadPrestamos()
    ]);
    updateStats();
}

async function loadAutores() {
    try {
        const response = await fetch(`${API_URL}/autores`);
        autores = await response.json();
        renderAutores(autores);
        populateAutorSelects();
    } catch (error) {
        showToast('Error al cargar autores', 'error');
        console.error(error);
    }
}

async function loadLibros() {
    try {
        const response = await fetch(`${API_URL}/libros`);
        libros = await response.json();
        renderLibros(libros);
        populateLibroSelects();
    } catch (error) {
        showToast('Error al cargar libros', 'error');
        console.error(error);
    }
}

async function loadPrestamos() {
    try {
        const response = await fetch(`${API_URL}/prestamos`);
        prestamos = await response.json();
        filterPrestamos();
    } catch (error) {
        showToast('Error al cargar préstamos', 'error');
        console.error(error);
    }
}

// RENDERIZAR LIBROS
function renderLibros(data) {
    const tbody = document.getElementById('tablaLibros');
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No se encontraron libros</td></tr>';
        return;
    }
    
    tbody.innerHTML = data.map(libro => `
        <tr>
            <td>${libro.id}</td>
            <td><strong>${libro.titulo}</strong></td>
            <td>${libro.autor_nombre}</td>
            <td><code>${libro.isbn}</code></td>
            <td>${libro.año_publicacion}</td>
            <td>
                <span class="badge ${libro.disponible ? 'badge-success' : 'badge-danger'}">
                    <i class="fas ${libro.disponible ? 'fa-check' : 'fa-times'}"></i>
                    ${libro.disponible ? 'Disponible' : 'Prestado'}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editLibro(${libro.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteLibro(${libro.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// RENDERIZAR AUTORES
function renderAutores(data) {
    const grid = document.getElementById('autoresGrid');
    
    if (data.length === 0) {
        grid.innerHTML = '<div class="loading-card">No se encontraron autores</div>';
        return;
    }
    
    grid.innerHTML = data.map(autor => {
        const iniciales = autor.nombre.split(' ').map(n => n[0]).join('').substring(0, 2);
        const fecha = new Date(autor.fecha_nacimiento);
        const edad = new Date().getFullYear() - fecha.getFullYear();
        
        return `
            <div class="author-card">
                <div class="author-card-header">
                    <div class="author-avatar">${iniciales}</div>
                    <div>
                        <h3>${autor.nombre}</h3>
                    </div>
                </div>
                <div class="author-card-info">
                    <div>
                        <i class="fas fa-flag"></i>
                        <span>${autor.nacionalidad}</span>
                    </div>
                    <div>
                        <i class="fas fa-calendar"></i>
                        <span>${formatDate(autor.fecha_nacimiento)} (${edad} años)</span>
                    </div>
                </div>
                <div class="author-card-actions">
                    <button class="btn btn-sm btn-primary" onclick="editAutor(${autor.id})" style="flex: 1;">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteAutor(${autor.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// RENDERIZAR PRÉSTAMOS
function renderPrestamos(data) {
    const tbody = document.getElementById('tablaPrestamos');
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No se encontraron préstamos</td></tr>';
        return;
    }
    
    tbody.innerHTML = data.map(prestamo => `
        <tr>
            <td>${prestamo.id}</td>
            <td><strong>${prestamo.libro_titulo}</strong><br><small>${prestamo.autor_nombre}</small></td>
            <td>${prestamo.nombre_usuario}</td>
            <td>${formatDate(prestamo.fecha_prestamo)}</td>
            <td>${prestamo.fecha_devolucion ? formatDate(prestamo.fecha_devolucion) : '-'}</td>
            <td>
                <span class="badge ${prestamo.devuelto ? 'badge-success' : 'badge-warning'}">
                    ${prestamo.devuelto ? 'Devuelto' : 'Activo'}
                </span>
            </td>
            <td>
                ${!prestamo.devuelto ? `
                    <button class="btn btn-sm btn-success" onclick="devolverLibro(${prestamo.id})">
                        <i class="fas fa-undo"></i> Devolver
                    </button>
                ` : ''}
                <button class="btn btn-sm btn-danger" onclick="deletePrestamo(${prestamo.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// ESTADÍSTICAS
function updateStats() {
    document.getElementById('totalLibros').textContent = libros.length;
    document.getElementById('totalAutores').textContent = autores.length;
    document.getElementById('totalPrestamos').textContent = prestamos.filter(p => !p.devuelto).length;
}

// FORMS - LIBROS
document.getElementById('formLibro').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('libroId').value;
    const data = {
        titulo: document.getElementById('libroTitulo').value,
        autor_id: parseInt(document.getElementById('libroAutor').value),
        isbn: document.getElementById('libroISBN').value,
        año_publicacion: parseInt(document.getElementById('libroAño').value),
        disponible: document.getElementById('libroDisponible').checked
    };
    
    try {
        const url = id ? `${API_URL}/libros/${id}` : `${API_URL}/libros`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showToast(`Libro ${id ? 'actualizado' : 'creado'} correctamente`, 'success');
            closeModal('modalLibro');
            await loadLibros();
            updateStats();
        } else {
            const error = await response.json();
            showToast(error.detail || 'Error al guardar el libro', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
        console.error(error);
    }
});

// FORMS - AUTORES
document.getElementById('formAutor').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('autorId').value;
    const data = {
        nombre: document.getElementById('autorNombre').value,
        nacionalidad: document.getElementById('autorNacionalidad').value,
        fecha_nacimiento: document.getElementById('autorFecha').value
    };
    
    try {
        const url = id ? `${API_URL}/autores/${id}` : `${API_URL}/autores`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showToast(`Autor ${id ? 'actualizado' : 'creado'} correctamente`, 'success');
            closeModal('modalAutor');
            await loadAutores();
            updateStats();
        } else {
            showToast('Error al guardar el autor', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
        console.error(error);
    }
});

// FORMS - PRÉSTAMOS
document.getElementById('formPrestamo').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        libro_id: parseInt(document.getElementById('prestamoLibro').value),
        nombre_usuario: document.getElementById('prestamoUsuario').value,
        fecha_prestamo: document.getElementById('prestamoFecha').value,
        devuelto: false
    };
    
    try {
        const response = await fetch(`${API_URL}/prestamos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showToast('Préstamo registrado correctamente', 'success');
            closeModal('modalPrestamo');
            await loadPrestamos();
            await loadLibros();
            updateStats();
        } else {
            const error = await response.json();
            showToast(error.detail || 'Error al registrar el préstamo', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
        console.error(error);
    }
});

// EDITAR LIBRO
function editLibro(id) {
    const libro = libros.find(l => l.id === id);
    if (!libro) return;
    
    document.getElementById('libroId').value = libro.id;
    document.getElementById('libroTitulo').value = libro.titulo;
    document.getElementById('libroAutor').value = libro.autor_id;
    document.getElementById('libroISBN').value = libro.isbn;
    document.getElementById('libroAño').value = libro.año_publicacion;
    document.getElementById('libroDisponible').checked = libro.disponible;
    document.getElementById('tituloModalLibro').textContent = 'Editar Libro';
    
    openModal('modalLibro');
}

// ELIMINAR LIBRO
async function deleteLibro(id) {
    if (!confirm('¿Estás seguro de eliminar este libro?')) return;
    
    try {
        const response = await fetch(`${API_URL}/libros/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Libro eliminado correctamente', 'success');
            await loadLibros();
            updateStats();
        } else {
            showToast('Error al eliminar el libro', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
        console.error(error);
    }
}

// EDITAR AUTOR
function editAutor(id) {
    const autor = autores.find(a => a.id === id);
    if (!autor) return;
    
    document.getElementById('autorId').value = autor.id;
    document.getElementById('autorNombre').value = autor.nombre;
    document.getElementById('autorNacionalidad').value = autor.nacionalidad;
    document.getElementById('autorFecha').value = autor.fecha_nacimiento;
    document.getElementById('tituloModalAutor').textContent = 'Editar Autor';
    
    openModal('modalAutor');
}

// ELIMINAR AUTOR
async function deleteAutor(id) {
    if (!confirm('¿Estás seguro de eliminar este autor?')) return;
    
    try {
        const response = await fetch(`${API_URL}/autores/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Autor eliminado correctamente', 'success');
            await loadAutores();
            updateStats();
        } else {
            showToast('Error al eliminar el autor', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
        console.error(error);
    }
}

// DEVOLVER LIBRO
async function devolverLibro(id) {
    try {
        const response = await fetch(`${API_URL}/prestamos/${id}/devolver`, {
            method: 'PUT'
        });
        
        if (response.ok) {
            showToast('Libro devuelto correctamente', 'success');
            await loadPrestamos();
            await loadLibros();
            updateStats();
        } else {
            showToast('Error al devolver el libro', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
        console.error(error);
    }
}

// ELIMINAR PRÉSTAMO
async function deletePrestamo(id) {
    if (!confirm('¿Estás seguro de eliminar este préstamo?')) return;
    
    try {
        const response = await fetch(`${API_URL}/prestamos/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Préstamo eliminado correctamente', 'success');
            await loadPrestamos();
            await loadLibros();
            updateStats();
        } else {
            showToast('Error al eliminar el préstamo', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
        console.error(error);
    }
}

// POBLAR SELECTS
function populateAutorSelects() {
    const select = document.getElementById('libroAutor');
    select.innerHTML = '<option value="">Seleccione un autor...</option>';
    autores.forEach(autor => {
        select.innerHTML += `<option value="${autor.id}">${autor.nombre}</option>`;
    });
}

function populateLibroSelects() {
    const select = document.getElementById('prestamoLibro');
    select.innerHTML = '<option value="">Seleccione un libro...</option>';
    libros.filter(l => l.disponible).forEach(libro => {
        select.innerHTML += `<option value="${libro.id}">${libro.titulo} - ${libro.autor_nombre}</option>`;
    });
}

// MODALES
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
    
    // Reset form si es crear nuevo
    if (modalId === 'modalLibro' && !document.getElementById('libroId').value) {
        document.getElementById('formLibro').reset();
        document.getElementById('tituloModalLibro').textContent = 'Agregar Libro';
        document.getElementById('libroDisponible').checked = true;
    }
    if (modalId === 'modalAutor' && !document.getElementById('autorId').value) {
        document.getElementById('formAutor').reset();
        document.getElementById('tituloModalAutor').textContent = 'Agregar Autor';
    }
    if (modalId === 'modalPrestamo') {
        document.getElementById('formPrestamo').reset();
        setDefaultDate();
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
    
    // Limpiar IDs ocultos
    if (modalId === 'modalLibro') {
        document.getElementById('libroId').value = '';
    }
    if (modalId === 'modalAutor') {
        document.getElementById('autorId').value = '';
    }
}

// Cerrar modal al hacer click fuera
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal.id);
        }
    });
});

// UTILIDADES
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-AR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('prestamoFecha').value = today;
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}