// Tooling and server validation only. Client pages import catalog.ts.
import flyers from '../../data/exams/qbank/flyers'
import ket from '../../data/exams/qbank/ket'
import pet from '../../data/exams/qbank/pet'
import fce from '../../data/exams/qbank/fce'
import cae from '../../data/exams/qbank/cae'
import cpe from '../../data/exams/qbank/cpe'

export const allScenarios = [...flyers, ...ket, ...pet, ...fce, ...cae, ...cpe]
