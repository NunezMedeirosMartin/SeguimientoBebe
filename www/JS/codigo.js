let hayUsuarioLogueado = false;
const baseURL = "https://babytracker.develotion.com/";
const menu = document.querySelector("#menu");
const ruteo = document.querySelector("#ruteo");
Inicio();

document.addEventListener('DOMContentLoaded', () => {
  const datetime = document.getElementById('datetimeEvento');
  const today = new Date().toISOString().split('T')[0]; // Fecha en formato YYYY-MM-DD
  datetime.max = today; // Establece el valor máximo como la fecha actual
});

function mostrarMensaje(texto) {
  let toast = document.createElement("ion-toast");
  toast.message = texto;
  toast.duration = 2000;
  toast.position = "bottom";
  toast.present();
  document.body.appendChild(toast);
}

function Inicio() {
  OcultarSecciones();
  AgregarEventos();
  if (localStorage.getItem("token") == null || localStorage.getItem("token") == "") {
    document.querySelector("#cerrarSesion").style.display = "none";
    document.querySelector("#menuAgregarEvento").style.display = "none";
    document.querySelector("#menuListadoEventos").style.display = "none";
    document.querySelector("#menuInformeEventos").style.display = "none";
    document.querySelector("#menuUbicacion").style.display = "none";
    document.querySelector("#login").style.display = "block";
    ruteo.push("/Login");
  }
  else {
    document.querySelector("#cerrarSesion").style.display = "inline";
    document.querySelector("#menuAgregarEvento").style.display = "inline";
    document.querySelector("#menuListadoEventos").style.display = "inline";
    document.querySelector("#menuInformeEventos").style.display = "inline";
    document.querySelector("#menuUbicacion").style.display = "inline";
    document.querySelector("#menuLogin").style.display = "none";
    document.querySelector("#menuRegistro").style.display = "none";

    cargarCategorias();
  }

  

}
function cerrarMenu() {
  menu.close();
}
function OcultarSecciones() {
  let divs = document.querySelectorAll(".ion-page");
  console.log(divs);
  for (let i = 1; i < divs.length; i++) {
    divs[i].style.display = "none";

  }

  let token = localStorage.getItem("token");
  let idUsuario = localStorage.getItem("userId");

  console.log(token, idUsuario);

}

function MostrarSeccion(evt) {
  console.log(evt);
  let ruta = evt.detail.to;
  OcultarSecciones();
  switch (ruta) {
    case "/Login":
      document.querySelector("#login").style.display = "block";
      break;
    case "/Registro":
      document.querySelector("#registro").style.display = "block";
      break;
    case "/":
      document.querySelector("#inicio").style.display = "block";
      break;
    case "/CerrarSesion":
      document.querySelector("#cerrarSesion").style.display = "none";
      document.querySelector("#menuLogin").style.display = "inline";
      document.querySelector("#menuRegistro").style.display = "inline";
      cerrarSesion();
      ruteo.push("/Login");
    case "/AgregarEvento":
      document.querySelector("#agregarEvento").style.display = "block";
      break;
    case "/ListadoEventos":
      document.querySelector("#listadoEventos").style.display = "block";
      break;
    case "/InformeEventos":
      document.querySelector("#informeEventos").style.display = "block";
      break;
    case "/Ubicacion":
      document.querySelector("#ubicacion").style.display = "block";
      break;
  }
}

function AgregarEventos() {
  document.querySelector("#btnLogin").addEventListener("click", IniciarSesion);
  document
    .querySelector("#btnRegistroUsuario")
    .addEventListener("click", Registro);
  document.querySelector("#btnAgregarEvento").addEventListener("click", AgregarEvento);
  document.querySelector("#menuInformeEventos").addEventListener("click", InformeEventos);
  ruteo.addEventListener("ionRouteWillChange", MostrarSeccion);
}


//NUEVO

function AgregarEvento() {
  try {
    let idCategoria = document.querySelector("#selectCategorias").value;
    let fechaYhora = document.querySelector("#datetimeEvento").value;
    let detalles = document.querySelector("#txtDetallesEvento").value;
    let token = localStorage.getItem("token");
    let idUsuario = localStorage.getItem("userId");
    if (!idCategoria || !fechaYhora) {
      throw new Error("Debe seleccionar una categoría y/o una fecha/hora válidas");
    }

    let evento = {
      "idCategoria": idCategoria,
      "idUsuario": idUsuario,
      "detalle": detalles,
      "fecha": fechaYhora
    };

    if (token != null && token != "") {
      fetch(baseURL + "/eventos.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": token,
          "idUser": idUsuario
        },
        body: JSON.stringify(evento)
      })
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          if (data.mensaje === "") {
            mostrarMensaje("Evento agregado correctamente.");
          } else {
            mostrarMensaje(data.mensaje);
          }
        })

    } else {
      mostrarMensaje("No se encontró el token de usuario");
    }
  } catch (Error) {
    mostrarMensaje(Error.message);
  }
}


