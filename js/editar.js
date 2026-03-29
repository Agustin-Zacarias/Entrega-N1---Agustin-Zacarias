// Obtiene libros
function obtenerLibros() {
    return JSON.parse(localStorage.getItem("biblioteca")) || [];
}

// Guarda libros
function guardarLibros(libros) {
    localStorage.setItem("biblioteca", JSON.stringify(libros));
}

// Busca libros
function buscarLibros(titulo) {
    const libros = obtenerLibros();

    return libros.filter(l =>
        l.titulo.toLowerCase().includes(titulo.toLowerCase())
    );
}

// Limpia el formulario
function limpiarFormulario() {
    document.getElementById("editarId").value = "";
    document.getElementById("editarTitulo").value = "";
    document.getElementById("editarAutor").value = "";
    document.getElementById("editarGenero").value = "";
}

// Limpia resultados de búsqueda
function limpiarBusqueda() {
    const cont = document.getElementById("resultadosEditar");
    if (cont) cont.innerHTML = "";

    // limpia input de búsqueda
    const input = document.getElementById("tituloBuscar");
    if (input) input.value = "";
}

// Carga datos en el formulario
function cargarFormulario(libro) {
    document.getElementById("editarId").value = libro.id;
    document.getElementById("editarTitulo").value = libro.titulo;
    document.getElementById("editarAutor").value = libro.autor;
    document.getElementById("editarGenero").value = libro.genero;
}

// Editar libro
function editarLibro(id, datos) {
    const libros = obtenerLibros();

    const libro = libros.find(l => l.id == id);

    if (!libro) throw new Error("Libro no encontrado");

    libro.titulo = datos.titulo;
    libro.autor = datos.autor;
    libro.genero = datos.genero;

    guardarLibros(libros);

    return "Libro actualizado correctamente";
}

// Async editar
function editarLibroAsync(id, datos) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const msg = editarLibro(id, datos);
                resolve(msg);
            } catch (e) {
                reject(e);
            }
        }, 200);
    });
}

// Eliminar libro
function eliminarLibro(id) {
    const libros = obtenerLibros();

    const nuevo = libros.filter(l => l.id != id);

    if (libros.length === nuevo.length) {
        throw new Error("No se pudo eliminar");
    }

    guardarLibros(nuevo);

    return "Libro eliminado correctamente";
}

// Async eliminar
function eliminarLibroAsync(id) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const msg = eliminarLibro(id);
                resolve(msg);
            } catch (e) {
                reject(e);
            }
        }, 200);
    });
}

// Confirmación antes de eliminar
function confirmarEliminacion(id, callback) {
    Swal.fire({
        title: "¿Eliminar libro?",
        text: "Esta acción no se puede deshacer",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar"
    }).then(result => {
        if (result.isConfirmed) {
            callback();
        }
    });
}

// Render lista
function renderizarLibrosEditar() {
    const cont = document.getElementById("listaLibros");
    if (!cont) return;

    const libros = obtenerLibros();
    cont.innerHTML = "";

    libros.forEach(libro => {

        const item = document.createElement("div");
        item.className = "border p-2 mb-2 d-flex justify-content-between align-items-center flex-wrap";

        const texto = document.createElement("span");
        texto.style.flex = "1";

        let estado = libro.prestado ? " (Prestado)" : " (Disponible)";
        texto.textContent = `${libro.titulo} - ${libro.autor}${estado}`;

        const contBotones = document.createElement("div");
        contBotones.className = "d-flex gap-2 mt-2 mt-md-0";

        // Botón editar
        const btnEditar = document.createElement("button");
        btnEditar.textContent = "Editar";
        btnEditar.className = "btn btn-primary btn-sm";

        btnEditar.addEventListener("click", () => {
            cargarFormulario(libro);
        });

        // Botón eliminar
        const btnEliminar = document.createElement("button");
        btnEliminar.textContent = "Eliminar";
        btnEliminar.className = "btn btn-danger btn-sm";

        btnEliminar.addEventListener("click", () => {

            confirmarEliminacion(libro.id, () => {
                eliminarLibroAsync(libro.id)
                    .then(msg => {
                        Swal.fire({ icon: "success", text: msg });

                        renderizarLibrosEditar();
                        limpiarBusqueda(); // ← esto elimina la lista de búsqueda
                    })
                    .catch(e => {
                        Swal.fire({ icon: "error", text: e.message });
                    });
            });

        });

        contBotones.appendChild(btnEditar);
        contBotones.appendChild(btnEliminar);

        item.appendChild(texto);
        item.appendChild(contBotones);

        cont.appendChild(item);
    });
}

