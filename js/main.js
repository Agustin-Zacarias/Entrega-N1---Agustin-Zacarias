// Clase base para crear libros
class Libro {
    static contador = 0;

    constructor(titulo, autor, genero) {
        this.id = ++Libro.contador;
        this.titulo = titulo;
        this.autor = autor;
        this.genero = genero;
        this.prestado = false;
        this.cliente = null;
    }
}

let biblioteca = [];

// Ajusta el contador en base a los datos existentes
let ultimoId = biblioteca.length > 0
    ? Math.max(...biblioteca.map(libro => libro.id))
    : 0;

Libro.contador = ultimoId;


// Renderiza la lista en pantalla
function listarLibrosMain() {
    const contenedor = document.getElementById("listaLibros");

    if (!contenedor) return;

    contenedor.innerHTML = "";

    biblioteca.forEach(libro => {
        const item = document.createElement("div");

        item.innerHTML = `
            <p><strong>ID:</strong> ${libro.id}</p>
            <p><strong>Título:</strong> ${libro.titulo}</p>
            <p><strong>Autor:</strong> ${libro.autor}</p>
            <p><strong>Género:</strong> ${libro.genero}</p>
            <p><strong>Prestado:</strong> ${libro.prestado ? "Sí" : "No"}</p>
            <hr>
        `;

        contenedor.appendChild(item);
    });
}


// Carga datos desde storage o JSON si está vacío
async function inicializarBiblioteca() {

    const dataStorage = localStorage.getItem("biblioteca");

    if (dataStorage && JSON.parse(dataStorage).length > 0) {
        biblioteca = JSON.parse(dataStorage);
        console.log("Datos cargados desde localStorage");
    } else {
        try {
            const response = await fetch("../data/libros.json");
            const data = await response.json();

            biblioteca = data;
            guardarEnStorage();

            console.log("Datos cargados desde JSON");
        } catch (error) {
            console.error("Error al cargar JSON:", error);
        }
    }

    // recalcula el contador para que no repita IDs
    let ultimoId = biblioteca.length > 0
        ? Math.max(...biblioteca.map(libro => libro.id))
        : 0;

    Libro.contador = ultimoId;

    listarLibrosMain();
}


// Guarda en localStorage
function guardarEnStorage() {
    localStorage.setItem("biblioteca", JSON.stringify(biblioteca));
}


// Búsqueda simple por título
function buscarLibroPorNombre(nombre) {
    nombre = nombre.trim().toLowerCase();
    return biblioteca.find(libro => libro.titulo.toLowerCase().includes(nombre));
}


// Muestra mensaje de carga
function mostrarCargando(contenedorId) {
    const contenedor = document.getElementById(contenedorId);

    if (!contenedor) return;

    contenedor.innerHTML = "<p>Cargando...</p>";
}


// Valida si un texto tiene números
function contieneNumeros(texto) {
    return /\d/.test(texto);
}


// Simula guardado asincrónico
function guardarLibroAsync(libro) {
    return new Promise((resolve, reject) => {

        setTimeout(() => {

            if (!libro.titulo || !libro.autor || !libro.genero) {
                reject("Todos los campos son obligatorios");
                return;
            }

            biblioteca.push(libro);
            guardarEnStorage();

            resolve("Libro guardado correctamente");

        }, 1500);
    });
}


// Maneja el submit del formulario
function agregarLibro(event) {
    event.preventDefault();

    const titulo = document.getElementById("titulo").value.trim();
    const autor = document.getElementById("autor").value.trim();
    const genero = document.getElementById("genero").value.trim();

    if (contieneNumeros(autor) || contieneNumeros(genero)) {
        Swal.fire({
            icon: 'error',
            title: 'Datos inválidos',
            text: 'Autor y género no pueden contener números'
        });
        return;
    }

    const nuevoLibro = new Libro(titulo, autor, genero);

    try {

        mostrarCargando("listaLibros");

        guardarLibroAsync(nuevoLibro)
            .then(mensaje => {
                Swal.fire({
                    icon: 'success',
                    title: 'Libro agregado',
                    text: mensaje
                });
            })
            .catch(error => {
                console.error(error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error
                });
            })
            .finally(() => {
                listarLibrosMain();
            });

    } catch (error) {
        console.error(error);
        Swal.fire({
            icon: 'error',
            title: 'Error inesperado',
            text: 'Ocurrió un problema'
        });
    }
}


// Evento del formulario (si existe en la página)
const formLibro = document.getElementById("formLibro");

if (formLibro) {
    formLibro.addEventListener("submit", agregarLibro);
}



// Inicialización general
inicializarBiblioteca();