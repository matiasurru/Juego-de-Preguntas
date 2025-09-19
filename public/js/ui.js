
 export function renderTablero(tablero, jugadores, tableroDiv) {
  tableroDiv.innerHTML = ''
  if (!tablero.length) return
  for (const casilla of tablero) {
    const div = document.createElement('div')
    div.className = 'casilla'
    div.textContent = casilla.numero

    jugadores.forEach(j => {
      if (j.posicion === casilla.numero) {
        const ficha = document.createElement('div')
        ficha.className = 'ficha'
        ficha.style.backgroundColor = j.color
        ficha.title = j.nombre
        div.appendChild(ficha)
      }
    })

    tableroDiv.appendChild(div)
  }
 }


 export function mostrarMensaje(mensajesDiv, msg) {
  
  mensajesDiv.innerHTML = msg
}

export function mostrarError(errorDiv, msg) {
  errorDiv.innerHTML = msg
  setTimeout(() => {
    errorDiv.textContent = ''
    
  }, 3000)
}

export function mostrarDado(caraDado, numero) {
  const dadoVisuales = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣']
  caraDado.textContent = dadoVisuales[numero - 1] || '🎲'
}


	
 export function mostrarPregunta(pregunta, casilla, textoPregunta, respuestasDiv, modal, callbackRespuesta) {
  const imagen = document.getElementById("imagenPregunta");
  const audio = document.getElementById("audioPregunta");

  textoPregunta.textContent = pregunta.pregunta;

  if (pregunta.imagen) {
    imagen.src = pregunta.imagen;
    imagen.style.display = "block";
  } else {
    imagen.style.display = "none";
  }

  if (pregunta.audio) {
    audio.src = pregunta.audio;
    audio.style.display = "block";
  } else {
    audio.style.display = "none";
  }

  respuestasDiv.innerHTML = '';
  var numInd;
  const botVerificar = document.getElementById("confirmar")
  
  const botonesArray = [];
  pregunta.opciones.forEach((opcion, index) => {
  
  const boton  = document.createElement("button");
  botonesArray[index] = boton;
  boton.textContent = opcion.texto;
  boton.addEventListener("click", () =>{ 
      
      numInd = index
      botonesArray.forEach(b => b.classList.remove("seleccionado"));
      boton.classList.add("seleccionado")
    });
    respuestasDiv.appendChild(boton);
  });
  
  botVerificar.onclick = () => {
  if (numInd === undefined) {
    alert("Seleccioná una opción");
    return;
  }
  callbackRespuesta(casilla, numInd);
};


  modal.style.display = "flex";
}



export function cerrarModal(modal) {
  modal.style.display = 'none'
}

export function mostrarVictoria(modalVictoria, ganadorTexto, mensaje, gano) {
  console.log('[Victoria]', { mensaje, gano })
  ganadorTexto.textContent = mensaje
   ganadorTexto.style.color = ''
  ganadorTexto.style.color = gano ? 'green' : 'red'
  modalVictoria.style.display = 'flex'
}




export function actualizarTurnoUI(jugadorPropio, turnoActual, mensajesDiv, btnTirar, jugadores) {
  if (!jugadorPropio || !turnoActual) {
    btnTirar.disabled = true
    mensajesDiv.textContent = 'Esperando jugadores...'
    return
  }

  if (jugadorPropio.id === turnoActual) {
    btnTirar.disabled = false
    mensajesDiv.textContent = '¡Es tu turno! Podés tirar el dado.'
  } else {
    btnTirar.disabled = true
    const jugadorEnTurno = jugadores.find(j => j.id === turnoActual)
    mensajesDiv.textContent = `Es el turno de ${jugadorEnTurno ? jugadorEnTurno.nombre : 'otro jugador'}.`
  }
}




