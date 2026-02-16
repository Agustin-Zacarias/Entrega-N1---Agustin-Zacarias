// Función constructora para crear objetos Libro
function Libro(id, titulo, autor, prestado = false) {
  this.id = id;
  this.titulo = titulo;
  this.autor = autor;
  this.prestado = prestado;
}


// Inicializar biblioteca con datos de localStorage o con algunos libros por defecto
let biblioteca = JSON.parse(localStorage.getItem("biblioteca")) || [
  new Libro(1, "1984", "George Orwell"),
  new Libro(2, "El Hobbit", "Tolkien")
];


// Se recorre el array con map y se crean nuevos objetos Libro a partir de los datos almacenados en localStorage.
biblioteca = biblioteca.map(libro =>
  new Libro(libro.id, libro.titulo, libro.autor, libro.prestado)
);


// Se calcula el último ID de los libros, utilizando la propiedad length, la función map y la función math.max para hallar el ID más alto.
let ultimoId = biblioteca.length > 0
  ? Math.max(...biblioteca.map(libro => libro.id))
  : 0;

const contenedorDisponibles = document.getElementById("disponibles");
const contenedorPrestados = document.getElementById("prestados");
const form = document.getElementById("formLibro");
const inputTitulo = document.getElementById("titulo");
const inputAutor = document.getElementById("autor");


// Se guardan en localstorage los elementos del array biblioteca, convirtiéndolos a formato JSON.
function guardarEnStorage() {
  localStorage.setItem("biblioteca", JSON.stringify(biblioteca));
}


// Función de orden superior que recibe un array y una función como parámetros, y aplica esa función a cada elemento del array.
function procesarLibros(array, accion) {
  for (let libro of array) {
    accion(libro);
  }
}


// Funcion de orden superior que modifica un libro y guarda los cambios en localStorage.
function modificarLibro(libro, callback) {
  callback(libro);
  guardarEnStorage();
}


// Se renderizan los libros disponibles y prestados en sus respectivos contenedores, utilizando la función de orden superior procesarLibros para crear los elementos HTML correspondientes.
function renderizarLibros() {
  contenedorDisponibles.innerHTML = "";
  contenedorPrestados.innerHTML = "";

  const disponibles = biblioteca.filter(libro => !libro.prestado);
  const prestados = biblioteca.filter(libro => libro.prestado);

  procesarLibros(disponibles, (libro) => {
    const div = document.createElement("div");
    div.className = "libro";
    div.innerHTML = `
      <span><b>${libro.titulo}</b> - ${libro.autor}</span>
      <button data-id="${libro.id}">Prestar</button>
    `;
    contenedorDisponibles.appendChild(div);
  });

  procesarLibros(prestados, (libro) => {
    const div = document.createElement("div");
    div.className = "libro";
    div.innerHTML = `
      <span><b>${libro.titulo}</b> - ${libro.autor}</span>
      <button data-id="${libro.id}">Devolver</button>
    `;
    contenedorPrestados.appendChild(div);
  });
}


// Evento de click para prestar o devolver libros, utilizando delegación de eventos para manejar los botones dinámicamente creados.
document.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON" && e.target.dataset.id) {
    const id = parseInt(e.target.dataset.id);
    const libro = biblioteca.find(libro => libro.id === id);

    modificarLibro(libro, (libro) => {
      libro.prestado = !libro.prestado;
    });

    renderizarLibros();
  }
});


// Evento de submit para agregar nuevos libros a la biblioteca, creando un nuevo objeto Libro y guardándolo en el array y localStorage.
form.addEventListener("submit", (e) => {
  e.preventDefault();

  ultimoId++;

  const nuevoLibro = new Libro(
    ultimoId,
    inputTitulo.value,
    inputAutor.value,
    false
  );

  biblioteca.push(nuevoLibro);

  guardarEnStorage();
  form.reset();
  renderizarLibros();
});


// Se renderizan los libros al cargar la página, asegurando que se muestren los datos almacenados en localStorage.
document.addEventListener("DOMContentLoaded", renderizarLibros);
