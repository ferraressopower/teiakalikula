import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "leaflet.markercluster";
import "./cluster-styles.css";

export interface HerbTradeMapItem {
  id: string;
  user_id: string;
  has_herb: string;
  wants_herb: string;
  location: string;
  latitude: number;
  longitude: number;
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
  onInitiateChat?: (tradeId: string, recipientId: string) => void | Promise<void>;
  onDeleteTrade?: (tradeId: string) => void | Promise<void>;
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

// Process trades to handle proximity clustering/offset
const processTrades = (trades: HerbTradeMapItem[]): HerbTradeMapItem[] => {
  const processed: HerbTradeMapItem[] = [];
  const positionMap = new Map<string, number>();

  trades.forEach(trade => {
    if (typeof trade.latitude !== "number" || typeof trade.longitude !== "number") return;
    
    // Add privacy offset (20-50m random displacement)
    const privacyOffset = {
      lat: (Math.random() - 0.5) * 0.001, // ~50m
      lng: (Math.random() - 0.5) * 0.001
    };
    
    const baseKey = `${trade.latitude.toFixed(3)}_${trade.longitude.toFixed(3)}`;
    const count = positionMap.get(baseKey) || 0;
    positionMap.set(baseKey, count + 1);

    // Add clustering offset for same area trades
    const clusterOffset = count * 0.0002; // ~20m per overlapping trade
    
    processed.push({
      ...trade,
      latitude: trade.latitude + privacyOffset.lat + clusterOffset,
      longitude: trade.longitude + privacyOffset.lng + clusterOffset
    });
  });

  return processed;
};

const createUserMarker = (avatarUrl: string, isOwn: boolean = false, isAdmin: boolean = false, showDelete: boolean = false, tradeId?: string) => {
  const borderClass = isOwn 
    ? "border-3 border-amber-500" 
    : "border-3 border-emerald-500";

  const markerHtml = `
    <div class="relative">
      <div class="w-12 h-12 rounded-full ${borderClass} shadow-xl overflow-hidden">
        ${avatarUrl
          ? `<img src="${avatarUrl}" alt="User" class="w-full h-full object-cover" />`
          : `<div class="w-full h-full bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center text-emerald-800 font-bold text-lg">🌿</div>`}
      </div>
      <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full border-2 border-white shadow-lg"></div>
      ${showDelete && isAdmin ? `
        <div class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full border-2 border-white shadow-lg cursor-pointer flex items-center justify-center trade-delete-btn" data-trade-id="${tradeId}">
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
  onInitiateChat,
  onDeleteTrade,
  className,
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.MarkerClusterGroup | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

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

      // Add zoom controls to the right side
      L.control.zoom({
        position: 'topright'
      }).addTo(mapRef.current);

      // Create marker cluster group
      markersLayerRef.current = (L as any).markerClusterGroup({
        disableClusteringAtZoom: 16, // Disable clustering at high zoom
        maxClusterRadius: 50, // Max radius for clustering
        spiderfyDistanceMultiplier: 1.5,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        iconCreateFunction: function(cluster: any) {
          const count = cluster.getChildCount();
          let className = 'cluster-small';
          
          if (count > 10) className = 'cluster-large';
          else if (count > 5) className = 'cluster-medium';
          
          return L.divIcon({
            html: `<div class="cluster-inner"><span>${count}</span></div>`,
            className: `cluster-marker ${className}`,
            iconSize: [40, 40]
          });
        }
      }).addTo(mapRef.current);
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

    // Group trades by proximity to handle clustering/offset
    const processedTrades = processTrades(trades);

    processedTrades.forEach((trade) => {
      if (typeof trade.latitude !== "number" || typeof trade.longitude !== "number") return;

      const isOwn = trade.user_id === currentUserId;
      const isAdmin = userRole === 'admin';
      const showDelete = isAdmin && !isOwn;

      const marker = L.marker([trade.latitude, trade.longitude], {
        icon: createUserMarker(trade.profiles?.avatar_url || "", isOwn, isAdmin, showDelete, trade.id),
      });

      const popupHtml = `
        <div class="w-64 p-2">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-full overflow-hidden border-2 border-emerald-400">
              ${trade.profiles?.avatar_url 
                ? `<img src="${trade.profiles.avatar_url}" alt="User" class="w-full h-full object-cover" />` 
                : `<div class="w-full h-full bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center text-emerald-800 text-xs">🌿</div>`}
            </div>
            <div class="font-semibold text-sm text-green-800">${
              trade.profiles?.display_name || "Usuário"
            }</div>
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
          ${
            trade.user_id !== currentUserId
              ? `<button data-trade-id="${trade.id}" data-recipient-id="${trade.user_id}" class="start-trade-btn mt-3 w-full px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-medium hover:from-emerald-600 hover:to-green-700 transition-all shadow-md">💬 Iniciar Conversa</button>`
              : `<div class="mt-3 px-3 py-2 rounded-lg bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 text-xs text-center border border-amber-200">📍 Sua Troca</div>`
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
    };

    mapRef.current.on("popupopen", onPopupOpen);
    return () => {
      mapRef.current?.off("popupopen", onPopupOpen);
    };
  }, [trades, currentUserId, userRole, onInitiateChat, onDeleteTrade]);

  return <div ref={containerRef} className={className || "h-full w-full"} />;
};