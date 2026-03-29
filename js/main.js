// Clase que representa un libro dentro del sistema
class Libro {
    constructor(id, titulo, autor, genero) {
        this.id = id;
        this.titulo = titulo;
        this.autor = autor;
        this.genero = genero;
        this.prestado = false;
        this.cliente = null;
    }
}

// Obtiene los libros almacenados en localStorage
function obtenerLibros() {
    return JSON.parse(localStorage.getItem("biblioteca")) || [];
}

// Guarda el array de libros en localStorage
function guardarLibros(libros) {
    localStorage.setItem("biblioteca", JSON.stringify(libros));
}

// Verifica si un texto contiene números
function contieneNumeros(texto) {
    return /\d/.test(texto);
}

// Inicializa la biblioteca desde un JSON si no hay datos cargados
async function inicializarLibros() {
    if (!localStorage.getItem("biblioteca")) {
        try {
            const res = await fetch("../data/libros.json");
            const data = await res.json();

            guardarLibros(data);
        } catch (error) {
            console.log("Error al cargar libros");
        }
    }
}
// Agrega un nuevo libro validando que no esté repetido
function agregarLibro(libro) {
    const libros = obtenerLibros();

    const existe = libros.some(l =>
        l.titulo.toLowerCase() === libro.titulo.toLowerCase()
    );

    if (existe) {
        throw new Error("El libro ya existe");
    }

    libros.push(libro);
    guardarLibros(libros);

    return "Libro agregado correctamente";
}

// Renderiza la lista de libros en pantalla
function renderizarLibros() {
    const lista = document.getElementById("listaLibros");
    if (!lista) return;

    const libros = obtenerLibros();
    lista.innerHTML = "";

    libros.forEach(libro => {
        const item = document.createElement("div");
        item.className = "border p-2 mb-2";

        item.textContent = `${libro.titulo} - ${libro.autor} (${libro.genero})`;

        lista.appendChild(item);
    });
}

// Manejo del formulario de alta de libros
const form = document.getElementById("formLibro");

if (form) {
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const titulo = document.getElementById("titulo").value.trim();
        const autor = document.getElementById("autor").value.trim();
        const genero = document.getElementById("genero").value.trim();

        try {
            // Validación básica de campos
            if (!titulo || !autor || !genero) {
                throw new Error("Todos los campos son obligatorios");
            }

            if (contieneNumeros(autor) || contieneNumeros(genero)) {
                throw new Error("Género o autor inválido");
            }

            const nuevoLibro = new Libro(
                Date.now(),
                titulo,
                autor,
                genero
            );

            const mensaje = agregarLibro(nuevoLibro);

            Swal.fire({
                icon: "success",
                text: mensaje
            });

            form.reset();
            renderizarLibros();

        } catch (error) {
            Swal.fire({
                icon: "error",
                text: error.message
            });
        }
    });
}

// Inicialización general

inicializarLibros();
renderizarLibros();
