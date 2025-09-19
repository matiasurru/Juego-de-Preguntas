export async function crearPartida() {
  const res = await fetch('/api/crearPartida', {
    method: 'POST',
  })
  if (!res.ok) throw new Error('Error creando partida')
  const data = await res.json()
  return data.partidaId
}


export async function unirse(nombre, color, partidaId) {
  
  const res = await fetch('/api/unirse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, color, partidaId })  
  })
  if (!res.ok) throw new Error((await res.json()).error || 'Error al unirse')
  return res.json()
}


export async function tirarDado(partidaId, id) {
  const res = await fetch('/api/tirarDado', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ partidaId, id })
  })
  if (!res.ok) throw new Error((await res.json()).error || 'Error tirando dado')
  return res.json()
}

export async function responderPregunta(partidaId, id, casilla, respuestaIndex) {
  const res = await fetch('/api/responderPregunta', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ partidaId, id, casilla, respuestaIndex })
  })
  if (!res.ok) throw new Error((await res.json()).error || 'Error respondiendo pregunta')
  return res.json()
}

export async function obtenerEstado(partidaId) {
  const res = await fetch(`/api/estado?partidaId=${encodeURIComponent(partidaId)}`)
  if (!res.ok) throw new Error('Error obteniendo estado')
  return res.json()
}

export async function ping(partidaId, id) {
  const res = await fetch('/api/ping', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ partidaId, id })
  })
  return res.ok
}



export async function reiniciarJuego(partidaId) {
  const res = await fetch('/api/reiniciarJuego', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ partidaId })
  })
  if (!res.ok) throw new Error('Error al reiniciar juego')
  return res.json()
}
