/*
 * app.js — MedVita Sucursal Centro
 * Este archivo cubre los 5 pasos del ejercicio:
 *  Paso 1: estructura del archivo JS con carga diferida (defer en HTML)
 *  Paso 2: IIFE para aislamiento de scope, closures para estado de animación
 *  Paso 3: Manipulación DOM, querySelector, addEventListener, classList, validación
 *  Paso 4: Canvas 2D con requestAnimationFrame, delta time, dibujo de partículas
 *  Paso 5: FPS counter, console.log para métricas
 */

/*
 * ============================================================
 * PASO 2: IIFE (Immediately Invoked Function Expression)
 * Envolvemos todo en una IIFE para que las variables no se
 * filtren al scope global (window). Es como crear una "burbuja"
 * privada para nuestro código.
 * ============================================================
 */
(function () {
  "use strict"; //  Esta en Modo estricto para ayudar a detectar errores comunes

  /* ----------------------------------------------------------

     PASO 2: CLOSURES para estado de animación
     La función crearContadorFPS devuelve un objeto que "recuerda" sus variables internas
     (frames, tiempoAnterior, fps) gracias al closure. Cada vez que llamamos a .actualizar()
     esas variables siguen vivas aunque la función ya terminó.

     ---------------------------------------------------------- */
  function crearContadorFPS() {
    // Variables privadas que solo son accesibles dentro de la función
    var frames = 0;
    var tiempoAnterior = performance.now();
    var fps = 0;

    return {
      /* Se llama en cada frame del canvas (esto es del paso 4) */
      actualizar: function (tiempoActual) {
        frames++;
        var diferencia = tiempoActual - tiempoAnterior;

        // Cada segundo calculamos los FPS reales
        if (diferencia >= 1000) {
          fps = Math.round((frames * 1000) / diferencia);
          frames = 0;
          tiempoAnterior = tiempoActual;
        }
        return fps;
      },
      obtener: function () {
        return fps;
      }
    };
  }

  /* ----------------------------------------------------------
   * PASO 2 (Mejorado por IA): CLOSURE para estado de partículas
   * crearEstadoAnimacion devuelve funciones que leen/escriben
   * variables privadas. El array "particulas" y "activa" viven
   * dentro del closure y no se pueden tocar desde afuera.
   * ---------------------------------------------------------- */
  function crearEstadoAnimacion() {
    var particulas = []; // array interno — no accesible desde fuera
    var activa = false;
    var idFrame = null;

    return {
      getParticulas:  function () { return particulas; },
      setParticulas:  function (arr) { particulas = arr; },
      estaActiva:     function () { return activa; },
      activar:        function () { activa = true; },
      getIdFrame:     function () { return idFrame; },
      setIdFrame:     function (id) { idFrame = id; }
    };
  }

  /* ----------------------------------------------------------
   * PASO 3: querySelector y addEventListener
   * Guardamos referencias a los elementos del DOM que usaremos
   * varias veces, para no buscarlo con querySelector cada vez.
   * ---------------------------------------------------------- */
  var menuBtn  = document.querySelector("#menuBtn");
  var mainNav  = document.querySelector("#mainNav");
  var btnCita  = document.querySelector("#btnCita");
  var fpsBox   = document.querySelector("#fpsBox");
  var canvas   = document.querySelector("#heroCanvas");

  /* ----------------------------------------------------------
   * PASO 3: Menú hamburguesa — classList.toggle
   * classList.toggle agrega la clase si no está, o la quita si
   * ya estaba. No hace falta comprobar nada a mano.
   * ---------------------------------------------------------- */
  if (menuBtn && mainNav) {
    menuBtn.addEventListener("click", function () {
      mainNav.classList.toggle("open"); // Para que el menu hamburguesa funcione (es responsive)
    });
  }

  /* ----------------------------------------------------------
   * PASO 3: Marcar el nav-link activo según el scroll
   * Usamos Intersection Observer (moderno y sin setInterval)
   * para saber qué sección está en pantalla.
   * ---------------------------------------------------------- */
  var secciones = document.querySelectorAll("section[id]");
  var navLinks  = document.querySelectorAll(".nav-link");

  // Arrow function como callback (Paso 2)
  var observarSecciones = (function () {
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Quitamos "active" de todos y lo ponemos en el que corresponde
            navLinks.forEach(function (link) {
              link.classList.remove("active");
            });
            var linkActivo = document.querySelector(
              '.nav-link[href="#' + entry.target.id + '"]'
            );
            if (linkActivo) linkActivo.classList.add("active");
          }
        });
      },
      { threshold: 0.4 } // sección activa cuando el 40% es visible
    );

    secciones.forEach(function (sec) { obs.observe(sec); });
  })();

  /* ----------------------------------------------------------
   * PASO 3 (IA usada para las descripciones): Generar tarjetas de servicios con manipulación DOM
   * En lugar de escribirlas a mano en HTML, las creamos con JS
   * para practicar createElement e innerHTML.
   * ---------------------------------------------------------- */
  var SERVICIOS = [
    { icono: "🫀", nombre: "Cardiología",    desc: "Evaluación y seguimiento del corazón y sistema circulatorio." },
    { icono: "🧠", nombre: "Neurología",      desc: "Diagnóstico de enfermedades del sistema nervioso." },
    { icono: "🦷", nombre: "Odontología",     desc: "Cuidado dental preventivo y correctivo para toda la familia." },
    { icono: "👶", nombre: "Pediatría",        desc: "Atención especializada para niños desde recién nacidos." },
    { icono: "🦴", nombre: "Traumatología",   desc: "Fracturas, lesiones musculoesqueléticas y rehabilitación." },
    { icono: "👁️", nombre: "Oftalmología",    desc: "Revisión de visión, cirugía y tratamiento ocular." },
    { icono: "🩺", nombre: "Medicina General",desc: "Consultas de rutina, diagnósticos y referencias." },
    { icono: "🤰", nombre: "Ginecología",      desc: "Salud femenina, embarazo y controles perinatales." }
  ];

  var grid = document.querySelector("#serviciosGrid");

  if (grid) {
    // Usamos arrow function en forEach (Paso 2)
    SERVICIOS.forEach(function (srv) {
      // Creamos el elemento en memoria
      var tarjeta = document.createElement("div");
      tarjeta.classList.add("service-card"); // clase CSS del styles.css

      // Llenamos el contenido interno
      tarjeta.innerHTML =
        '<span class="service-icon">' + srv.icono + '</span>' +
        '<p class="service-name">'   + srv.nombre + '</p>' +
        '<p class="service-desc">'   + srv.desc   + '</p>';

      // Lo añadimos al DOM
      grid.appendChild(tarjeta);
    });
  }

  /* ----------------------------------------------------------
   * PASO 3: Validación del formulario de cita
   * Comprobamos cada campo y mostramos mensajes de error sin
   * recargar la página. Usamos classList para los estilos de error.
   * ---------------------------------------------------------- */

  // Arrow function para limpiar el error de un campo
  var limpiarError = function (inputId, errorId) {
    var campo = document.querySelector("#" + inputId);
    var error = document.querySelector("#" + errorId);
    if (campo) campo.classList.remove("input-error");
    if (error) error.textContent = "";
  };

  // Arrow function para marcar un campo como inválido
  var mostrarError = function (inputId, errorId, mensaje) {
    var campo = document.querySelector("#" + inputId);
    var error = document.querySelector("#" + errorId);
    if (campo) campo.classList.add("input-error");
    if (error) error.textContent = mensaje;
  };

  if (btnCita) {
    btnCita.addEventListener("click", function () {
      // Leemos los valores actuales de los inputs
      var nombre = document.querySelector("#nombre").value.trim();
      var email  = document.querySelector("#email").value.trim();
      var esp    = document.querySelector("#especialidad").value;
      var fecha  = document.querySelector("#fecha").value;

      // Limpiamos errores previos antes de re-validar
      limpiarError("nombre", "errNombre");
      limpiarError("email",  "errEmail");
      limpiarError("especialidad", "errEsp");
      limpiarError("fecha",  "errFecha");

      var valido = true; // bandera: si algo falla se pone en false

      if (nombre.length < 3) {
        mostrarError("nombre", "errNombre", "Por favor ingresa tu nombre completo.");
        valido = false;
      }

      // Regex básica para validar email
      var regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!regexEmail.test(email)) {
        mostrarError("email", "errEmail", "Ingresa un correo válido.");
        valido = false;
      }

      if (!esp) {
        mostrarError("especialidad", "errEsp", "Selecciona una especialidad.");
        valido = false;
      }

      if (!fecha) {
        mostrarError("fecha", "errFecha", "Elige una fecha.");
        valido = false;
      }

      // Si todo está bien, mostramos el mensaje de éxito
      if (valido) {
        var msg = document.querySelector("#successMsg");
        if (msg) msg.style.display = "block";
        console.log("Cita solicitada:", { nombre, email, esp, fecha }); // Paso 5: log
      }
    });
  }

  /* ----------------------------------------------------------
   * PASO 4 (IA usada para mejorar la funcion de crear particulas):
   * Canvas 2D con requestAnimationFrame
   * Dibujamos partículas que flotan en el fondo del hero.
   * Usamos delta time (dt) para que la velocidad sea igual
   * sin importar cuántos FPS tenga el dispositivo del usuario.
   * ---------------------------------------------------------- */
  var contexto = canvas ? canvas.getContext("2d") : null;
  var estado   = crearEstadoAnimacion(); // closure del estado
  var contFPS  = crearContadorFPS();    // closure del FPS

  // Variables para el texto "MED"
  var textoVisible = true;
  var texto = "MED";
  var textoX = 0;
  var textoY = 0;

  /* Ajusta el tamaño del canvas al de la ventana */
  function ajustarCanvas() {
    if (!canvas) return;
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    // Centrar el texto en el canvas
    textoX = canvas.width * 0.75;
    textoY = canvas.height / 2;
  }

  /* Crea una partícula con valores aleatorios */
  function crearParticula() {
    return {
      x:  Math.random() * canvas.width,
      y:  Math.random() * canvas.height,
      r:  Math.random() * 4.5 + 2,          // radio entre 2 y 6.5
      vx: (Math.random() - 0.5) * 30,       // velocidad horizontal
      vy: (Math.random() - 0.5) * 20,       // velocidad vertical
      op: Math.random() * 0.5 + 0.1        // opacidad entre 0.1 y 0.6
    };
  }

  /* Inicializa el array de partículas */
  function iniciarParticulas(cantidad) {
    var arr = [];
    for (var i = 0; i < cantidad; i++) {
      arr.push(crearParticula());
    }
    estado.setParticulas(arr);
  }

  /*
   * Loop principal de animación.
   * tiempoActual viene dado por requestAnimationFrame (en ms).
   * Calculamos dt = tiempo transcurrido desde el último frame,
   * dividido entre 1000 para tenerlo en segundos.
   * Así la velocidad de las partículas es independiente del FPS.
   * (Requisito del paso 4: delta time para movimiento uniforme)
   */
  var tiempoUltimoFrame = null;

  function animarCanvas(tiempoActual) {
    // Pedimos el siguiente frame ANTES de dibujar (no usar setInterval)
    estado.setIdFrame(requestAnimationFrame(animarCanvas));

    // Primera llamada: guardamos el tiempo y salimos
    if (tiempoUltimoFrame === null) {
      tiempoUltimoFrame = tiempoActual;
      return;
    }

    // dt en segundos (delta time — paso 4)
    var dt = (tiempoActual - tiempoUltimoFrame) / 1000;
    tiempoUltimoFrame = tiempoActual;

    // Actualizamos el contador de FPS (paso 5)
    var fpsActual = contFPS.actualizar(tiempoActual);
    if (fpsBox) fpsBox.textContent = "FPS: " + (fpsActual || "--");

    // Limpiamos el canvas con un rect semi-transparente para dejar
    // una estela corta en lugar de borrar completamente
    contexto.clearRect(0, 0, canvas.width, canvas.height);

    var particulas = estado.getParticulas();

    // Dibujamos y actualizamos cada partícula
    particulas.forEach(function (p) {
      // Movemos la partícula usando dt para movimiento uniforme
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Rebote en los bordes del canvas
      if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      // Dibujamos el círculo (arc — paso 4)
      contexto.beginPath();
      contexto.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      contexto.fillStyle = "rgba(155, 92, 255, " + p.op + ")";
      contexto.fill();     // fillRect equivalente para círculos
    });

    // Dibujamos líneas entre partículas cercanas (efecto red)
    for (var i = 0; i < particulas.length; i++) {
      for (var j = i + 1; j < particulas.length; j++) {
        var dx   = particulas[i].x - particulas[j].x;
        var dy   = particulas[i].y - particulas[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 100) {
          // Cuanto más cerca, más opaca la línea
          var opLinea = (1 - dist / 100) * 0.3;
          contexto.beginPath();
          contexto.moveTo(particulas[i].x, particulas[i].y);
          contexto.lineTo(particulas[j].x, particulas[j].y);
          contexto.strokeStyle = "rgba(123, 47, 255, " + opLinea + ")";
          contexto.lineWidth = 0.6;
          contexto.stroke(); // stroke — paso 4
        }
      }
    }

    // Dibujar el texto "MED" si está visible y en pantalla grande
    if (textoVisible && window.innerWidth >= 768) {
      // Configurar sombra ANTES de dibujar
      contexto.shadowColor = "rgba(155, 92, 255, 0.9)";
      contexto.shadowBlur = 40;
      contexto.shadowOffsetX = 0;
      contexto.shadowOffsetY = 0;
      
      contexto.font = "bold 80px 'Rajdhani', sans-serif";
      contexto.fillStyle = "rgba(155, 92, 255, 0.8) bolder";
      contexto.textAlign = "center";
      contexto.textBaseline = "middle";
      contexto.fillText(texto, textoX, textoY);
      
      // Remover sombra para no afectar las líneas de conexión
      contexto.shadowColor = "transparent";
      contexto.shadowBlur = 0;
    }
  }

  /* Arranca la animación si hay canvas */
  function iniciarAnimacion() {
    if (!canvas || !contexto) return;
    ajustarCanvas();
    iniciarParticulas(60);
    estado.activar();
    requestAnimationFrame(animarCanvas);
  }

  /* Event listener para desintegrar el texto al click */
  if (canvas) {
    canvas.addEventListener('click', function(event) {
      if (textoVisible) {
        // Generar explosión de partículas desde el centro del texto
        for (var i = 0; i < 20; i++) {
          var angle = Math.random() * Math.PI * 2;  // Dirección aleatoria
          var speed = 100 + Math.random() * 200;     // Velocidad alta para explosión
          var p = {
            x: textoX + (Math.random() - 0.5) * 10,  // Pequeña variación desde el centro
            y: textoY + (Math.random() - 0.5) * 10,
            r: Math.random() * 4 + 2,  // Tamaño entre 2 y 6
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            op: 1  // Opacidad inicial alta
          };
          estado.getParticulas().push(p);
        }
        textoVisible = false;  // Ocultar el texto después de la explosión
      }
    });
  }

  /* Si cambia el tamaño de ventana, re-ajustamos el canvas */
  window.addEventListener("resize", function () {
    ajustarCanvas();
    iniciarParticulas(60); // recreamos partículas para el nuevo tamaño
    // Ocultar texto en dispositivos pequeños para responsividad
    if (window.innerWidth < 768) {
      textoVisible = false;
    } else {
      textoVisible = true;
    }
  });

  /* ----------------------------------------------------------
   * PASO 5: Métricas en consola
   * Registramos la carga de la página y la cantidad de nodos DOM
   * para tenerlas disponibles en el DevTools Performance.
   * En producción estos logs se eliminarían.
   * ---------------------------------------------------------- */
  window.addEventListener("load", function () {
    var nodosTotales = document.querySelectorAll("*").length;
    console.log("[MedVita] Página cargada.");
    console.log("[MedVita] Nodos DOM totales:", nodosTotales);
    console.log("[MedVita] Servicios generados:", SERVICIOS.length);

    // Iniciamos el canvas luego de que la página cargó
    iniciarAnimacion();
  });

  /*
   * Nota sobre cancelAnimationFrame:
   * Si necesitáramos detener la animación (por ejemplo, al navegar
   * fuera de la sección hero), haríamos:
   *   cancelAnimationFrame(estado.getIdFrame());
   * Esto libera recursos y evita listeners huérfanos (paso 5).
   */

})(); // <-- aquí se cierra e invoca la IIFE