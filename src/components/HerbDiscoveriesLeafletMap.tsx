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
      <div class="w-12 h-12 rounded-full ring-4 ${
        isValidated 
          ? 'ring-emerald-500' 
          : 'ring-emerald-500'
      } shadow-xl overflow-hidden" style="background-image:url('${firstPhoto}'); background-size: cover; background-position: center;">
      </div>
      <div class="absolute -bottom-1 -right-1 w-4 h-4 ${
        isValidated ? 'bg-emerald-500' : 'bg-emerald-500'
      } rounded-full border-2 border-white shadow-lg"></div>
      ${isAdmin ? `
        <div class="absolute -top-1 -left-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full border-2 border-white shadow-lg cursor-pointer flex items-center justify-center discovery-delete-btn" data-discovery-id="${discovery.id}">
          <span class="text-white text-xs font-bold">×</span>
        </div>
      ` : ''}
    </div>
  ` : `
    <div class="relative">
      <div class="w-12 h-12 rounded-full ring-4 ring-emerald-500 shadow-xl overflow-hidden bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center">
        <span class="text-emerald-800 font-bold text-lg">🌿</span>
      </div>
      <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-lg"></div>
      ${isAdmin ? `
        <div class="absolute -top-1 -left-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full border-2 border-white shadow-lg cursor-pointer flex items-center justify-center discovery-delete-btn" data-discovery-id="${discovery.id}">
          <span class="text-white text-xs font-bold">×</span>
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

// Função para processar descobertas - mantém posições exatas
const processDiscoveries = (discoveries: HerbDiscovery[]): HerbDiscovery[] => {
  console.log(`[HerbDiscoveriesMap] Input discoveries:`, discoveries.map(d => ({
    id: d.id,
    name: d.name_popular,
    lat: d.latitude,
    lng: d.longitude
  })));
  
  const processed: HerbDiscovery[] = [];
  const positionMap = new Map<string, number>();
  
  discoveries.forEach(discovery => {
    if (discovery.latitude === null || discovery.longitude === null) return;
    
    // Use exact coordinates without privacy displacement
    const key = `${discovery.latitude.toFixed(6)}_${discovery.longitude.toFixed(6)}`;
    const count = positionMap.get(key) || 0;
    positionMap.set(key, count + 1);

    // Only add minimal offset for overlapping discoveries at exact same location
    const clusterOffset = count * 0.00005; // ~5 meters offset for overlapping pins
    
    processed.push({
      ...discovery,
      latitude: discovery.latitude + clusterOffset,
      longitude: discovery.longitude + clusterOffset
    });
  });
  
  console.log(`[HerbDiscoveriesMap] Valid discoveries with coordinates: ${processed.length}`);
  return processed;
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
  const adjustingMarkerRef = useRef<L.Marker | null>(null);
  const adjustingCircleRef = useRef<L.Circle | null>(null);
  const originalPositionRef = useRef<[number, number] | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const adjustUIRef = useRef<HTMLDivElement | null>(null);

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

    markersRef.current.clear();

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

      const isOwner = discovery.user_id === currentUserId;
      
      // Popup com informações da descoberta (estilo modal do Mapa de Trocas)
      const popupContent = `
        <div class="w-64 p-2">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-full overflow-hidden border-2 border-emerald-400">
              ${discovery.profiles?.avatar_url 
                ? `<img src="${discovery.profiles.avatar_url}" alt="User" class="w-full h-full object-cover" />` 
                : `<div class="w-full h-full bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center text-emerald-800 text-xs">🌿</div>`}
            </div>
            <div class="flex flex-col">
              <div class="font-semibold text-sm text-green-800">${discovery.profiles?.display_name || 'Usuário'}</div>
              ${discovery.is_validated ? '<div class="text-xs text-green-600">✓ Validado pela comunidade</div>' : '<div class="text-xs text-gray-500">Aguardando validação</div>'}
            </div>
          </div>
          
          <div class="space-y-2 text-xs bg-gradient-to-r from-green-50 to-emerald-50 p-3 rounded-lg border border-green-200">
            <div class="flex items-center gap-2">
              <span class="text-green-600 font-medium">🌿 Nome:</span> 
              <span class="text-gray-700">${discovery.name_popular}</span>
            </div>
            ${discovery.name_scientific ? `
            <div class="flex items-center gap-2">
              <span class="text-emerald-600 font-medium">🔬 Científico:</span> 
              <span class="text-gray-700 italic">${discovery.name_scientific}</span>
            </div>
            ` : ''}
            <div class="flex items-center gap-2 text-gray-500">
              <span>📍</span> <span>${discovery.location}</span>
            </div>
            <div class="flex items-center gap-2 text-gray-500">
              <span>📊</span> <span>${discovery.validation_score} votos</span>
            </div>
          </div>
          
          ${isOwner ? `
            <button 
              class="adjust-discovery-pin-btn w-full mt-3 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-all border border-emerald-200 flex items-center justify-center gap-1"
              data-discovery-id="${discovery.id}"
              data-lat="${discovery.latitude}"
              data-lng="${discovery.longitude}"
            >
              <span>📍</span> <span>Ajustar localização</span>
            </button>
          ` : ''}
          
          <button 
            class="view-discovery-details-btn w-full mt-3 px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-medium hover:from-emerald-600 hover:to-green-700 transition-all shadow-md"
            data-discovery-id="${discovery.id}"
          >
            🔍 Ver mais informações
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
      markersRef.current.set(discovery.id, marker);
    });

    // Adicionar event listeners para botões do popup
    const onPopupOpen = (e: L.LeafletEvent) => {
      const popup = (e as any).popup as L.Popup;
      const content = popup.getElement();
      if (!content) return;
      
      // Botão "Ver mais informações"
      const viewDetailsBtn = content.querySelector<HTMLButtonElement>(".view-discovery-details-btn");
      if (viewDetailsBtn && onDiscoveryClick) {
        viewDetailsBtn.addEventListener("click", () => {
          const discoveryId = viewDetailsBtn.getAttribute("data-discovery-id")!;
          const discovery = discoveries.find(d => d.id === discoveryId);
          if (discovery) {
            onDiscoveryClick(discovery);
            map.closePopup();
          }
        });
      }
      
      // Botão deletar (admin)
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

      // Event listener para ajuste de pin
      const adjustPinBtn = content.querySelector<HTMLButtonElement>(".adjust-discovery-pin-btn");
      if (adjustPinBtn) {
        adjustPinBtn.addEventListener("click", () => {
          const lat = parseFloat(adjustPinBtn.getAttribute("data-lat")!);
          const lng = parseFloat(adjustPinBtn.getAttribute("data-lng")!);
          const discoveryId = adjustPinBtn.getAttribute("data-discovery-id")!;
          
          originalPositionRef.current = [lat, lng];
          
          // Create draggable marker
          if (adjustingMarkerRef.current) {
            map.removeLayer(adjustingMarkerRef.current);
          }
          if (adjustingCircleRef.current) {
            map.removeLayer(adjustingCircleRef.current);
          }
          
          const maxRadius = 50; // 50 meters
          adjustingCircleRef.current = L.circle([lat, lng], {
            radius: maxRadius,
            color: '#10b981',
            fillColor: '#10b981',
            fillOpacity: 0.1,
            weight: 2,
          }).addTo(map);
          
          adjustingMarkerRef.current = L.marker([lat, lng], {
            draggable: true,
            autoPan: true,
          }).addTo(map);
          
          adjustingMarkerRef.current.on('drag', (e) => {
            const marker = e.target as L.Marker;
            const markerLatLng = marker.getLatLng();
            const center = L.latLng(originalPositionRef.current!);
            const distance = center.distanceTo(markerLatLng);
            
            if (distance > maxRadius) {
              const bearing = Math.atan2(
                markerLatLng.lng - center.lng,
                markerLatLng.lat - center.lat
              );
              const latOffset = (maxRadius / 111320) * Math.cos(bearing);
              const lngOffset = (maxRadius / (111320 * Math.cos(center.lat * Math.PI / 180))) * Math.sin(bearing);
              
              marker.setLatLng([
                center.lat + latOffset,
                center.lng + lngOffset
              ]);
            }
          });
          
          // Update button to confirm (keep text, but use floating confirm UI to stay visible)
          adjustPinBtn.innerHTML = '<span>✅</span> <span>Confirmar localização</span>';
          adjustPinBtn.classList.remove('bg-emerald-50', 'text-emerald-700', 'hover:bg-emerald-100', 'border-emerald-200');
          adjustPinBtn.classList.add('bg-green-500', 'text-white', 'hover:bg-green-600');
          
          // Create floating confirm button (visible during drag)
          if (adjustUIRef.current) {
            document.body.removeChild(adjustUIRef.current);
            adjustUIRef.current = null;
          }
          const ui = document.createElement('div');
          ui.className = 'fixed inset-x-0 bottom-4 flex justify-center z-[10000] pointer-events-none';
          ui.innerHTML = `
            <button class="confirm-adjust-btn pointer-events-auto px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm shadow-lg">
              ✅ Confirmar localização
            </button>
          `;
          document.body.appendChild(ui);
          adjustUIRef.current = ui;
          
          const confirmBtn = ui.querySelector<HTMLButtonElement>('.confirm-adjust-btn')!;
          confirmBtn.addEventListener('click', async () => {
            if (!adjustingMarkerRef.current) return;
            const newPos = adjustingMarkerRef.current.getLatLng();

            const { supabase } = await import("@/integrations/supabase/client");
            const { error } = await supabase
              .from('herb_discoveries')
              .update({
                latitude: newPos.lat,
                longitude: newPos.lng
              })
              .eq('id', discoveryId);

            if (!error) {
              const orig = markersRef.current.get(discoveryId);
              if (orig) {
                orig.setLatLng(newPos);
              }
              const toast = document.createElement('div');
              toast.innerHTML = '📍 Localização atualizada com sucesso!';
              toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-[10000] animate-in slide-in-from-top';
              document.body.appendChild(toast);
              setTimeout(() => toast.remove(), 3000);
            }

            if (adjustingMarkerRef.current) {
              map.removeLayer(adjustingMarkerRef.current);
            }
            if (adjustingCircleRef.current) {
              map.removeLayer(adjustingCircleRef.current);
            }
            adjustingMarkerRef.current = null;
            adjustingCircleRef.current = null;

            if (adjustUIRef.current) {
              document.body.removeChild(adjustUIRef.current);
              adjustUIRef.current = null;
            }
          });
        });
      }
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