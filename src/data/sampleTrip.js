import { generateTrip } from '../services/simulator.js'

// Default trip used by the Replay and Analytics pages until real data exists.
export const sampleTrip = generateTrip({ points: 240, intervalSec: 15, seed: 7 })