// Variable global para almacenar todas las películas
let allMovies = [];

// Cargar los datos al iniciar la página
document.addEventListener("DOMContentLoaded", function () {
  fetch("https://japceibal.github.io/japflix_api/movies-data.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Error al cargar los datos");
      }
      return response.json();
    })
    .then((data) => {
      allMovies = data;
      console.log("Películas cargadas:", allMovies.length);
    })
    .catch((error) => {
      console.error("Error al cargar las películas:", error);
      mostrarError("Error al cargar los datos de películas");
    });

  // Agregar evento al botón de búsqueda
  document
    .getElementById("btnBuscar")
    .addEventListener("click", buscarPeliculas);

  // Permitir búsqueda con la tecla Enter
  document
    .getElementById("inputBuscar")
    .addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        buscarPeliculas();
      }
    });
});

// Función para buscar películas
function buscarPeliculas() {
  const searchTerm = document
    .getElementById("inputBuscar")
    .value.toLowerCase()
    .trim();
  const lista = document.getElementById("lista");

  // Limpiar resultados anteriores
  lista.innerHTML = "";

  if (allMovies.length === 0) {
    const li = document.createElement("li");
    li.className = "list-group-item bg-dark text-white text-center";
    li.textContent = "Cargando datos...";
    lista.appendChild(li);
    return;
  }

  // Filtrar películas
  const resultados = allMovies.filter((movie) => {
    return (
      (movie.title && movie.title.toLowerCase().includes(searchTerm)) ||
      (movie.genres &&
        movie.genres.some((genre) =>
          genre.name.toLowerCase().includes(searchTerm)
        )) ||
      (movie.tagline && movie.tagline.toLowerCase().includes(searchTerm)) ||
      (movie.overview && movie.overview.toLowerCase().includes(searchTerm))
    );
  });

  // ORDENAR: Primero las que empiezan con el término de búsqueda
  resultados.sort((a, b) => {
    const aEmpieza = a.title && a.title.toLowerCase().startsWith(searchTerm);
    const bEmpieza = b.title && b.title.toLowerCase().startsWith(searchTerm);

    if (aEmpieza && !bEmpieza) return -1; // A primero
    if (!aEmpieza && bEmpieza) return 1; // B primero
    return 0; // Misma prioridad
  });

  // Mostrar resultados
  if (resultados.length === 0) {
    const li = document.createElement("li");
    li.className = "list-group-item bg-dark text-white text-center";
    li.textContent = "No hay coincidencia con la búsqueda";
    lista.appendChild(li);
  } else {
    resultados.forEach((movie) => {
      const li = document.createElement("li");
      li.className = "list-group-item bg-dark text-white movie-item";

      li.innerHTML = `
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h5>${movie.title}</h5>
            <p class="mb-1 text-muted">${movie.tagline || "Sin tagline"}</p>
          </div>
          <div class="star-rating">
            ${generarEstrellas(movie.vote_average)}
            <span class="ms-1">${movie.vote_average.toFixed(1)}</span>
          </div>
        </div>
      `;

      li.addEventListener("click", () => mostrarDetalles(movie));
      lista.appendChild(li);
    });
  }
}

// Función para generar estrellas según la valoración
function generarEstrellas(voteAverage) {
  // Convertir la valoración de 0-10 a 0-5
  const rating = voteAverage / 2;
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;

  let starsHTML = "";

  // Estrellas llenas
  for (let i = 0; i < fullStars; i++) {
    starsHTML += '<i class="fa fa-star"></i>';
  }

  // Media estrella si corresponde
  if (halfStar) {
    starsHTML += '<i class="fa fa-star-half-o"></i>';
  }

  // Estrellas vacías
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
  for (let i = 0; i < emptyStars; i++) {
    starsHTML += '<i class="fa fa-star-o"></i>';
  }

  return starsHTML;
}

// Función para mostrar detalles de la película
function mostrarDetalles(movie) {
  const movieContent = document.getElementById("movieContent");
  const movieDetailsLabel = document.getElementById("movieDetailsLabel");

  // Actualizar título del offcanvas
  movieDetailsLabel.textContent = movie.title;

  // Crear contenido de detalles
  movieContent.innerHTML = `
    <div>
      <p><strong>Sinopsis:</strong> ${movie.overview || "No disponible"}</p>
      <div class="mb-3">
        <strong>Géneros:</strong>
        ${
          movie.genres && movie.genres.length > 0
            ? movie.genres
                .map(
                  (genre) =>
                    `<span class="badge bg-secondary genre-badge">${genre.name}</span>`
                )
                .join("")
            : "No disponible"
        }
      </div>
      
      <div class="dropdown">
        <button class="btn btn-outline-light dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-expanded="false">
          Más información
        </button>
        <ul class="dropdown-menu dropdown-menu-dark" aria-labelledby="dropdownMenuButton">
          <li><span class="dropdown-item-text">Año: ${
            movie.release_date
              ? new Date(movie.release_date).getFullYear()
              : "No disponible"
          }</span></li>
          <li><span class="dropdown-item-text">Duración: ${
            movie.runtime ? `${movie.runtime} minutos` : "No disponible"
          }</span></li>
          <li><span class="dropdown-item-text">Presupuesto: ${
            movie.budget ? `$${movie.budget.toLocaleString()}` : "No disponible"
          }</span></li>
          <li><span class="dropdown-item-text">Ganancias: ${
            movie.revenue
              ? `$${movie.revenue.toLocaleString()}`
              : "No disponible"
          }</span></li>
        </ul>
      </div>
    </div>
  `;

  // Mostrar el offcanvas
  const offcanvas = new bootstrap.Offcanvas(
    document.getElementById("movieDetails")
  );
  offcanvas.show();
}

// Función para mostrar errores
function mostrarError(mensaje) {
  const lista = document.getElementById("lista");
  const li = document.createElement("li");
  li.className = "list-group-item bg-dark text-danger text-center";
  li.textContent = mensaje;
  lista.appendChild(li);
}
