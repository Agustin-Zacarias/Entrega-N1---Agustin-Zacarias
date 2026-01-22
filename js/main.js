//Funciones

const biblioteca = [];

function listarLibros() {
    if (biblioteca.length === 0) {
        alert("No hay libros en la biblioteca.");
        return;
    }
    for (const libro of biblioteca) {
        console.log(libro);
    }

    alert("La lista de libros es visible en la consola.");
}


function agregarLibro() {
    let titulo = prompt("Ingrese el título del libro:");
    biblioteca.push(titulo);
    alert("Libro agregado exitosamente.");
}

function eliminarLibro() {
    let titulo = prompt("Ingrese el título del libro a eliminar:");
    let indice = biblioteca.indexOf(titulo);
    if (indice !== -1) {
        if (confirm("¿Está seguro que desea eliminar el libro " + titulo + "?")) {
            biblioteca.splice(indice, 1);
            alert("Libro eliminado exitosamente.");
        }
    } else {
        alert("Libro no encontrado.");
    }
}



//Ejecución del programa

let opcion = 0;

while (opcion !== 4) {

    opcion = parseInt(prompt("Elige una opción: 1. Agregar libro | 2. Listar libros | 3. Eliminar libro | 4. Salir"));

    switch (opcion) {
        case 1:
            agregarLibro();
            break;
        case 2:
            listarLibros();
            break;
        case 3:
            eliminarLibro();
            break;
        case 4:
            alert("Saliendo del programa.");
            break;
        default:
            alert("Opción no válida.");
    }
}