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
  userRole?: string;
  className?: string;
  onDiscoveryClick?: (discovery: HerbDiscovery) => void;
  onDeleteDiscovery?: (discoveryId: string) => void;
}

// Função para criar marcador customizado para descobertas
const createDiscoveryMarker = (discovery: HerbDiscovery, isValidated: boolean = false, isAdmin: boolean = false) => {
  const firstPhoto = discovery.photos && discovery.photos.length > 0 ? discovery.photos[0] : null;
  
  const markerHtml = firstPhoto ? `
    <div class="relative">
      <div class="w-12 h-12 rounded-full border-4 border-amber-800 shadow-2xl overflow-hidden relative" style="background: linear-gradient(145deg, #8B4513, #CD853F); background-image:url('${firstPhoto}'); background-size: cover; background-position: center;">
        <div class="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-amber-900/20"></div>
      </div>
      <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full border-2 border-amber-100 shadow-lg"></div>
      <div class="absolute -top-2 -left-2 text-amber-800 text-lg filter drop-shadow-lg">🌿</div>
      ${isAdmin ? `
        <div class="absolute -top-1 -left-1 w-5 h-5 bg-gradient-to-br from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 rounded-full border-2 border-amber-100 shadow-lg cursor-pointer flex items-center justify-center discovery-delete-btn" data-discovery-id="${discovery.id}">
          <span class="text-amber-50 text-xs font-bold">×</span>
        </div>
      ` : ''}
    </div>
  ` : `
    <div class="relative">
      <div class="w-12 h-12 rounded-full border-4 border-amber-800 shadow-2xl overflow-hidden bg-gradient-to-br from-amber-100 via-amber-200 to-amber-300 flex items-center justify-center relative">
        <div class="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-amber-900/20"></div>
        <span class="text-amber-900 font-bold text-lg filter drop-shadow-sm relative z-10">🌿</span>
      </div>
      <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full border-2 border-amber-100 shadow-lg"></div>
      ${isAdmin ? `
        <div class="absolute -top-1 -left-1 w-5 h-5 bg-gradient-to-br from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 rounded-full border-2 border-amber-100 shadow-lg cursor-pointer flex items-center justify-center discovery-delete-btn" data-discovery-id="${discovery.id}">
          <span class="text-amber-50 text-xs font-bold">×</span>
        </div>
      ` : ''}
    </div>
  `;
  
  return L.divIcon({
    html: markerHtml,
    className: 'custom-discovery-marker',
    iconSize: [48, 48],
    iconAnchor: [24, 48],
    popupAnchor: [0, -48]
  });
};

// Função para manter posições exatas das descobertas
const processDiscoveries = (discoveries: HerbDiscovery[]): HerbDiscovery[] => {
  console.log(`[HerbDiscoveriesMap] Input discoveries:`, discoveries.map(d => ({
    id: d.id,
    name: d.name_popular,
    lat: d.latitude,
    lng: d.longitude
  })));
  
  // Retorna as descobertas exatamente como estão, sem deslocamento de privacidade
  const validDiscoveries = discoveries.filter(discovery => 
    discovery.latitude !== null && 
    discovery.longitude !== null
  );
  
  console.log(`[HerbDiscoveriesMap] Valid discoveries with coordinates: ${validDiscoveries.length}`);
  return validDiscoveries;
};

