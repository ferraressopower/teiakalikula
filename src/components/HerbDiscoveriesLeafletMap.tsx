import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { HerbDiscovery } from '@/hooks/useHerbDiscoveries';
import 'leaflet/dist/leaflet.css';

// Corrigir ícones padrão do Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface HerbDiscoveriesLeafletMapProps {
  center: [number, number];
  zoom: number;
  discoveries: HerbDiscovery[];
  currentUserId?: string;
  className?: string;
  onDiscoveryClick?: (discovery: HerbDiscovery) => void;
}

// Função para criar marcador customizado para descobertas
const createDiscoveryMarker = (discovery: HerbDiscovery, isValidated: boolean = false) => {
  const firstPhoto = discovery.photos && discovery.photos.length > 0 ? discovery.photos[0] : null;
  
  const markerHtml = firstPhoto ? `
    <div class="relative">
      <div class="w-10 h-10 rounded-full border-3 ${
        isValidated 
          ? 'border-green-500' 
          : 'border-primary'
      } shadow-lg overflow-hidden">
        <img 
          src="${firstPhoto}" 
          alt="${discovery.name_popular}"
          class="w-full h-full object-cover rounded-full"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        />
        <div class="w-full h-full rounded-full ${
          isValidated 
            ? 'bg-green-100' 
            : 'bg-primary/10'
        } flex items-center justify-center" style="display: none;">
          <span class="text-lg">${isValidated ? '🌿' : '🔍'}</span>
        </div>
      </div>
      <div class="absolute -bottom-1 -right-1 w-3 h-3 ${
        isValidated ? 'bg-green-500' : 'bg-primary'
      } rounded-full border-2 border-white shadow-sm"></div>
    </div>
  ` : `
    <div class="relative">
      <div class="w-10 h-10 rounded-full border-3 ${
        isValidated 
          ? 'border-green-500 bg-green-100' 
          : 'border-primary bg-primary/10'
      } shadow-lg flex items-center justify-center">
        <span class="text-lg">${isValidated ? '🌿' : '🔍'}</span>
      </div>
      <div class="absolute -bottom-1 -right-1 w-3 h-3 ${
        isValidated ? 'bg-green-500' : 'bg-primary'
      } rounded-full border-2 border-white shadow-sm"></div>
    </div>
  `;
  
  return L.divIcon({
    html: markerHtml,
    className: 'custom-discovery-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
};

// Função para aplicar deslocamento de privacidade e clustering
const processDiscoveries = (discoveries: HerbDiscovery[]): HerbDiscovery[] => {
  const processed: HerbDiscovery[] = [];
  const proximityThreshold = 0.01; // ~1km

  discoveries.forEach(discovery => {
    if (!discovery.latitude || !discovery.longitude) return;

    // Verificar se há descobertas próximas
    const nearby = processed.filter(p => {
      if (!p.latitude || !p.longitude) return false;
      const distance = Math.sqrt(
        Math.pow(p.latitude - discovery.latitude!, 2) + 
        Math.pow(p.longitude - discovery.longitude!, 2)
      );
      return distance < proximityThreshold;
    });

    if (nearby.length > 0) {
      // Aplicar pequeno deslocamento para evitar sobreposição
      const offset = (nearby.length * 0.002) * (Math.random() > 0.5 ? 1 : -1);
      processed.push({
        ...discovery,
        latitude: discovery.latitude + offset,
        longitude: discovery.longitude + offset
      });
    } else {
      // Aplicar deslocamento de privacidade (100-200m)
      const privacyOffset = 0.001 + (Math.random() * 0.001);
      const angle = Math.random() * 2 * Math.PI;
      
      processed.push({
        ...discovery,
        latitude: discovery.latitude + (privacyOffset * Math.cos(angle)),
        longitude: discovery.longitude + (privacyOffset * Math.sin(angle))
      });
    }
  });

  return processed;
};

export function HerbDiscoveriesLeafletMap({
  center,
  zoom,
  discoveries,
  currentUserId,
  className = '',
  onDiscoveryClick
}: HerbDiscoveriesLeafletMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    // Inicializar mapa
    const map = L.map(mapContainer.current).setView(center, zoom);
    mapRef.current = map;

    // Adicionar camada de tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Adicionar controles
    map.addControl(new L.Control.Zoom({ position: 'topright' }));

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center, zoom]);

  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;
    
    // Limpar marcadores existentes
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Processar descobertas para clustering e privacidade
    const processedDiscoveries = processDiscoveries(discoveries);

    // Adicionar marcadores das descobertas
    processedDiscoveries.forEach(discovery => {
      if (!discovery.latitude || !discovery.longitude) return;

      const marker = L.marker(
        [discovery.latitude, discovery.longitude],
        { 
          icon: createDiscoveryMarker(discovery, discovery.is_validated)
        }
      );

      // Popup com informações da descoberta
      const popupContent = `
        <div class="p-3 min-w-[250px]">
          <div class="flex items-start justify-between mb-2">
            <h3 class="font-semibold text-lg">${discovery.name_popular}</h3>
            ${discovery.is_validated ? '<span class="text-green-600 text-sm font-medium">✓ Validado</span>' : ''}
          </div>
          
          ${discovery.name_scientific ? `<p class="text-sm text-gray-600 italic mb-2">${discovery.name_scientific}</p>` : ''}
          
          <p class="text-sm mb-3 line-clamp-3">${discovery.description}</p>
          
          <div class="text-xs text-gray-500 mb-3">
            <p>📍 ${discovery.location}</p>
            <p>👤 ${discovery.profiles?.display_name || 'Usuário'}</p>
            <p>📊 ${discovery.validation_score} votos</p>
          </div>

          ${discovery.tags && discovery.tags.length > 0 ? `
            <div class="flex flex-wrap gap-1 mb-3">
              ${discovery.tags.slice(0, 3).map(tag => 
                `<span class="px-2 py-1 bg-gray-100 text-xs rounded">${tag}</span>`
              ).join('')}
              ${discovery.tags.length > 3 ? `<span class="text-xs text-gray-500">+${discovery.tags.length - 3} mais</span>` : ''}
            </div>
          ` : ''}
          
          <button 
            class="w-full mt-2 px-3 py-2 bg-primary text-primary-foreground rounded text-sm hover:bg-primary/90 transition-colors"
            onclick="window.openDiscoveryDetail('${discovery.id}')"
          >
            Ver Detalhes
          </button>
        </div>
      `;

      marker.bindPopup(popupContent);

      // Evento de clique
      marker.on('click', () => {
        onDiscoveryClick?.(discovery);
      });

      marker.addTo(map);
    });

    // Função global para abrir detalhes da descoberta
    (window as any).openDiscoveryDetail = (discoveryId: string) => {
      const discovery = discoveries.find(d => d.id === discoveryId);
      if (discovery) {
        onDiscoveryClick?.(discovery);
      }
    };

  }, [discoveries, onDiscoveryClick]);

  return (
    <div ref={mapContainer} className={`h-full w-full ${className}`} />
  );
}