import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface HerbTradeMapItem {
  id: string;
  user_id: string;
  has_herb: string;
  wants_herb: string;
  location: string;
  latitude: number;
  longitude: number;
  has_active_chat: boolean;
  profiles?: {
    display_name: string;
    avatar_url?: string | null;
  } | null;
}

interface Props {
  center: [number, number];
  zoom?: number;
  trades: HerbTradeMapItem[];
  currentUserId?: string;
  userRole?: string;
  unreadMessages?: Map<string, number>;
  // Map trade_id -> other participant profile (for active chats)
  participantProfiles?: Map<string, { display_name: string; avatar_url?: string | null }>;
  hasActiveChat?: (tradeId: string) => boolean;
  isUserParticipant?: (tradeId: string) => boolean;
  onInitiateChat?: (tradeId: string, recipientId: string) => void | Promise<void>;
  onDeleteTrade?: (tradeId: string) => void | Promise<void>;
  onOpenChat?: (tradeId: string) => void | Promise<void>;
  className?: string;
}

// Fix Leaflet default marker icons (CDN)
const ensureDefaultIcons = () => {
  // @ts-ignore
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  });
};

// Process trades - keep exact positions, only handle overlapping pins
const processTrades = (trades: HerbTradeMapItem[]): HerbTradeMapItem[] => {
  const processed: HerbTradeMapItem[] = [];
  const positionMap = new Map<string, number>();

  trades.forEach(trade => {
    if (typeof trade.latitude !== "number" || typeof trade.longitude !== "number") return;
    
    // Use exact coordinates without privacy displacement
    const key = `${trade.latitude.toFixed(6)}_${trade.longitude.toFixed(6)}`;
    const count = positionMap.get(key) || 0;
    positionMap.set(key, count + 1);

    // Only add minimal offset for overlapping pins at exact same location
    const clusterOffset = count * 0.00005; // ~5 meters offset for overlapping pins
    
    processed.push({
      ...trade,
      latitude: trade.latitude + clusterOffset,
      longitude: trade.longitude + clusterOffset
    });
  });

  return processed;
};

const createUserMarker = (avatarUrl: string, isOwn: boolean = false, isAdmin: boolean = false, showDelete: boolean = false, hasActiveChat: boolean = false, unreadCount: number = 0) => {
  const ringClass = isOwn 
    ? "ring-4 ring-amber-500" 
    : hasActiveChat 
      ? "ring-4 ring-orange-400" 
      : "ring-4 ring-emerald-500";

  const markerHtml = `
    <div class="relative">
      <div class="w-12 h-12 rounded-full ${ringClass} shadow-xl overflow-hidden ${avatarUrl ? '' : 'bg-gradient-to-br from-emerald-100 to-green-200'}" ${avatarUrl ? `style="background-image:url('${avatarUrl}'); background-size: cover; background-position: center;"` : ''}>
        ${avatarUrl
          ? ''
          : `<div class="w-full h-full flex items-center justify-center text-emerald-800 font-bold text-lg">🌿</div>`}
      </div>
      ${hasActiveChat ? `
        <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-orange-500 rounded-full border-2 border-white shadow-lg"></div>
      ` : `
        <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full border-2 border-white shadow-lg"></div>
      `}
      ${unreadCount > 0 ? `
        <div class="absolute -top-2 -right-2 min-w-5 h-5 bg-red-500 text-white rounded-full text-xs font-bold flex items-center justify-center px-1 border-2 border-white shadow-lg">
          ${unreadCount > 99 ? '99+' : unreadCount}
        </div>
      ` : ''}
      ${showDelete && isAdmin ? `
        <div class="absolute -top-1 -left-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full border-2 border-white shadow-lg cursor-pointer flex items-center justify-center trade-delete-btn" data-trade-id="${Math.random()}">
          <span class="text-white text-xs font-bold">×</span>
        </div>
      ` : ''}
    </div>
  `;

  return L.divIcon({
    html: markerHtml,
    className: "custom-user-marker",
    iconSize: [48, 48],
    iconAnchor: [24, 48],
    popupAnchor: [0, -48],
  });
};