export function HerbDiscoveriesLeafletMap({
  center,
  zoom,
  discoveries,
  currentUserId,
  userRole,
  className = '',
  onDiscoveryClick,
  onDeleteDiscovery
}: HerbDiscoveriesLeafletMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    // Inicializar mapa
    const map = L.map(mapContainer.current).setView(center, zoom);
    mapRef.current = map;

    // Adicionar camada de tiles com estilo retro
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: '© Esri'
    }).addTo(map);

    // Overlay com filtro sépia para aparência de pergaminho antigo
    const sepiaOverlay = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      opacity: 0.7,
      className: 'sepia-overlay'
    }).addTo(map);

    // Adicionar CSS personalizado para o mapa
    const style = document.createElement('style');
    style.textContent = `
      .sepia-overlay {
        filter: sepia(70%) hue-rotate(20deg) saturate(1.2) brightness(0.8) contrast(1.1);
        mix-blend-mode: multiply;
      }
      
      .leaflet-container {
        background: linear-gradient(135deg, #8B4513 0%, #D2691E 25%, #DEB887 50%, #8FBC8F 75%, #A0522D 100%);
        font-family: 'Cinzel', 'Times New Roman', serif;
      }
      
      .leaflet-control-zoom a {
        background: rgba(139, 69, 19, 0.9) !important;
        border: 2px solid #8B4513 !important;
        color: #F5E6D3 !important;
        font-weight: bold;
        text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        border-radius: 8px !important;
      }
      
      .leaflet-control-zoom a:hover {
        background: rgba(160, 82, 45, 0.95) !important;
        transform: scale(1.05);
        transition: all 0.2s ease;
      }
      
      .leaflet-popup-content-wrapper {
        background: linear-gradient(145deg, #F5E6D3, #E6D3B7) !important;
        border: 3px solid #8B4513 !important;
        border-radius: 15px !important;
        box-shadow: 0 8px 25px rgba(0,0,0,0.4), inset 0 1px 3px rgba(255,255,255,0.3) !important;
        font-family: 'Cinzel', 'Times New Roman', serif;
        position: relative;
      }
      
      .leaflet-popup-content-wrapper::before {
        content: '';
        position: absolute;
        top: -2px;
        left: -2px;
        right: -2px;
        bottom: -2px;
        background: linear-gradient(45deg, #8B4513, #CD853F, #8B4513);
        border-radius: 17px;
        z-index: -1;
      }
      
      .leaflet-popup-content {
        margin: 15px !important;
        color: #4A4A4A !important;
      }
      
      .leaflet-popup-tip {
        background: #F5E6D3 !important;
        border: 2px solid #8B4513 !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3) !important;
      }
      
      .custom-discovery-marker {
        filter: drop-shadow(0 4px 8px rgba(0,0,0,0.4));
      }
    `;
    document.head.appendChild(style);

    // Adicionar controles
    map.addControl(new L.Control.Zoom({ position: 'bottomright' }));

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
    console.log(`[HerbDiscoveriesMap] Processing ${discoveries.length} discoveries, filtered to ${processedDiscoveries.length} with valid coordinates`);

    // Adicionar marcadores das descobertas
    processedDiscoveries.forEach(discovery => {
      if (!discovery.latitude || !discovery.longitude) return;

      const isAdmin = userRole === 'admin';
      console.log(`[HerbDiscoveriesMap] Adding marker for discovery ${discovery.id} at [${discovery.latitude}, ${discovery.longitude}]`);
      
      const marker = L.marker(
        [discovery.latitude, discovery.longitude],
        { 
          icon: createDiscoveryMarker(discovery, discovery.is_validated, isAdmin)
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
            class="w-full mt-2 px-3 py-2 bg-emerald-500 text-white rounded text-sm hover:bg-emerald-600 transition-colors"
            onclick="window.openDiscoveryDetail('${discovery.id}')"
          >
            Ver Detalhes
          </button>
          
          ${isAdmin ? `
            <button 
              class="admin-delete-discovery-btn w-full mt-2 px-2 py-1 rounded bg-red-500 text-white text-xs hover:bg-red-600 transition-colors"
              data-discovery-id="${discovery.id}"
            >
              🗑️ Excluir (Admin)
            </button>
          ` : ''}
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

    // Adicionar event listeners para botões de deletar
    const onPopupOpen = (e: L.LeafletEvent) => {
      const popup = (e as any).popup as L.Popup;
      const content = popup.getElement();
      if (!content) return;
      
      const deleteBtn = content.querySelector<HTMLButtonElement>(".admin-delete-discovery-btn");
      if (deleteBtn && onDeleteDiscovery) {
        deleteBtn.addEventListener("click", async () => {
          const discoveryId = deleteBtn.getAttribute("data-discovery-id")!;
          if (confirm('Tem certeza que deseja excluir esta descoberta?')) {
            console.log(`[HerbDiscoveriesMap] Admin deleting discovery: ${discoveryId}`);
            onDeleteDiscovery(discoveryId);
            map.closePopup();
          }
        });
      }

      // Event listener para botões X no marcador
      const markerDeleteBtns = content.querySelectorAll<HTMLButtonElement>(".discovery-delete-btn");
      markerDeleteBtns.forEach(btn => {
        if (btn && onDeleteDiscovery) {
          btn.addEventListener("click", async (event) => {
            event.stopPropagation();
            const discoveryId = btn.getAttribute("data-discovery-id")!;
            if (confirm('Tem certeza que deseja excluir esta descoberta?')) {
              console.log(`[HerbDiscoveriesMap] Admin deleting discovery via X button: ${discoveryId}`);
              onDeleteDiscovery(discoveryId);
              map.closePopup();
            }
          });
        }
      });
    };

    map.on("popupopen", onPopupOpen);

    return () => {
      map.off("popupopen", onPopupOpen);
    };

  }, [discoveries, onDiscoveryClick, userRole, onDeleteDiscovery]);

  return (
    <div ref={mapContainer} className={`h-full w-full ${className}`} />
  );
}