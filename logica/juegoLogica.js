
import path from 'path'
import fs from 'fs/promises'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const NUM_CASILLAS = 20
const partidas = new Map()


async function cargarPreguntas() {
  const filePath = path.join(__dirname, '../data/questions.json')
  const data = await fs.readFile(filePath, 'utf-8')
  const todas = JSON.parse(data)
  return todas.sort(() => Math.random() - 0.5).slice(0, NUM_CASILLAS)
}


export async function crearPartida() {
  const id = uuidv4()
  const idCorto = id.slice(0,6);
  const preguntas = await cargarPreguntas()
  const tablero = preguntas.map((p, i) => ({ numero: i + 1, pregunta: p }))

  partidas.set(idCorto, {
    idCorto,
    jugadores: [],
    preguntas,
    tablero,
    turnoIndex: 0,
    juegoActivo: false,
    ganador: null,
  })

  return idCorto
}

function iniciarTemporizador(partidaId,jugadorId) {
  const partida = getPartida(partidaId)
  const jugador = partida?.jugadores.find(j => j.id === jugadorId)
  if (!partida || !jugador) return

  jugador.tiempoRestante = 15

  jugador.temporizador = setInterval(() => {
    jugador.tiempoRestante--

    if (jugador.tiempoRestante <= 0) {
      clearInterval(jugador.temporizador)
      jugador.temporizador = null
      siguienteTurno(partida)
    }
  }, 1000)
}

function reiniciarTemporizador(partidaId,jugadorId) {
  const partida = getPartida(partidaId)
  const jugador = partida?.jugadores.find(j => j.id === jugadorId)
  if (!partida || !jugador) return

  if (jugador.temporizador) {
    clearInterval(jugador.temporizador)
    jugador.temporizador = null
  }

  iniciarTemporizador(partidaId,jugadorId)
}



export function getPartida(partidaId) {
  return partidas.get(partidaId)
}


export function agregarJugador(nombre, color, partidaId) {
  const partida = getPartida(partidaId)
  if (!partida) return { success: false, error: 'Partida no encontrada' }

  if (partida.jugadores.length >= 2) {
    return { success: false, error: 'Partida llena' }
  }

  const id = uuidv4()
  partida.jugadores.push({ id, nombre, color, posicion: 1, conectado: true,tiempoRestante:15,temporizador:null })

  if (partida.jugadores.length === 2) {
    partida.turnoIndex = 0
    partida.juegoActivo = true
    const jugadorEnTurno = partida.jugadores[partida.turnoIndex]
    iniciarTemporizador(partidaId,jugadorEnTurno.id)
  }

  return { success: true, id }
}

function siguienteTurno(partida) {
  if (partida.jugadores.length === 0) return null
  
    partida.turnoIndex = (partida.turnoIndex + 1) % partida.jugadores.length
 
  
 const nuevoJugador = partida.jugadores[partida.turnoIndex]
  reiniciarTemporizador(partida.idCorto, nuevoJugador.id)
  return partida.jugadores[partida.turnoIndex]
}


function verificarGanadorPorAbandono(partida) {
  const conectados = partida.jugadores.filter(j => j.conectado)
  if (conectados.length === 1 ) {
    partida.juegoActivo = false
    partida.ganador = conectados[0].nombre
    partida.jugadores = conectados
    return { ganador: partida.ganador, mensaje: `¡${partida.ganador} ganó por abandono!` }
  }
  return null
}

export function obtenerEstado(partidaId) {
  const partida = getPartida(partidaId)
  if (!partida) return { error: 'Partida no encontrada' }

  return {
    jugadores: partida.jugadores.map(j => ({
      id: j.id,
      nombre: j.nombre,
      color: j.color,
      posicion: j.posicion,
      conectado: j.conectado,
      tiempoRestante: j.tiempoRestante ?? 0
    })),
    turnoActual: partida.jugadores[partida.turnoIndex]?.id ?? null,
    juegoActivo: partida.juegoActivo,
    ganador: partida.ganador,
    mensaje: partida.ganador ? `¡${partida.ganador} ganó la partida!` : null,
    tablero: partida.tablero,
  }
}