export const HerbTradesLeafletMap: React.FC<Props> = ({
  center,
  zoom = 6,
  trades,
  currentUserId,
  userRole,
  unreadMessages = new Map(),
  participantProfiles,
  hasActiveChat = () => false,
  isUserParticipant = () => false,
  onInitiateChat,
  onDeleteTrade,
  onOpenChat,
  className,
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const adjustingMarkerRef = useRef<L.Marker | null>(null);
  const adjustingCircleRef = useRef<L.Circle | null>(null);
  const originalPositionRef = useRef<[number, number] | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const adjustUIRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureDefaultIcons();

    if (!containerRef.current) return;

    // Initialize map once
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        center,
        zoom,
        zoomControl: false, // We'll add custom positioned controls
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapRef.current);

      // Add zoom controls with responsive positioning
      const isMobile = window.innerWidth < 768;
      L.control.zoom({
        position: isMobile ? 'bottomright' : 'topright'
      }).addTo(mapRef.current);

      markersLayerRef.current = L.layerGroup().addTo(mapRef.current);
    } else {
      mapRef.current.setView(center, zoom);
    }

    return () => {
      // Clean up on unmount
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers when trades change
  useEffect(() => {
    if (!mapRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();
    markersRef.current.clear();

    // Group trades by proximity to handle clustering/offset
    const processedTrades = processTrades(trades);

    processedTrades.forEach((trade) => {
      if (typeof trade.latitude !== "number" || typeof trade.longitude !== "number") return;

      const isOwn = trade.user_id === currentUserId;
      const isParticipant = isUserParticipant(trade.id);
      const isAdmin = userRole === 'admin';
      const showDelete = isAdmin; // Admins can delete any trade, including their own
      const tradeHasActiveChat = trade.has_active_chat; // Use the database flag
      const unreadCount = unreadMessages.get(trade.id) || 0;

      const marker = L.marker([trade.latitude, trade.longitude], {
        icon: createUserMarker(
          trade.profiles?.avatar_url || "", 
          isOwn, 
          isAdmin, 
          showDelete, 
          trade.has_active_chat, // Use the database flag
          unreadCount
        ),
      });

      const showOtherProfile = trade.has_active_chat && (isOwn || isParticipant);
      const otherProfile = participantProfiles?.get(trade.id);
      const headerAvatarUrl = showOtherProfile ? (otherProfile?.avatar_url || "") : (trade.profiles?.avatar_url || "");
      const headerDisplayName = showOtherProfile ? (otherProfile?.display_name || "Participante") : (trade.profiles?.display_name || "Usuário");

      const popupHtml = `
        <div class="w-64 p-2">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-full overflow-hidden border-2 border-emerald-400">
              ${headerAvatarUrl 
                ? `<img src="${headerAvatarUrl}" alt="User" class="w-full h-full object-cover" />` 
                : `<div class="w-full h-full bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center text-emerald-800 text-xs">🌿</div>`}
            </div>
            <div class="flex flex-col">
              <div class="font-semibold text-sm text-green-800">${headerDisplayName}</div>
              <div class="text-xs text-gray-600">${(trade.profiles as any)?.successful_trades_count || 0} trocas realizadas</div>
            </div>
          </div>
          <div class="space-y-2 text-xs bg-gradient-to-r from-green-50 to-emerald-50 p-3 rounded-lg border border-green-200">
            <div class="flex items-center gap-2">
              <span class="text-green-600 font-medium">🌱 Tem:</span> 
              <span class="text-gray-700">${trade.has_herb}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-amber-600 font-medium">🔍 Procura:</span> 
              <span class="text-gray-700">${trade.wants_herb}</span>
            </div>
            <div class="flex items-center gap-2 text-gray-500">
              <span>📍</span> <span>${trade.location}</span>
            </div>
          </div>
          ${isOwn ? `
            <button data-trade-id="${trade.id}" data-lat="${trade.latitude}" data-lng="${trade.longitude}" class="adjust-pin-btn mt-3 w-full px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-all border border-emerald-200 flex items-center justify-center gap-1">
              <span>📍</span> <span>Ajustar localização</span>
            </button>
          ` : ''}
          ${
            trade.has_active_chat
              ? (isOwn || isParticipant)
                ? `<button data-trade-id="${trade.id}" class="open-chat-btn mt-3 w-full px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-medium hover:from-emerald-600 hover:to-green-700 transition-all shadow-md">💬 Abrir chat da troca</button>`
                : `<div class="mt-3 px-3 py-2 rounded-lg bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 text-xs text-center border border-orange-200">🔒 Troca em andamento</div>`
              : trade.user_id === currentUserId
                ? `<button data-trade-id="${trade.id}" class="open-chat-btn mt-3 w-full px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-medium hover:from-emerald-600 hover:to-green-700 transition-all shadow-md">💬 Abrir chat da troca</button>`
                : `<button data-trade-id="${trade.id}" data-recipient-id="${trade.user_id}" class="start-trade-btn mt-3 w-full px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-medium hover:from-emerald-600 hover:to-green-700 transition-all shadow-md">💬 Iniciar Conversa</button>`
          }
          ${showDelete && isAdmin ? `
            <button data-trade-id="${trade.id}" class="admin-delete-btn mt-2 w-full px-2 py-1 rounded bg-red-500 text-white text-xs hover:bg-red-600 transition-colors">🗑️ Excluir (Admin)</button>
          ` : ''}
        </div>`;

      marker.bindPopup(popupHtml);
      marker.addTo(markersLayerRef.current!);
    });

    // Attach click handlers for popup buttons
    const onPopupOpen = (e: L.LeafletEvent) => {
      const popup = (e as any).popup as L.Popup;
      const content = popup.getElement();
      if (!content) return;
      
      const chatBtn = content.querySelector<HTMLButtonElement>(".start-trade-btn");
      if (chatBtn && onInitiateChat) {
        chatBtn.addEventListener("click", async () => {
          const tradeId = chatBtn.getAttribute("data-trade-id")!;
          const recipientId = chatBtn.getAttribute("data-recipient-id")!;
          await onInitiateChat(tradeId, recipientId);
          mapRef.current?.closePopup();
        });
      }

      const openChatBtn = content.querySelector<HTMLButtonElement>(".open-chat-btn");
      if (openChatBtn && onOpenChat) {
        openChatBtn.addEventListener("click", async () => {
          const tradeId = openChatBtn.getAttribute("data-trade-id")!;
          await onOpenChat(tradeId);
          mapRef.current?.closePopup();
        });
      }

      const deleteBtn = content.querySelector<HTMLButtonElement>(".admin-delete-btn");
      if (deleteBtn && onDeleteTrade) {
        deleteBtn.addEventListener("click", async () => {
          const tradeId = deleteBtn.getAttribute("data-trade-id")!;
          if (confirm('Tem certeza que deseja excluir esta troca?')) {
            await onDeleteTrade(tradeId);
            mapRef.current?.closePopup();
          }
        });
      }

      const adjustPinBtn = content.querySelector<HTMLButtonElement>(".adjust-pin-btn");
      if (adjustPinBtn) {
        adjustPinBtn.addEventListener("click", () => {
          const lat = parseFloat(adjustPinBtn.getAttribute("data-lat")!);
          const lng = parseFloat(adjustPinBtn.getAttribute("data-lng")!);
          const tradeId = adjustPinBtn.getAttribute("data-trade-id")!;
          
          originalPositionRef.current = [lat, lng];
          
          // Create draggable marker
          if (adjustingMarkerRef.current) {
            mapRef.current?.removeLayer(adjustingMarkerRef.current);
          }
          if (adjustingCircleRef.current) {
            mapRef.current?.removeLayer(adjustingCircleRef.current);
          }
          
          const maxRadius = 50; // 50 meters
          adjustingCircleRef.current = L.circle([lat, lng], {
            radius: maxRadius,
            color: '#10b981',
            fillColor: '#10b981',
            fillOpacity: 0.1,
            weight: 2,
          }).addTo(mapRef.current!);
          
          adjustingMarkerRef.current = L.marker([lat, lng], {
            draggable: true,
            autoPan: true,
          }).addTo(mapRef.current!);
          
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
            
            // Update trade position in database
            const { supabase } = await import("@/integrations/supabase/client");
            const { error } = await supabase
              .from('herb_trades')
              .update({
                latitude: newPos.lat,
                longitude: newPos.lng
              })
              .eq('id', tradeId);
            
            if (!error) {
              // Move original marker immediately without reloading or recentering
              const orig = markersRef.current.get(tradeId);
              if (orig) {
                orig.setLatLng(newPos);
              }
              // Show success toast
              const toast = document.createElement('div');
              toast.innerHTML = '📍 Localização atualizada com sucesso!';
              toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-[10000] animate-in slide-in-from-top';
              document.body.appendChild(toast);
              setTimeout(() => toast.remove(), 3000);
            }
            
            // Clean up adjust UI and temp layers, keep popup open and viewport unchanged
            if (adjustingMarkerRef.current) {
              mapRef.current?.removeLayer(adjustingMarkerRef.current);
            }
            if (adjustingCircleRef.current) {
              mapRef.current?.removeLayer(adjustingCircleRef.current);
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

    mapRef.current.on("popupopen", onPopupOpen);
    return () => {
      mapRef.current?.off("popupopen", onPopupOpen);
    };
  }, [
    trades, 
    currentUserId, 
    userRole, 
    onInitiateChat, 
    onDeleteTrade, 
    onOpenChat, 
    hasActiveChat, 
    isUserParticipant, 
    unreadMessages, 
    participantProfiles
  ]);

  return <div ref={containerRef} className={className || "h-full w-full"} />;
};