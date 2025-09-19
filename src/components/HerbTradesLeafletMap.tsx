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
  onInitiateChat?: (tradeId: string, recipientId: string) => void | Promise<void>;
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

const createUserMarker = (avatarUrl: string, isOwn: boolean = false) => {
  const markerHtml = `
    <div class="relative">
      <div class="w-12 h-12 rounded-full border-4 ${isOwn ? "border-primary" : "border-accent"} bg-card shadow-lg overflow-hidden">
        ${avatarUrl
          ? `<img src="${avatarUrl}" alt="User" class="w-full h-full object-cover" />`
          : `<div class="w-full h-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">U</div>`}
      </div>
      <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-card shadow-sm"></div>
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
  onInitiateChat,
  className,
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureDefaultIcons();

    if (!containerRef.current) return;

    // Initialize map once
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        center,
        zoom,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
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

    trades.forEach((trade) => {
      if (typeof trade.latitude !== "number" || typeof trade.longitude !== "number") return;

      const marker = L.marker([trade.latitude, trade.longitude], {
        icon: createUserMarker(trade.profiles?.avatar_url || "", trade.user_id === currentUserId),
      });

      const popupHtml = `
        <div class="w-64">
          <div class="font-semibold text-sm">${
            trade.profiles?.display_name || "Usuário"
          }</div>
          <div class="mt-2 space-y-1 text-xs">
            <div><b>Tem:</b> ${trade.has_herb}</div>
            <div><b>Procura:</b> ${trade.wants_herb}</div>
            <div class="text-muted-foreground flex items-center gap-1">
              <span>📍</span> <span>${trade.location}</span>
            </div>
          </div>
          ${
            trade.user_id !== currentUserId
              ? `<button data-trade-id="${trade.id}" data-recipient-id="${trade.user_id}" class="start-trade-btn mt-3 w-full px-3 py-2 rounded bg-primary text-primary-foreground text-xs">Iniciar Troca</button>`
              : ""
          }
        </div>`;

      marker.bindPopup(popupHtml);
      marker.addTo(markersLayerRef.current!);
    });

    // Attach click handlers for popup buttons
    const onPopupOpen = (e: L.LeafletEvent) => {
      const popup = (e as any).popup as L.Popup;
      const content = popup.getElement();
      if (!content) return;
      const btn = content.querySelector<HTMLButtonElement>(".start-trade-btn");
      if (btn && onInitiateChat) {
        btn.addEventListener("click", async () => {
          const tradeId = btn.getAttribute("data-trade-id")!;
          const recipientId = btn.getAttribute("data-recipient-id")!;
          await onInitiateChat(tradeId, recipientId);
          mapRef.current?.closePopup();
        });
      }
    };

    mapRef.current.on("popupopen", onPopupOpen);
    return () => {
      mapRef.current?.off("popupopen", onPopupOpen);
    };
  }, [trades, currentUserId, onInitiateChat]);

  return <div ref={containerRef} className={className || "h-full w-full"} />;
};