export function tirarDado(partidaId, id) {
  const partida = getPartida(partidaId)
  if (!partida || !partida.juegoActivo) return { error: 'Partida no válida' }

  const jugador = partida.jugadores.find(j => j.id === id)
  if (!jugador) return { error: 'Jugador no encontrado' }
  if (partida.jugadores[partida.turnoIndex].id !== id) return { error: 'No es tu turno' }

  const dado = Math.floor(Math.random() * 6) + 1
  const destino = jugador.posicion + dado

  if (destino > NUM_CASILLAS) {
    const siguiente = siguienteTurno(partida)
    reiniciarTemporizador(partida.idCorto, jugador.id)
    return { dado, error: 'Te pasaste, perdés turno', turnoSiguiente: siguiente.id }
  }

  const ocupado = partida.jugadores.some(j => j.posicion === destino)
  if (ocupado) {
    const siguiente = siguienteTurno(partida)
    reiniciarTemporizador(partida.idCorto, jugador.id)
    return { dado, error: 'Casilla ocupada', movimientoDenegado: true, turnoSiguiente: siguiente.id }
  }

  const pregunta = partida.tablero[destino - 1]?.pregunta ?? null
  return { dado, casilla: destino, pregunta }
}

export function responderPregunta(partidaId, id, casilla, respuestaIndex) {
  const partida = getPartida(partidaId)
  if (!partida || !partida.juegoActivo) return { error: 'Partida no válida' }

  const jugador = partida.jugadores.find(j => j.id === id)
  if (!jugador) return { error: 'Jugador no encontrado' }
  if (partida.jugadores[partida.turnoIndex].id !== id) return { error: 'No es tu turno' }

  const pregunta = partida.tablero[casilla - 1]?.pregunta
  if (!pregunta) return { error: 'Pregunta no encontrada' }

  if (pregunta.opciones[respuestaIndex]?.correcta) {
    
    jugador.posicion = casilla
    if (casilla === NUM_CASILLAS) {
      partida.ganador = jugador.nombre
      partida.juegoActivo = false
      clearInterval(partida.temporizador)
      return { ganador: jugador.nombre, mensaje: `¡${jugador.nombre} ganó la partida!` }
    } else {
      const siguiente = siguienteTurno(partida)
      reiniciarTemporizador(partidaId,jugador.id)
      return { correcto: true, turnoSiguiente: siguiente.id }
    }
  } else {
    const siguiente = siguienteTurno(partida)
    reiniciarTemporizador(partidaId,jugador.id)
    return { correcto: false, mensaje: 'Incorrecto', turnoSiguiente: siguiente.id }
  }
}

export function actualizarPing(partidaId, id) {
  
  const partida = getPartida(partidaId)
  
  const jugador = partida?.jugadores.find(j => j.id == id)
  if (jugador) {
    
    jugador.ultimoPing = Date.now()
  }


}


export function reiniciarJuego(partidaId) {
  partidas.delete(partidaId)
}


setInterval(() => {
  const ahora = Date.now()

  for (const [partidaId, partida] of partidas.entries()) {
    let huboCambios = false

    for (const jugador of partida.jugadores) {
      console.log(jugador.conectado)
      console.log(jugador.ultimoPing)
      if (jugador.conectado && jugador.ultimoPing && ahora - jugador.ultimoPing > 10000) {
        console.log(`Jugador inactivo en partida ${partidaId}: ${jugador.nombre}`)
        jugador.conectado = false
        huboCambios = true
      }
    }

    if (huboCambios) {
      const resultado = verificarGanadorPorAbandono(partida)
      if (resultado) {
        console.log(`Resultado por abandono en partida ${partidaId}:`, resultado)
      }
    }
  }
}, 1000)



