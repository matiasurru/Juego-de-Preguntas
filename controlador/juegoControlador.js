import * as logica from '../logica/juegoLogica.js'


export async function crearPartida(req, res) {
  try {
    const partidaId = await logica.crearPartida()
    res.json({ partidaId })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al crear partida' })
  }
}


export function unirse(req, res) {
  console.log('Cuerpo recibido en /unirse:', req.body) 
  const { nombre, color, partidaId } = req.body
  if (!nombre || !color || !partidaId) {
    return res.status(400).json({ error: 'Faltan datos: nombre, color o partidaId' })
  }
  const result = logica.agregarJugador(nombre, color, partidaId)
  if (!result.success) {
    return res.status(400).json({ error: result.error })
  }
  res.json({ id: result.id, partidaId, ...logica.obtenerEstado(partidaId) })
}


export function tirarDado(req, res) {
  const { partidaId, id } = req.body
  if (!partidaId || !id) return res.status(400).json({ error: 'Faltan partidaId o id' })
  const result = logica.tirarDado(partidaId, id)
  if (result.error) return res.status(400).json({ error: result.error })
  res.json(result)
}


export function responderPregunta(req, res) {
  const { partidaId, id, casilla, respuestaIndex } = req.body
  if (!partidaId || !id || !casilla || respuestaIndex === undefined) {
    return res.status(400).json({ error: 'Faltan datos en el cuerpo' })
  }
  const result = logica.responderPregunta(partidaId, id, casilla, respuestaIndex)
  if (result.error) return res.status(400).json({ error: result.error })
  res.json(result)
}


export function estado(req, res) {
  const partidaId = req.query.partidaId
  if (!partidaId) return res.status(400).json({ error: 'Falta partidaId' })
  const estado = logica.obtenerEstado(partidaId)
  if (estado.error) return res.status(400).json({ error: estado.error })
  res.json(estado)
}


export function ping(req, res) {
  const { partidaId, id } = req.body
  if (!partidaId || !id) return res.status(400).json({ error: 'Faltan partidaId o id' })
  logica.actualizarPing(partidaId, id)
  res.json({ ok: true })
}




export function reiniciarJuego(req, res) {
  const { partidaId } = req.body
  if (!partidaId) return res.status(400).json({ error: 'Falta partidaId' })
  logica.reiniciarJuego(partidaId)
  res.json({ mensaje: 'Juego reiniciado' })
}

export function obtenerTiempoRestante(req, res) {
  
  const { partidaId } = req.params
  const { jugadorId } = req.query

  const partida = logica.getPartida(partidaId)

  if (!partida) return res.status(404).json({ error: 'Partida no encontrada' })

  const jugador = partida.jugadores.find(j => j.id === jugadorId)
  if (!jugador) return res.status(404).json({ error: 'Jugador no encontrado' })
  res.json({ tiempoRestante: jugador.tiempoRestante || 0 })
}