function IniciarSesion() {
  try {
    let nombreUsuario = document.querySelector("#txtNombreUsuario").value;
    let password = document.querySelector("#txtPassword").value;
    // if (nombreUsuario.trim().length == 0 || password.trim().length == 0) {
    //   throw new Error("Debe ingresar nombre de usuario y contraseña validos");
    // }
    let datosUsuario = {
      "usuario": nombreUsuario,
      "password": password
    };

    fetch(baseURL + "/login.php",
      {
        method: "POST",
        headers: {
          "Content-type": "application/json"
        },
        body: JSON.stringify(datosUsuario)
      }
    )
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.codigo == 200) {
          document.querySelector("#txtNombreUsuario").value = "";
          document.querySelector("#txtPassword").value = "";
          alert("Sesión iniciada");
          OcultarSecciones();
          hayUsuarioLogueado = true;
          document.querySelector("#inicio").style.display = "block";
          document.querySelector("#cerrarSesion").style.display = "inline";
          document.querySelector("#menuLogin").style.display = "none";
          document.querySelector("#menuRegistro").style.display = "none";
          localStorage.setItem("token", data.apiKey);
          localStorage.setItem("userId", data.id);
          ruteo.push("/");
          Inicio();
        }
        else {
          mostrarMensaje(data.mensaje)
        }
      })
  } catch (error) {
    mostrarMensaje(error.message);
  }
}



function Registro() {
  try {
    let NombreUsuario = document.querySelector("#txtNombreUsuarioRegistro").value;
    let Contraseña = document.querySelector("#txtContraseña").value;
    let Departamento = document.querySelector("#selectDepartamento").value;
    let Ciudad = document.querySelector("#selectCiudad").value;

    ValidarDatos(NombreUsuario, Contraseña, Departamento, Ciudad);

    let usuario = {
      "usuario": NombreUsuario,
      "password": Contraseña,
      "idDepartamento": Departamento,
      "idCiudad": Ciudad
    };

    fetch(baseURL + "/usuarios.php",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(usuario)
      })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        console.log("Respuesta del servidor:", data);
        if (data.codigo === 200) {
          mostrarMensaje("Registro exitoso");
          LimpiarCamposRegistro();

        } else {
          console.log(NombreUsuario, Contraseña, Departamento, Ciudad);
          console.log(data.codigo);
          console.log(data.mensaje);
          mostrarMensaje(data.mensaje);
        }
      })
      .catch(function (error) {
        mostrarMensaje("Error en la comunicación");
      });

  } catch (Error) {
    mostrarMensaje(Error.message);
  }
}


function LimpiarCamposRegistro() {
  document.querySelector("#txtNombreUsuarioRegistro").value = "";
  document.querySelector("#txtContraseña").value = "";
  document.querySelector("#selectDepartamento").value = "";
  document.querySelector("#selectCiudad").value = "";
}

function ValidarDatos(nombreUsuario, Contraseña, Departamento, Ciudad) {

  if (nombreUsuario.trim().length == 0) {
    throw new Error("El nombre es obligatorio");
  }
  if (Contraseña.trim().length == 0) {
    throw new Error("La contraseña es obligatorio");
  }
  if (Departamento == null || Departamento == "") {
    throw new Error("El departamento es obligatorio");
  }
  if (Ciudad == null || Ciudad == "") {
    throw new Error("La ciudad es obligatoria");
  }
}



document.addEventListener('DOMContentLoaded', function () {
  cargarDepartamentos();
  document.querySelector("#selectDepartamento").addEventListener('ionChange', cargarCiudades);
});

function cargarDepartamentos() {
  fetch(baseURL + "departamentos.php")
    .then(response => response.json())
    .then(data => {
      if (data.codigo === 200) {
        let select = document.querySelector("#selectDepartamento");
        data.departamentos.forEach(departamento => {
          let option = document.createElement('ion-select-option');
          option.value = departamento.id;
          option.textContent = departamento.nombre;
          select.appendChild(option);
        });
      } else {
        mostrarMensaje(data.mensaje);
      }
    })
    .catch(error => mostrarMensaje("Error en la comunicación"));
}