// Render búsqueda
function renderResultadosEditar(libros) {
    const cont = document.getElementById("resultadosEditar");
    cont.innerHTML = "";

    libros.forEach(libro => {

        const item = document.createElement("div");
        item.className = "border p-2 mb-2 d-flex justify-content-between align-items-center flex-wrap";

        const texto = document.createElement("span");
        texto.style.flex = "1";
        texto.textContent = `${libro.titulo} - ${libro.autor}`;

        const contBotones = document.createElement("div");
        contBotones.className = "d-flex gap-2 mt-2 mt-md-0";

        const btnEditar = document.createElement("button");
        btnEditar.textContent = "Editar";
        btnEditar.className = "btn btn-primary btn-sm";

        btnEditar.addEventListener("click", () => {
            cargarFormulario(libro);
        });

        const btnEliminar = document.createElement("button");
        btnEliminar.textContent = "Eliminar";
        btnEliminar.className = "btn btn-danger btn-sm";

        btnEliminar.addEventListener("click", () => {

            confirmarEliminacion(libro.id, () => {
                eliminarLibroAsync(libro.id)
                    .then(msg => {
                        Swal.fire({ icon: "success", text: msg });

                        renderizarLibrosEditar();
                        limpiarBusqueda(); // ← limpia todo correctamente
                    })
                    .catch(e => {
                        Swal.fire({ icon: "error", text: e.message });
                    });
            });

        });

        contBotones.appendChild(btnEditar);
        contBotones.appendChild(btnEliminar);

        item.appendChild(texto);
        item.appendChild(contBotones);

        cont.appendChild(item);
    });
}

// Evento buscar
setTimeout(() => {
    const btn = document.getElementById("btnBuscar");
    if (!btn) return;

    btn.addEventListener("click", () => {
        const titulo = document.getElementById("tituloBuscar").value.trim();

        if (!titulo) {
            Swal.fire({ icon: "error", text: "Ingrese un título" });
            return;
        }

        const resultados = buscarLibros(titulo);

        if (resultados.length === 0) {
            Swal.fire({ icon: "error", text: "No se encontraron libros" });
            return;
        }

        renderResultadosEditar(resultados);
    });

}, 100);

// Evento editar
setTimeout(() => {
    const form = document.getElementById("formEditar");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const id = document.getElementById("editarId").value;
        const titulo = document.getElementById("editarTitulo").value.trim();
        const autor = document.getElementById("editarAutor").value.trim();
        const genero = document.getElementById("editarGenero").value.trim();

        try {
            if (!titulo || !autor || !genero) {
                throw new Error("Todos los campos son obligatorios");
            }

            if (contieneNumeros(autor)) {
                throw new Error("El autor no puede contener números");
            }

            if (contieneNumeros(genero)) {
                throw new Error("El género no puede contener números");
            }

            const datos = { titulo, autor, genero };

            editarLibroAsync(id, datos)
                .then(msg => {
                    Swal.fire({ icon: "success", text: msg });

                    renderizarLibrosEditar();
                    limpiarFormulario();
                    limpiarBusqueda();
                })
                .catch(e => {
                    Swal.fire({ icon: "error", text: e.message });
                });

        } catch (error) {
            Swal.fire({ icon: "error", text: error.message });
        }
    });

}, 100);

// Render inicial
renderizarLibrosEditar();