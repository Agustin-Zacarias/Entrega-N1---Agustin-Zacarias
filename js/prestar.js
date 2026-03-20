// Busca libros disponibles por título
function buscarLibroAsync(titulo) {
    return new Promise((resolve) => {
        setTimeout(() => {

            titulo = titulo.trim().toLowerCase();

            // si está vacío, no devuelve nada
            if (!titulo) {
                resolve([]);
                return;
            }

            const resultados = biblioteca.filter(libro =>
                libro.titulo.toLowerCase().includes(titulo) &&
                !libro.prestado
            );

            resolve(resultados);

        }, 1000);
    });
}


// Muestra resultados en pantalla
function mostrarResultados(resultados) {

    const contenedor = document.getElementById("listaResultados");
    contenedor.innerHTML = "";

    if (resultados.length === 0) {
        contenedor.innerHTML = "<p>No se encontraron libros.</p>";
        return;
    }

    resultados.forEach(libro => {

        const item = document.createElement("div");

        item.innerHTML = `
            <p><strong>ID:</strong> ${libro.id}</p>
            <p><strong>Título:</strong> ${libro.titulo}</p>
            <p><strong>Autor:</strong> ${libro.autor}</p>
            <p><strong>Género:</strong> ${libro.genero}</p>
            <button class="btn btn-outline-primary btn-sm me-2" onclick="prestarLibro(${libro.id})">Prestar</button>
            <hr>
        `;

        contenedor.appendChild(item);

    });

}


// Maneja el submit de búsqueda
async function buscarLibro(event) {
    event.preventDefault();

    const titulo = document.getElementById("tituloPrestar").value.trim().toLowerCase();

    try {

        mostrarCargando("listaResultados");

        const resultados = await buscarLibroAsync(titulo);

        mostrarResultados(resultados);

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo buscar el libro'
        });

    }
}


// Simula préstamo
function prestarLibroAsync(id, cliente) {
    return new Promise((resolve, reject) => {

        setTimeout(() => {

            const libro = biblioteca.find(libro => libro.id === id);

            if (!cliente) {
                reject("Debe ingresar el nombre del cliente.");
                return;
            }

            if (!libro) {
                reject("Libro no encontrado");
                return;
            }

            if (libro.prestado) {
                reject("El libro ya está prestado");
                return;
            }

            libro.prestado = true;
            libro.cliente = cliente;

            guardarEnStorage();

            resolve("Libro prestado correctamente");

        }, 1000);
    });
}


// Ejecuta el préstamo
async function prestarLibro(id) {

    const cliente = document.getElementById("cliente").value.trim();

    try {

        const mensaje = await prestarLibroAsync(id, cliente);

        Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: mensaje
        });

        listarPrestados();

        // limpia inputs y resultados
        document.getElementById("tituloPrestar").value = "";
        document.getElementById("cliente").value = "";
        document.getElementById("listaResultados").innerHTML = "";

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error
        });

    }
}


// Lista libros prestados
function listarPrestados() {
    const contenedor = document.getElementById("listaPrestados");

    if (!contenedor) return;

    const prestados = biblioteca.filter(libro => libro.prestado);

    contenedor.innerHTML = "";

    prestados.forEach(libro => {
        const item = document.createElement("div");

        item.innerHTML = `
            <p><strong>ID:</strong> ${libro.id}</p>
            <p><strong>Título:</strong> ${libro.titulo}</p>
            <p><strong>Autor:</strong> ${libro.autor}</p>
            <p><strong>Género:</strong> ${libro.genero}</p>
            <p><strong>Cliente:</strong> ${libro.cliente}</p>

            <button class="btn btn-outline-danger btn-sm"
            onclick="devolverLibro(${libro.id})">
            Devolver
            </button>

            <hr>
        `;

        contenedor.appendChild(item);
    });
}


// Evento del form de prestar
const formPrestar = document.getElementById("formPrestar");

if (formPrestar) {
    formPrestar.addEventListener("submit", buscarLibro);
}


// Busca libros para devolver
function buscarLibroDevolverAsync(titulo) {
    return new Promise((resolve) => {

        setTimeout(() => {

            const resultados = biblioteca.filter(libro =>
                libro.titulo.toLowerCase().includes(titulo)
            );

            resolve(resultados);

        }, 1000);
    });
}


// Maneja búsqueda de devolución
async function buscarLibroDevolver(event) {
    event.preventDefault();

    const titulo = document.getElementById("tituloDevolver").value.trim().toLowerCase();

    // si está vacío, no muestra nada
    if (!titulo) {
        document.getElementById("listaDevolver").innerHTML = "";
        return;
    }

    try {

        mostrarCargando("listaDevolver");

        const resultados = await buscarLibroDevolverAsync(titulo);

        mostrarResultadosDevolver(resultados);

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo buscar el libro'
        });

    }
}


// Simula devolución
function devolverLibroAsync(id) {
    return new Promise((resolve, reject) => {

        setTimeout(() => {

            const libro = biblioteca.find(libro => libro.id === id);

            if (!libro) {
                reject("Libro no encontrado");
                return;
            }

            if (!libro.prestado) {
                reject("El libro ya está disponible");
                return;
            }

            libro.prestado = false;
            libro.cliente = null;

            guardarEnStorage();

            resolve("Libro devuelto correctamente");

        }, 1000);
    });
}


// Ejecuta devolución
async function devolverLibro(id) {

    try {

        mostrarCargando("listaDevolver");

        const mensaje = await devolverLibroAsync(id);

        Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: mensaje
        });

        listarPrestados();

        // limpia UI
        document.getElementById("tituloDevolver").value = "";
        document.getElementById("listaDevolver").innerHTML = "";

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error
        });

    }
}


// Muestra resultados de devolución
function mostrarResultadosDevolver(resultados) {

    const contenedor = document.getElementById("listaDevolver");
    contenedor.innerHTML = "";

    const prestados = resultados.filter(libro => libro.prestado);

    if (prestados.length === 0) {
        contenedor.innerHTML = "<p>No se encontraron libros.</p>";
        return;
    }

    prestados.forEach(libro => {

        const item = document.createElement("div");

        item.innerHTML = `
            <p><strong>ID:</strong> ${libro.id}</p>
            <p><strong>Título:</strong> ${libro.titulo}</p>
            <p><strong>Autor:</strong> ${libro.autor}</p>
            <p><strong>Género:</strong> ${libro.genero}</p>
            <p><strong>Cliente:</strong> ${libro.cliente}</p>

            <button class="btn btn-outline-primary btn-sm me-2"
                onclick="devolverLibro(${libro.id})">
                Devolver
            </button>

            <hr>
        `;

        contenedor.appendChild(item);
    });
}


// Evento del form de devolver
const formDevolver = document.getElementById("formDevolver");

if (formDevolver) {
    formDevolver.addEventListener("submit", buscarLibroDevolver);
}


// carga inicial
listarPrestados();