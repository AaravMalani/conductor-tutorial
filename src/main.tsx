import { createRoot } from 'react-dom/client';
import { ConductorTutorial } from './tutorial/ConductorTutorial';
import './tutorial/tutorial.css';
import './shell.css';
createRoot(document.getElementById('root')!).render(<ConductorTutorial />);
