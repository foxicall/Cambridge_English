// Only API handlers need the entire bank. Browsers register one level at a time.
import { registerScenarios } from '@/lib/exam'
import { allScenarios } from '@/lib/qbank/all'

registerScenarios(allScenarios)
