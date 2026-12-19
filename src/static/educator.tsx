import { createRoot } from 'react-dom/client'
import '@/app/globals.css'
import Workspace from '@/components/educator/Workspace'

createRoot(document.getElementById('root')!).render(<Workspace host="pages"/>)
