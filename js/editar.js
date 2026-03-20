function mostrarResultadosEditar(resultados) {

    const contenedor = document.getElementById("resultadosEditar");
    contenedor.innerHTML = "";

    resultados.forEach(libro => {

        const item = document.createElement("div");

        item.innerHTML = `
            <p><strong>ID:</strong> ${libro.id}</p>
            <p><strong>Título:</strong> ${libro.titulo}</p>
            <p><strong>Autor:</strong> ${libro.autor}</p>
            <p><strong>Género:</strong> ${libro.genero}</p>

            <button class="btn btn-outline-primary btn-sm me-2"
                onclick="cargarLibroEditar(${libro.id})">
                Editar
            </button>

            <button class="btn btn-outline-danger btn-sm"
                onclick="eliminarLibro(${libro.id})">
                Eliminar
            </button>

            <hr>
        `;

        contenedor.appendChild(item);
    });
}

function buscarLibroEditarAsync(titulo) {
    return new Promise((resolve) => {
        setTimeout(() => {

            titulo = titulo.trim().toLowerCase();

            // evita que busque si el input está vacío
            if (!titulo) {
                resolve([]);
                return;
            }

            const resultados = biblioteca.filter(libro =>
                libro.titulo?.toLowerCase().includes(titulo)
            );

            resolve(resultados);

        }, 1000);
    });
}

async function buscarLibroEditar() {

    const titulo = document.getElementById("tituloBuscar").value.toLowerCase().trim();

    try {

        mostrarCargando("resultadosEditar");

        const resultados = await buscarLibroEditarAsync(titulo);

        if (resultados.length === 0) {
            Swal.fire({
                icon: 'info',
                title: 'Sin resultados',
                text: 'No se encontraron libros'
            });
        }

        mostrarResultadosEditar(resultados);

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo buscar'
        });

    }
}

function eliminarLibroAsync(id) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {

            const existe = biblioteca.some(libro => libro.id === id);

            if (!existe) {
                reject("Libro no encontrado");
                return;
            }

            biblioteca = biblioteca.filter(libro => libro.id !== id);
            guardarEnStorage();

            resolve("Libro eliminado correctamente");

        }, 1000);
    });
}

async function eliminarLibro(id) {

    const confirmacion = await Swal.fire({
        title: '¿Eliminar libro?',
        text: 'Esta acción no se puede deshacer',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });

    if (!confirmacion.isConfirmed) return;

    try {

        mostrarCargando("listaLibros");

        const mensaje = await eliminarLibroAsync(id);

        await Swal.fire({
            icon: 'success',
            title: 'Eliminado',
            text: mensaje
        });

        listarLibrosEditar();

        // limpia resultados de búsqueda después de eliminar
        document.getElementById("resultadosEditar").innerHTML = "";
        document.getElementById("tituloBuscar").value = "";

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error
        });

    }
}

function editarLibroAsync(id, titulo, autor, genero, cliente) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {

            const libro = biblioteca.find(libro => libro.id === id);

            if (!libro) {
                reject("Libro no encontrado");
                listarLibrosEditar();
                return;
            }

            if (!titulo || !autor || !genero) {
                reject("Título, autor y género son obligatorios.");
                listarLibrosEditar();
                return;
            }

            if (libro.prestado && !cliente) {
                reject("El libro está prestado y requiere cliente.");
                listarLibrosEditar();
                return;
            }

            if (!libro.prestado && cliente) {
                reject("El libro no está prestado, no debe tener cliente.");
                listarLibrosEditar();
                return;
            }

            libro.titulo = titulo;
            libro.autor = autor;
            libro.genero = genero;
            libro.cliente = cliente;

            guardarEnStorage();

            resolve("Libro actualizado correctamente");

        }, 1000);
    });
}

function cargarLibroEditar(id) {

    const libro = biblioteca.find(libro => libro.id === id);

    if (!libro) return;

    document.getElementById("editarId").value = libro.id;
    document.getElementById("editarTitulo").value = libro.titulo;
    document.getElementById("editarAutor").value = libro.autor;
    document.getElementById("editarGenero").value = libro.genero;
    document.getElementById("editarCliente").value = libro.cliente || "";
}

const formBuscar = document.getElementById("formBuscarEditar");

if (formBuscar) {
    formBuscar.addEventListener("submit", function (e) {
        e.preventDefault();
        buscarLibroEditar();
    });
}

document.getElementById("formEditar").addEventListener("submit", async function (event) {

    event.preventDefault();

    const id = Number(document.getElementById("editarId").value);
    const titulo = document.getElementById("editarTitulo").value.trim();
    const autor = document.getElementById("editarAutor").value.trim();
    const genero = document.getElementById("editarGenero").value.trim();
    const cliente = document.getElementById("editarCliente").value.trim();

    // valida que no haya números en los campos de texto
    if (contieneNumeros(autor) || contieneNumeros(genero) || contieneNumeros(cliente)) {
        Swal.fire({
            icon: 'error',
            title: 'Datos inválidos',
            text: 'Autor, género y cliente no pueden contener números'
        });
        return;
    }

    try {

        mostrarCargando("listaLibros");

        const mensaje = await editarLibroAsync(id, titulo, autor, genero, cliente);

        await Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: mensaje
        });

        listarLibrosEditar();

        document.getElementById("resultadosEditar").innerHTML = "";
        document.getElementById("tituloBuscar").value = "";
        document.getElementById("formEditar").reset();

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error
        });

    }
});

function listarLibrosEditar() {
    const contenedor = document.getElementById("listaLibros");
    contenedor.innerHTML = "";

    biblioteca.forEach(libro => {
        const item = document.createElement("div");

        item.innerHTML = `
            <p><strong>ID:</strong> ${libro.id}</p>
            <p><strong>Título:</strong> ${libro.titulo}</p>
            <p><strong>Autor:</strong> ${libro.autor}</p>
            <p><strong>Género:</strong> ${libro.genero}</p>
            <p><strong>Estado:</strong> ${libro.prestado ? "Prestado a " + libro.cliente : "Disponible"
            }</p>

            <button class="btn btn-outline-primary btn-sm me-2"
                onclick="cargarLibroEditar(${libro.id})">
                Editar
            </button>

            <button class="btn btn-outline-danger btn-sm"
                onclick="eliminarLibro(${libro.id})">
                Eliminar
            </button>

            <hr>
        `;

        contenedor.appendChild(item);
    });
}

// carga inicial de la lista
listarLibrosEditar();

window.buscarLibroEditar = buscarLibroEditar;
window.cargarLibroEditar = cargarLibroEditar;
window.eliminarLibro = eliminarLibro;