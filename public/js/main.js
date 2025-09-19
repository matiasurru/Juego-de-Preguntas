import * as API from './api.js'
import * as UI from './ui.js'

const seccionUnirse = document.getElementById('seccionUnirse')
const inputNombre = document.getElementById('nombre')
const inputColor = document.getElementById('color')
const inputPartidaId = document.getElementById('inputPartidaId')
const btnUnirse = document.getElementById('btnUnirse')
const codigoPartida = document.getElementById("codigoPartida")
const nombreJugador = document.getElementById("nombreJugador")

const tableroDiv = document.getElementById('tablero')
const btnTirar = document.getElementById('btnTirar')

const caraDado = document.getElementById('caraDado')
const mensajesDiv = document.getElementById('mensajes')
const errorDiv = document.getElementById('error')

const modalPregunta = document.getElementById('pregunta')
const textoPregunta = document.getElementById('textoPregunta')
const respuestasDiv = document.getElementById('respuestas')


const modalVictoria = document.getElementById('victoria')
const ganadorTexto = document.getElementById('ganadorTexto')
const btnReinicioModal = document.getElementById('btnReinicio')

let partidaId = null
let jugadorPropio = null
let estadoActual = null

function actualizarTemporizador(partid,jugadorId) {
  setInterval(async () => {
    try {
      const res = await fetch(`/api/partida/${partid}/tiempo?jugadorId=${jugadorId}`)
      const data = await res.json()
     
      document.getElementById('temporizador').textContent = `Tiempo: ${data.tiempoRestante}s`
      if(data.tiempoRestante < 1){
        UI.cerrarModal(modalPregunta)
      }
    } catch (e) {
      console.error('Error al obtener tiempo:', e)
    }
  }, 1000)
}


async function crearYUnirse(nombre, color) {
  try {
    const data = await API.crearPartida()
    partidaId = data  
    console.log('Partida creada con ID:', partidaId)
    await unirseAPartida(nombre, color, partidaId)
  } catch (error) {
    UI.mostrarError(errorDiv, error.message)
  }
}



async function unirseAPartida(nombre, color, idPartida) {
  try {
    console.log(idPartida)
    
    const respuesta = await API.unirse(nombre, color, idPartida)
    codigoPartida.innerHTML = idPartida
    nombreJugador.innerHTML = nombre
    nombreJugador.style.color = color
    jugadorPropio = { id: respuesta.id, nombre, color }
    partidaId = idPartida
    estadoActual = respuesta

    UI.renderTablero(estadoActual.tablero, estadoActual.jugadores, tableroDiv)
    UI.actualizarTurnoUI(jugadorPropio, estadoActual.turnoActual, mensajesDiv, btnTirar, estadoActual.jugadores)

    seccionUnirse.style.display = 'none'
    mensajesDiv.textContent = ''
    errorDiv.innerHTML = ''

    iniciarPing()
    iniciarChequeoEstado()
    
  } catch (error) {
    errorDiv.innerHTML = ""
    UI.mostrarError(errorDiv, error.message)
  }
}


btnUnirse.onclick = async () => {
  const nombre = inputNombre.value.trim()
  const color = inputColor.value
  const id = inputPartidaId.value.trim()

  if (!nombre || !color) {
    UI.mostrarError(errorDiv, 'Completa nombre y color')
    return
  }

  try {
    if (id) {
      await unirseAPartida(nombre, color, id)
    } else {
      await crearYUnirse(nombre, color)
    }

    if (!partidaId || !jugadorPropio) {
      throw new Error("No se pudo unir a la partida correctamente.")
    }

    actualizarTemporizador(partidaId, jugadorPropio.id)
  } catch (error) {
    UI.mostrarError(errorDiv, error.message)
  }
}



btnTirar.onclick = async () => {
  if (!jugadorPropio || !partidaId) return
  try {
    const resultado = await API.tirarDado(partidaId, jugadorPropio.id)
    UI.mostrarDado(caraDado, resultado.dado)

    if (resultado.error) {
      UI.mostrarMensaje(mensajesDiv, resultado.error)
      actualizarEstado()
      return
    }

    if (resultado.pregunta) {
      UI.mostrarPregunta(resultado.pregunta, resultado.casilla, textoPregunta, respuestasDiv, modalPregunta, async (casilla, respuestaIndex) => {
        const data = await API.responderPregunta(partidaId, jugadorPropio.id, casilla, respuestaIndex)
        UI.cerrarModal(modalPregunta)
        
       if(!data.correcto){
          UI.mostrarError(errorDiv, "Respuesta Incorrecta")
          actualizarEstado()
          return;
          
        }
    

        if (data.ganador) {
         
          actualizarEstado()
          return
        }

        UI.mostrarMensaje(mensajesDiv, data.correcto ? 'Respuesta correcta!' : data.mensaje || 'Respuesta incorrecta.')
        actualizarEstado()
      })
    } else {
      UI.mostrarMensaje(mensajesDiv, resultado.mensaje || 'Avanzaste sin pregunta.')
      actualizarEstado()
    }
  } catch (error) {
    UI.mostrarError(errorDiv, error.message)
  }
}




btnReinicioModal.onclick = async () => {
  if (!partidaId) return
  await API.reiniciarJuego(partidaId)
  location.reload()
}


async function actualizarEstado() {
  if (!partidaId) return
  try {
     
    const data = await API.obtenerEstado(partidaId)
    if (data.error) {
      UI.mostrarError(errorDiv, data.error)
      return
    }
    estadoActual = data
    UI.renderTablero(data.tablero, data.jugadores, tableroDiv)
    UI.actualizarTurnoUI(jugadorPropio, data.turnoActual, mensajesDiv, btnTirar, data.jugadores)
    if (data.ganador) {
      const gano = jugadorPropio?.nombre === data.ganador
      var gan = "";
      if(gano){
         gan = "Ganaste la partida!!"
      }
      else{
        gan = "Has perdido :("
      }
      data.mensaje = `${jugadorPropio.nombre} - ${gan} `
      UI.mostrarVictoria(modalVictoria, ganadorTexto, data.mensaje, gano   )
    }
  } catch (error) {
    UI.mostrarError(errorDiv, error.message)
  }
}


function iniciarPing() {
  setInterval(() => {
    if (jugadorPropio && partidaId) {
      API.ping(partidaId, jugadorPropio.id).catch(() => {
        UI.mostrarError(errorDiv, 'No se pudo actualizar ping')
      })
    }
  }, 5000)
}



function iniciarChequeoEstado() {
  setInterval(actualizarEstado, 2000)
}
