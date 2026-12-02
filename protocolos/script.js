
const JSON_URL = "documentos_protocolos.json";

let documentos = [];

async function cargarDocumentos() {
  const contenedor = document.querySelector(".protocolos-muestra");

  if (!contenedor) return;

  try {
    const res = await fetch(`${JSON_URL}?v=${Date.now()}`);

    if (!res.ok) {
      throw new Error("No se pudo cargar el JSON");
    }

    documentos = await res.json();

    // Ordenar del más reciente al más antiguo
    documentos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    // Generar lista de documentos
    contenedor.innerHTML = `
      <div class="lista-documentos">
        ${documentos.map(d => `
          <div class="item">
        <div class="contenido-item">
            <img src="${d.portada}" alt="Portada de ${d.titulo}">
            <div class="info">
                <span class="fecha">${formatearFecha(d.fecha)}</span>
                <strong>${d.titulo}</strong>
                <div class="tags-div">
                    Ámbito de aplicación:
                    <span class="tag tag-ambito">${d.ambito_aplicacion}</span>
                </div>
            </div>
        </div>

        <div class="acciones">
        <a class="boton-descarga" href="${d.archivo}" target="_blank" download>
            <img src="svg/descargar_documento.svg" alt="" class="icono-descarga" />
            DESCARGAR DOCUMENTO
        </a>

        ${d.anexo ? `
            <a class="boton-descarga" href="${d.anexo}" target="_blank" download>
                <img src="svg/descargar_documento.svg" alt="" class="icono-descarga" />
                DESCARGAR ANEXO
            </a>
        ` : ""}
    </div> 
    </div>
        `).join("")}
      </div>
    `;

    // Comportamiento de expansión de tarjetas
    const items = contenedor.querySelectorAll(".item");

    items.forEach(item => {
      item.addEventListener("click", () => {

        // Cerrar las demás tarjetas
        items.forEach(otro => {
          if (otro !== item) {
            otro.classList.remove("expandido");
          }
        });

        // Abrir o cerrar la tarjeta seleccionada
        item.classList.toggle("expandido");
      });
    });

    // Evitar que el botón de descarga active la expansión
    contenedor.querySelectorAll(".boton-descarga").forEach(boton => {
      boton.addEventListener("click", e => {
        e.stopPropagation();
      });
    });

  } catch (error) {
    contenedor.innerHTML = `<p>Error al cargar los documentos.</p>`;
    console.error("Error al cargar los documentos:", error);
  }
}

document.addEventListener("DOMContentLoaded", cargarDocumentos);


// Formato de fecha
function formatearFecha(fechaISO) {
  const opciones = { year: "numeric", month: "long" };
  const fecha = new Date(fechaISO).toLocaleDateString("es-AR", opciones);
  return fecha.charAt(0).toUpperCase() + fecha.slice(1);
}

document.addEventListener('DOMContentLoaded', function () {
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.querySelector('.header-container .nav-links');
  const icon = menuToggle.querySelector('img');

  menuToggle.addEventListener('click', function () {
    navLinks.classList.toggle('open');

    if (navLinks.classList.contains('open')) {
      icon.src = './svg/close_menu.svg';
      icon.style.transform = 'rotate(90deg)';
    } else {
      icon.src = './svg/menu.svg';
      icon.style.transform = 'rotate(0deg)';
    }
  });

  // Segundo header: menú toggle
  const menuToggleRepo = document.getElementById('menu-toggle-repo');
  const navLinksRepo = document.querySelector('.repository-header .nav-links');
  const iconRepo = menuToggleRepo.querySelector('img');

  menuToggleRepo.addEventListener('click', function () {
    navLinksRepo.classList.toggle('open');

    if (navLinksRepo.classList.contains('open')) {
      iconRepo.src = './svg/close_menu_w.svg';
      iconRepo.style.transform = 'rotate(90deg)';
    } else {
      iconRepo.src = './svg/menu_w.svg';
      iconRepo.style.transform = 'rotate(0deg)';
    }
  });
});
