import { createRoot } from 'react-dom/client';
import 'maplibre-gl/dist/maplibre-gl.css';
import './styles.css';
import { MapView } from './MapView';

createRoot(document.getElementById('root')!).render(<MapView />);