function cargarCiudades(event) {
  let idDepartamento = event.detail.value;
  fetch(baseURL + "ciudades.php?idDepartamento=" + idDepartamento)
    .then(response => response.json())
    .then(data => {
      if (data.codigo === 200) {
        let select = document.querySelector("#selectCiudad");
        select.innerHTML = ''; // Limpiar opciones anteriores
        data.ciudades.forEach(ciudad => {
          let option = document.createElement('ion-select-option');
          option.value = ciudad.id;
          option.textContent = ciudad.nombre;
          select.appendChild(option);
        });
      } else {
        mostrarMensaje(data.mensaje);
      }
    })
    .catch(error => mostrarMensaje("Error en la comunicación"));
}





// document.addEventListener('DOMContentLoaded', function () {
//   cargarCategorias();
// });

function cargarCategorias() {
  let apikey = localStorage.getItem("token");
  let usuarioId = localStorage.getItem("userId");
  fetch(baseURL + "categorias.php", {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'apikey': apikey,
      'iduser': usuarioId
    }
  })
    .then(response => response.json())
    .then(data => {
      if (data.codigo === 200) {
        let select = document.querySelector("#selectCategorias");
        data.categorias.forEach(categoria => {
          let option = document.createElement('ion-select-option');
          option.value = categoria.id;
          option.textContent = categoria.tipo;
          select.appendChild(option);
        });
      } else {
        mostrarMensaje(data.mensaje);
      }
    })
    .catch(error => mostrarMensaje("Error en la comunicación"));
}



document.addEventListener('DOMContentLoaded', (event) => {
  // Selecciona el elemento del menú
  const menuListadoEventos = document.getElementById('menuListadoEventos');

  // Agrega el event listener al hacer clic en el elemento
  menuListadoEventos.addEventListener('click', () => {
    ListadoEventos();
  });
});



function ListadoEventos() {
  try {
    let token = localStorage.getItem("token");
    let idUsuario = localStorage.getItem("userId");

    if (token != null && token != "") {
      fetch(baseURL + "/eventos.php?idUsuario=" + idUsuario, {
        headers: {
          "Content-Type": "application/json",
          "apiKey": token,
          "iduser": idUsuario
        }
      })
        .then(function (response) {
          if (response.status == 401) {
            return Promise.reject("Debes iniciar sesión");
          } else if (response.status == 404) {
            return Promise.reject("Datos incorrectos");
          }
          return response.json();
        })
        .then(async function (data) { //async significa que se ejecuta cuando la promesa se convierte en json
          let eventosHoy = "";
          let eventosPasados = "";
          let hoy = new Date().toISOString().substring(0, 10);

          // Obtener nombres e imágenes de categorías
          const nombrePromises = data.eventos.map(element => obtenerNombreCategoria(element.idCategoria, idUsuario)); //.map crea un nuevo arreglo con los respultados en la llamada
          const imagenPromises = data.eventos.map(element => obtenerImagenCategoria(element.idCategoria, idUsuario));
          const nombresCategorias = await Promise.all(nombrePromises); //await espera que la promesa se resuelva antes de continuar 
          const imagenesCategorias = await Promise.all(imagenPromises);

          data.eventos.forEach((element, index) => {
            let nombreCategoria = nombresCategorias[index]; //[index] es la posicion dentro del array

            console.log(nombreCategoria);

            let imagenCategoria = imagenesCategorias[index];
            let fechaEvento = element.fecha.substring(0, 10);
            let tarjeta = `

          
            <ion-card>
              
              <img alt="Categoría ${nombreCategoria}" src="https://babytracker.develotion.com/imgs/${imagenCategoria}.png" />
              <ion-card-header>
                <ion-card-title>${nombreCategoria}</ion-card-title>
              </ion-card-header>

              <ion-card-content>
                ${element.detalle || 'Sin detalle'}
                <p>Fecha: ${element.fecha}</p>            
                <ion-button fill="clear" onclick="EliminarEvento(${element.id})">Eliminar evento</ion-button>
              </ion-card-content>
            </ion-card>`;

            if (fechaEvento === hoy) {
              eventosHoy += tarjeta;
            } else {
              eventosPasados += tarjeta;
            }
          });

          document.querySelector("#eventosHoy").innerHTML = eventosHoy;
          document.querySelector("#eventosPasados").innerHTML = eventosPasados;
        })
        .catch(mostrarMensaje);
    } else {
      mostrarMensaje("Debes iniciar sesión para acceder a esta funcionalidad");
      setTimeout(() => {
        ruteo.push("/Login");
      }, 2000);
    }
  } catch (Error) {
    console.log(Error);
  }
}




