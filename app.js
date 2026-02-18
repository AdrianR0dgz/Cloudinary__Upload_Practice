// 1. Captura de elementos del DOM (Interfaz de usuario)
const inputArchivo = document.getElementById('inputArchivo');
const botonSubir = document.getElementById('botonSubir');
const contenedorVistaPrevia = document.getElementById('contenedorVistaPrevia');
const imagenVistaPrevia = document.getElementById('imagenVistaPrevia');
const indicadorCargando = document.getElementById('indicadorCargando');
const mensajeError = document.getElementById('mensajeError');
const contenedorResultado = document.getElementById('contenedorResultado');
const imagenResultado = document.getElementById('imagenResultado');
const enlaceResultado = document.getElementById('enlaceResultado');
const textoUrl = document.getElementById('textoUrl');

// 2. Configuración de Cloudinary
const NOMBRE_DE_NUBE = 'dk5bqz8hc';
const PRESET_DE_SUBIDA = 'avaso1gl';
const URL_CLOUDINARY = `https://api.cloudinary.com/v1_1/${NOMBRE_DE_NUBE}/image/upload`;

// 3. Manejo de la selección del archivo y previsualización
inputArchivo.addEventListener('change', (evento) => {
    // Limpiar errores previos
    mensajeError.textContent = '';

    // Extraer el primer archivo que seleccionó el usuario
    const archivoSeleccionado = evento.target.files[0];

    if (archivoSeleccionado) {
        // Validación básica para asegurar que es una imagen
        if (!archivoSeleccionado.type.startsWith('image/')) {
            mensajeError.textContent = 'Error: Por favor, selecciona un archivo de imagen válido (JPG, PNG, etc.).';
            botonSubir.disabled = true;
            contenedorVistaPrevia.classList.add('hidden');
            return;
        }

        // Crear una previsualización local usando FileReader
        const lectorDeArchivos = new FileReader();
        lectorDeArchivos.onload = (eventoDeLectura) => {
            imagenVistaPrevia.src = eventoDeLectura.target.result;
            contenedorVistaPrevia.classList.remove('hidden');
        };
        lectorDeArchivos.readAsDataURL(archivoSeleccionado);

        // Habilitar el botón de subida
        botonSubir.disabled = false;
    } else {
        botonSubir.disabled = true;
        contenedorVistaPrevia.classList.add('hidden');
    }
});

// 4. Lógica de subida asíncrona con fetch, .then y .catch
botonSubir.addEventListener('click', () => {
    const archivoParaSubir = inputArchivo.files[0];
    if (!archivoParaSubir) return;

    // Cambiar el estado de la Interfaz (Iniciar Carga)
    botonSubir.disabled = true;
    inputArchivo.disabled = true;
    indicadorCargando.classList.remove('hidden');
    mensajeError.textContent = '';
    contenedorResultado.classList.add('hidden');

    // Preparar los datos que se enviarán en la petición HTTP
    const datosDelFormulario = new FormData();
    datosDelFormulario.append('file', archivoParaSubir);
    datosDelFormulario.append('upload_preset', PRESET_DE_SUBIDA);

    // Ejecutar petición POST
    fetch(URL_CLOUDINARY, {
        method: 'POST',
        body: datosDelFormulario
    })
        .then(respuestaDelServidor => {
            // Verificar si la respuesta de red fue exitosa
            if (!respuestaDelServidor.ok) {
                throw new Error(`Error en el servidor: ${respuestaDelServidor.status} ${respuestaDelServidor.statusText}`);
            }
            // Convertir la respuesta a formato JSON
            return respuestaDelServidor.json();
        })
        .then(datosRecibidos => {
            // Manejar el caso de éxito
            console.log('Respuesta de Cloudinary:', datosRecibidos);

            // Mostrar la imagen y asignar los links
            imagenResultado.src = datosRecibidos.secure_url;
            enlaceResultado.href = datosRecibidos.secure_url;

            // Imprime la url en el contenedor de texto
            textoUrl.textContent = datosRecibidos.secure_url;

            contenedorResultado.classList.remove('hidden');
        })
        .catch(errorGenerado => {
            // Manejar errores de red o excepciones
            console.error('Fallo en la subida:', errorGenerado);
            mensajeError.textContent = 'Ocurrió un error al subir la imagen. Revisa tu conexión a internet o la configuración del servicio.';
        })
        .finally(() => {
            // Restaurar la interfaz del usuario al terminar
            botonSubir.disabled = false;
            inputArchivo.disabled = false;
            indicadorCargando.classList.add('hidden');
        });
});