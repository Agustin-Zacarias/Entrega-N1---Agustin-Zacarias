// Obtiene libros desde localStorage
function obtenerLibros() {
    return JSON.parse(localStorage.getItem("biblioteca")) || [];
}

// Guarda libros
function guardarLibros(libros) {
    localStorage.setItem("biblioteca", JSON.stringify(libros));
}

// Verifica si el DNI ya tiene un préstamo activo
function dniExiste(dni) {
    const libros = obtenerLibros();

    return libros.some(libro =>
        libro.prestado &&
        libro.cliente &&
        libro.cliente.dni === dni
    );
}

// Limpia los inputs del formulario de préstamo
function limpiarInputsPrestar() {
    document.getElementById("tituloPrestar").value = "";
    document.getElementById("clienteNombre").value = "";
    document.getElementById("clienteApellido").value = "";
    document.getElementById("clienteDni").value = "";
}

// Simula asincronía para prestar
function prestarLibroAsync(libro, cliente) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const libros = obtenerLibros();
                const l = libros.find(b => b.id === libro.id);

                if (!l) throw new Error("Libro no encontrado");
                if (l.prestado) throw new Error("El libro ya está prestado");

                l.prestado = true;
                l.cliente = cliente;

                guardarLibros(libros);

                resolve("Libro prestado correctamente");
            } catch (e) {
                reject(e);
            }
        }, 200);
    });
}

// Simula asincronía para devolver
function devolverLibroAsync(id) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                const libros = obtenerLibros();
                const l = libros.find(b => b.id === id);

                if (!l) throw new Error("Libro no encontrado");
                if (!l.prestado) throw new Error("El libro no está prestado");

                l.prestado = false;
                l.cliente = null;

                guardarLibros(libros);

                resolve("Libro devuelto correctamente");
            } catch (e) {
                reject(e);
            }
        }, 200);
    });
}

// Render resultados de búsqueda
function renderResultados(libros, cliente) {
    const cont = document.getElementById("listaResultados");
    cont.innerHTML = "";

    libros.forEach(libro => {

        const item = document.createElement("div");
        item.className = "border p-2 mb-2 d-flex justify-content-between align-items-center flex-wrap";

        const texto = document.createElement("span");
        texto.style.flex = "1";
        texto.textContent = `${libro.titulo} - ${libro.autor}`;

        const btn = document.createElement("button");
        btn.textContent = "Prestar";
        btn.className = "btn btn-success btn-sm mt-2 mt-md-0";

        btn.addEventListener("click", () => {
            prestarLibroAsync(libro, cliente)
                .then(msg => {
                    Swal.fire({ icon: "success", text: msg });

                    renderPrestados();
                    cont.innerHTML = "";

                    limpiarInputsPrestar();
                })
                .catch(e => {
                    Swal.fire({ icon: "error", text: e.message });
                });
        });

        item.appendChild(texto);
        item.appendChild(btn);

        cont.appendChild(item);
    });
}

// Render lista de libros prestados (CON BOTÓN DEVOLVER)
function renderPrestados() {
    const cont = document.getElementById("listaPrestados");
    cont.innerHTML = "";

    const libros = obtenerLibros().filter(l => l.prestado);

    libros.forEach(libro => {

        const item = document.createElement("div");
        item.className = "border p-2 mb-2 d-flex justify-content-between align-items-center flex-wrap";

        const texto = document.createElement("span");
        texto.style.flex = "1";
        texto.textContent = `${libro.titulo} - ${libro.cliente.nombre} ${libro.cliente.apellido} (DNI: ${libro.cliente.dni})`;

        const btn = document.createElement("button");
        btn.textContent = "Devolver";
        btn.className = "btn btn-warning btn-sm mt-2 mt-md-0";

        btn.addEventListener("click", () => {
            devolverLibroAsync(libro.id)
                .then(msg => {
                    Swal.fire({ icon: "success", text: msg });
                    renderPrestados();
                })
                .catch(e => {
                    Swal.fire({ icon: "error", text: e.message });
                });
        });

        item.appendChild(texto);
        item.appendChild(btn);

        cont.appendChild(item);
    });
}

// Evento prestar
setTimeout(() => {
    const form = document.getElementById("formPrestar");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const titulo = document.getElementById("tituloPrestar").value.trim();
        const nombre = document.getElementById("clienteNombre").value.trim();
        const apellido = document.getElementById("clienteApellido").value.trim();
        const dni = document.getElementById("clienteDni").value.trim();

        try {
            if (!titulo || !nombre || !apellido || !dni) {
                throw new Error("Todos los campos son obligatorios");
            }

            if (contieneNumeros(nombre)) {
                throw new Error("El nombre no puede contener números");
            }

            if (contieneNumeros(apellido)) {
                throw new Error("El apellido no puede contener números");
            }

            if (!/^\d+$/.test(dni)) {
                throw new Error("El DNI debe contener solo números");
            }

            if (dniExiste(dni)) {
                throw new Error("Ese DNI ya tiene un libro prestado");
            }

            const cliente = { nombre, apellido, dni };

            const libros = obtenerLibros().filter(l =>
                l.titulo.toLowerCase().includes(titulo.toLowerCase())
            );

            if (libros.length === 0) {
                throw new Error("No se encontraron libros");
            }

            renderResultados(libros, cliente);

        } catch (error) {
            Swal.fire({ icon: "error", text: error.message });
        }
    });

}, 100);

// Render inicial
renderPrestados();