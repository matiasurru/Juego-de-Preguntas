import { Router } from 'express'
import * as juegoControlador from '../controlador/juegoControlador.js'

const router = Router()

router.post('/crearPartida', juegoControlador.crearPartida)
router.post('/unirse', juegoControlador.unirse)
router.get('/estado', juegoControlador.estado)
router.post('/tirarDado', juegoControlador.tirarDado)
router.post('/responderPregunta', juegoControlador.responderPregunta)
router.post('/reiniciarJuego', juegoControlador.reiniciarJuego)
router.post('/ping', juegoControlador.ping)
router.get('/partida/:partidaId/tiempo', juegoControlador.obtenerTiempoRestante)

export default router