function obtenerImagenCategoria(idCategoria, idUsuario) {
  return fetch(`${baseURL}/categorias.php?idUsuario=${idUsuario}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "apiKey": localStorage.getItem("token"),
      "iduser": idUsuario
    }
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (data.codigo !== 200) {
        return Promise.reject("Error al obtener categorías");
      }
      const categoria = data.categorias.find(categoria => categoria.id === idCategoria);
      if (!categoria) {
        return Promise.reject("Categoría no encontrada");
      }
      return categoria.imagen;
    })
    .catch(function (error) {
      console.error("Error:", error);
      return "Imagen desconocida";
    });
}





function obtenerNombreCategoria(idCategoria, idUsuario) {
  return fetch(`${baseURL}/categorias.php?idUsuario=${idUsuario}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "apiKey": localStorage.getItem("token"),
      "iduser": idUsuario
    }
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (data.codigo !== 200) {
        return Promise.reject("Error al obtener categorías");
      }
      const categoria = data.categorias.find(categoria => categoria.id === idCategoria);
      if (!categoria) {
        return Promise.reject("Categoría no encontrada");
      }
      return categoria.tipo;
    })
    .catch(function (error) {
      console.error("Error:", error);
      return "Categoría desconocida";
    });
}


function EliminarEvento(idEvento) {

  let token = localStorage.getItem("token");
  let idUsuario = localStorage.getItem("userId");

  if (token != null && token != "") {
    fetch(`${baseURL}/eventos.php?idEvento=${idEvento}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "apiKey": token,
        "iduser": idUsuario
      }
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.codigo === 200) {
          mostrarMensaje("Evento eliminado exitosamente");
          // Actualizar la lista de eventos después de eliminar
          ListadoEventos();
        } else {
          mostrarMensaje("Error al eliminar el evento");
        }
      })
      .catch(function (error) {
        mostrarMensaje("Error en la comunicación");
      });
  } else {
    mostrarMensaje("Debes iniciar sesión para acceder a esta funcionalidad");
    setTimeout(() => {
      ruteo.push("/Login");
    }, 2000);
  }
}
/// PUNTO 6: INFORME EVENTOS

function InformeEventos() {
  let token = localStorage.getItem("token");
  let idUsuario = localStorage.getItem("userId");

  if (token && idUsuario) {
    fetch(`${baseURL}/eventos.php?idUsuario=${idUsuario}`, {
      headers: {
        "Content-Type": "application/json",
        "apiKey": token,
        "iduser": idUsuario
      }
    })
      .then(response => response.json())
      .then(data => {
        if (data.codigo === 200) {
          let hoy = obtenerFechaLocal();

          let totalBiberones = 0;
          let totalPañales = 0;
          let ultimoBiberon = null;
          let ultimoCambio = null;

          data.eventos.forEach(evento => {
            let fechaEvento = evento.fecha.substring(0, 10); // YYYY-MM-DD

            if (fechaEvento === hoy) {
              if (evento.idCategoria === 35) { // Cambia esto según el ID de categoría para biberones
                totalBiberones++;
                ultimoBiberon = new Date(evento.fecha);
              } else if (evento.idCategoria === 33) { // Cambia esto según el ID de categoría para pañales
                totalPañales++;
                ultimoCambio = new Date(evento.fecha);
              }
            }
          });

          let ahora = new Date();
          let tiempoUltimoBiberon = calcularTiempoTranscurrido(ultimoBiberon, ahora);
          let tiempoUltimoCambio = calcularTiempoTranscurrido(ultimoCambio, ahora);

          console.log("Total biberones:", totalBiberones); // Verifica el total de biberones
          console.log("Tiempo desde el último biberón:", tiempoUltimoBiberon); // Verifica el tiempo desde el último biberón
          console.log("Total pañales:", totalPañales); // Verifica el total de pañales
          console.log("Tiempo desde el último cambio:", tiempoUltimoCambio); // Verifica el tiempo desde el último cambio

          document.querySelector("#totalBiberones").textContent = totalBiberones;
          document.querySelector("#tiempoUltimoBiberon").textContent = tiempoUltimoBiberon;
          document.querySelector("#totalPanales").textContent = totalPañales;
          document.querySelector("#tiempoUltimoCambio").textContent = tiempoUltimoCambio;
        } else {
          mostrarMensaje(data.mensaje);
        }
      })
      .catch(error => mostrarMensaje("Error en la comunicación"));
  } else {
    mostrarMensaje("Debes iniciar sesión para acceder a esta funcionalidad");
    setTimeout(() => {
      ruteo.push("/Login");
    }, 2000);
  }
}

function calcularTiempoTranscurrido(fechaEvento, ahora) {
  if (!fechaEvento) return "00:00";

  let diferencia = ahora - fechaEvento;
  let minutos = Math.floor(diferencia / (1000 * 60));
  let horas = Math.floor(minutos / 60);
  minutos = minutos % 60;

  return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;
}


function obtenerFechaLocal() {
  // Crear un objeto de fecha con la fecha y hora actual
  let fechaLocal = new Date();

  // Ajustar el formato a YYYY-MM-DD
  let ano = fechaLocal.getFullYear();
  let mes = (fechaLocal.getMonth() + 1).toString().padStart(2, '0'); // Los meses son 0-indexados
  let dia = fechaLocal.getDate().toString().padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}


function cerrarSesion() {
  localStorage.clear();
  Inicio();
}

function Volver() {
  ruteo.back();
}

document.addEventListener('DOMContentLoaded', function () {
  navigator.geolocation.getCurrentPosition(guardarUbicacion, mostrarError);
});

let latitud;
let longitud;

//navigator.geolocation.getCurrentPosition(guardarUbicacion, mostrarError);

function guardarUbicacion(position) {
  latitud = position.coords.latitude;
  longitud = position.coords.longitude;

  setTimeout(() => {
    mostrarMapa();
  },  8000);
  
}

function mostrarError(error) {
  console.log(error);
}

let map; // Definir la variable map a nivel global

function mostrarMapa() {
  // Definir el ícono personalizado
  var iconoPersonalizado = L.icon({
    iconUrl: 'UbicacionRojo.png', // Reemplaza con la ruta a tu imagen
    iconSize: [38, 38], // Tamaño del ícono
    iconAnchor: [19, 38], // Punto del ícono que estará sobre la ubicación
    popupAnchor: [0, -38] // Punto desde donde se abrirá el popup respecto al icono
  });

  // Crear el mapa centrado en la ubicación del usuario
  map = L.map('mapa').setView([latitud, longitud], 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  // Añadir el marcador con el icono personalizado
  var marker = L.marker([latitud, longitud], { icon: iconoPersonalizado }).addTo(map);
  marker.bindPopup("Mi ubicación").openPopup();

  // Llamar a obtenerPlazas después de que el mapa esté completamente cargado
  setTimeout(() => {
    obtenerPlazas();
  }, 1000);
}

function mostrarPlazasEnMapa(plazas) {
  plazas.forEach(plaza => {
      // Crear el contenido del popup basado en los valores de accesibilidad y aceptación de mascotas
      var popupContent = `<b>Plaza ID:</b> ${plaza.idPlaza}<br>
                          <b>Accesible:</b> ${plaza.accesible === 1 ? 'Sí' : 'No'}<br>
                          <b>Acepta Mascotas:</b> ${plaza.aceptaMascotas === 1 ? 'Sí' : 'No'}`;

      // Crear el marcador en el mapa
      var marker = L.marker([plaza.latitud, plaza.longitud]).addTo(map);
      marker.bindPopup(popupContent);
  });
}

function obtenerPlazas() {
  let token = localStorage.getItem("token");
  let idUsuario = localStorage.getItem("userId");

  if (token != null && token != "") {
    fetch(`${baseURL}/plazas.php?iduser=${idUsuario}&apikey=${token}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "apiKey": token,
        "iduser": idUsuario
      }
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.codigo === 200) {
          mostrarPlazasEnMapa(data.plazas);
        } else {
          mostrarMensaje("Error al obtener plazas");
        }
      })
      .catch(function (error) {
        console.error("Fetch Error:", error);
        mostrarMensaje("Error en la comunicación");
      });
  } else {
    mostrarMensaje("Debes iniciar sesión para acceder a esta funcionalidad");
    setTimeout(() => {
      ruteo.push("/Login");
    }, 2000);
  }
}
3