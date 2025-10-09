import { useState, useEffect, useRef } from "react";
// import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { HerbTradesLeafletMap } from "@/components/HerbTradesLeafletMap";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Plus, MessageCircle, Search, Filter } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useHerbTrades } from "@/hooks/useHerbTrades";
import { useHerbDiscoveries } from "@/hooks/useHerbDiscoveries";
import { TradeChatModal } from "@/components/TradeChatModal";
import { CreateHerbDiscoveryModal } from "@/components/CreateHerbDiscoveryModal";
import { HerbDiscoveryCard } from "@/components/HerbDiscoveryCard";
import { HerbDiscoveriesLeafletMap } from "@/components/HerbDiscoveriesLeafletMap";
import { HerbDiscoveryDetailModal } from "@/components/modals/HerbDiscoveryDetailModal";
import { toast } from "sonner";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icon for user pins
const createUserMarker = (avatarUrl: string, isOwn: boolean = false) => {
  const markerHtml = `
    <div class="relative">
      <div class="w-12 h-12 rounded-full border-4 ${isOwn ? 'border-primary' : 'border-accent'} shadow-lg overflow-hidden ${avatarUrl ? '' : 'bg-card'}" ${avatarUrl ? `style="background-image:url('${avatarUrl}'); background-size: cover; background-position: center;"` : ''}>
        ${avatarUrl 
          ? '' 
          : `<div class="w-full h-full flex items-center justify-center text-primary font-bold text-lg">U</div>`
        }
      </div>
      <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-card shadow-sm"></div>
    </div>
  `;
  
  return L.divIcon({
    html: markerHtml,
    className: 'custom-user-marker',
    iconSize: [48, 48],
    iconAnchor: [24, 48],
    popupAnchor: [0, -48]
  });
};

interface TradeFormData {
  hasHerb: string;
  wantsHerb: string;
  location: string;
}

export default function HerbTradeMap() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [createDiscoveryModalOpen, setCreateDiscoveryModalOpen] = useState(false);
  const [showDiscoveries, setShowDiscoveries] = useState(false);
  const [selectedDiscovery, setSelectedDiscovery] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [selectedTrade, setSelectedTrade] = useState<any>(null);
  // Start with Brazil center to avoid waiting on geolocation permissions
  const [userLocation, setUserLocation] = useState<[number, number] | null>([-14.235, -51.9253]);
  const [filterHasHerb, setFilterHasHerb] = useState("");
  const [filterWantsHerb, setFilterWantsHerb] = useState("");
  const [filterDiscoveryName, setFilterDiscoveryName] = useState("");
  const [formData, setFormData] = useState<TradeFormData>({
    hasHerb: "",
    wantsHerb: "",
    location: ""
  });
  const [adjustedPinPosition, setAdjustedPinPosition] = useState<[number, number] | null>(null);
  const [pinAdjusterMap, setPinAdjusterMap] = useState<L.Map | null>(null);
  const [pinMarker, setPinMarker] = useState<L.Marker | null>(null);
  
  const { user } = useAuth();
  const { userProfile } = useUserProfile();
  const { trades, userChats, loading, unreadMessages, createTrade, initiateChat, deleteTrade } = useHerbTrades();
  const {
    discoveries,
    loading: discoveriesLoading,
    createDiscovery,
    validateDiscovery,
    getDiscoveryComments,
    addComment,
    deleteDiscovery
  } = useHerbDiscoveries();

  // Check if trade has an active chat (from the trade data itself)
  const hasActiveChat = (tradeId: string): boolean => {
    const trade = trades.find(t => t.id === tradeId);
    return trade?.has_active_chat || false;
  };

  // Check if current user is participant in a trade (owner or initiator)
  const isUserParticipant = (tradeId: string) => {
    if (!user) return false;
    const trade = trades.find(t => t.id === tradeId);
    if (!trade) return false;
    
    // User is participant if they own the trade or initiated a chat for it
    const isOwner = trade.user_id === user.id;
    const hasChat = userChats.some(c => 
      c.trade_id === tradeId && 
      (c.initiator_id === user.id || c.recipient_id === user.id)
    );
    
    return isOwner || hasChat;
  };

  // Get user's real-time location with maximum precision
  useEffect(() => {
    console.log("[HerbTradeMap] Component mounted, getting precise location...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("[HerbTradeMap] Precise location obtained:", position.coords);
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.log("[HerbTradeMap] Geolocation error:", error);
          // Default to Brazil center if permission denied
          setUserLocation([-14.235, -51.9253]);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0 // Force fresh GPS reading
        }
      );
    } else {
      console.log("[HerbTradeMap] Geolocation not available, using default location");
      setUserLocation([-14.235, -51.9253]);
    }
  }, []);

  // Initialize pin adjuster map when modal opens
  useEffect(() => {
    if (createModalOpen && userLocation) {
      setTimeout(() => {
        const container = document.getElementById('pin-adjuster-map');
        if (!container || pinAdjusterMap) return;

        const map = L.map(container, {
          center: userLocation,
          zoom: 16,
          zoomControl: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        const marker = L.marker(userLocation, {
          draggable: true,
          autoPan: true,
        }).addTo(map);

        const maxRadius = 50;
        L.circle(userLocation, {
          radius: maxRadius,
          color: '#10b981',
          fillColor: '#10b981',
          fillOpacity: 0.1,
          weight: 2,
        }).addTo(map);

        marker.on('drag', (e) => {
          const marker = e.target as L.Marker;
          const markerLatLng = marker.getLatLng();
          const center = L.latLng(userLocation);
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

        marker.on('dragend', (e) => {
          const marker = e.target as L.Marker;
          const pos = marker.getLatLng();
          setAdjustedPinPosition([pos.lat, pos.lng]);
          console.log('[PinAdjuster] Pin adjusted to:', pos.lat, pos.lng);
        });

        setPinAdjusterMap(map);
        setPinMarker(marker);
      }, 100);
    } else if (!createModalOpen && pinAdjusterMap) {
      pinAdjusterMap.remove();
      setPinAdjusterMap(null);
      setPinMarker(null);
      setAdjustedPinPosition(null);
    }
  }, [createModalOpen, userLocation]);

  const handleCreateTrade = async () => {
    if (!user || !formData.hasHerb || !formData.wantsHerb || !formData.location || !userLocation) {
      toast.error("Preencha todos os campos");
      return;
    }

    try {
      const finalPosition = adjustedPinPosition || userLocation;
      
      console.log('[CreateTrade] GPS location:', userLocation);
      console.log('[CreateTrade] Adjusted position:', adjustedPinPosition);
      console.log('[CreateTrade] Final position:', finalPosition);

      const tradeData = {
        has_herb: formData.hasHerb,
        wants_herb: formData.wantsHerb,
        location: formData.location,
        latitude: finalPosition[0],
        longitude: finalPosition[1]
      };

      await createTrade(tradeData);
      toast.success("Troca cadastrada com sucesso!");
      setCreateModalOpen(false);
      setFormData({ hasHerb: "", wantsHerb: "", location: "" });
      setAdjustedPinPosition(null);
    } catch (error: any) {
      console.error('Error creating trade:', error);
      
      if (error.message === 'FREE_PLAN_LIMIT') {
        toast.error("Você só pode criar 1 troca simultanea no plano gratuito. Faça upgrade para o plano pro para criar pins ilimitados!", { position: 'bottom-right' });
      } else {
        toast.error("Erro ao cadastrar troca");
      }
    }
  };

  const geocodeLocation = async (location: string): Promise<{lat: number, lng: number}> => {
    // Simple fallback coordinates for Brazilian cities
    const cityCoords: {[key: string]: {lat: number, lng: number}} = {
      'são paulo': { lat: -23.5505, lng: -46.6333 },
      'rio de janeiro': { lat: -22.9068, lng: -43.1729 },
      'belo horizonte': { lat: -19.9167, lng: -43.9345 },
      'brasília': { lat: -15.7939, lng: -47.8828 },
      'salvador': { lat: -12.9714, lng: -38.5014 },
      'fortaleza': { lat: -3.7172, lng: -38.5433 },
      'recife': { lat: -8.0476, lng: -34.8770 },
      'curitiba': { lat: -25.4284, lng: -49.2733 },
      'porto alegre': { lat: -30.0346, lng: -51.2177 },
      'manaus': { lat: -3.1190, lng: -60.0217 }
    };

    const normalizedLocation = location.toLowerCase().trim();
    return cityCoords[normalizedLocation] || { lat: -14.235, lng: -51.9253 };
  };

  const handleInitiateChat = async (tradeId: string, recipientId: string) => {
    if (!user || recipientId === user.id) {
      toast.error("Você não pode iniciar um chat com sua própria troca");
      return;
    }

    // Block third parties if a chat is already active for this trade
    if (hasActiveChat(tradeId) && !isUserParticipant(tradeId)) {
      toast.error("Esta troca já possui uma conversa ativa. Aguarde a conclusão da negociação atual.");
      return;
    }

    try {
      console.log('[HerbTradeMap] Initiating chat for trade:', tradeId, 'with recipient:', recipientId);
      
      // Check if chat already exists for this trade
      const existingChat = userChats.find(c => 
        c.trade_id === tradeId && 
        ((c.initiator_id === user.id && c.recipient_id === recipientId) ||
         (c.initiator_id === recipientId && c.recipient_id === user.id))
      );

      if (existingChat) {
        // Open existing chat
        const trade = trades.find(t => t.id === tradeId);
        setSelectedChat(existingChat);
        setSelectedTrade(trade);
        setChatModalOpen(true);
        toast.info("Abrindo conversa existente...");
        return;
      }

      // Create new chat
      const chat = await initiateChat(tradeId, recipientId);
      const trade = trades.find(t => t.id === tradeId);
      setSelectedChat(chat);
      setSelectedTrade(trade);
      setChatModalOpen(true);
      toast.success("Chat iniciado! Você pode conversar sobre a troca.");
    } catch (error) {
      console.error('Error initiating chat:', error);
      if (error instanceof Error && error.message.includes('already exists')) {
        // Find existing chat and open it
        const existingChat = userChats.find(c => c.trade_id === tradeId);
        const trade = trades.find(t => t.id === tradeId);
        if (existingChat) {
          setSelectedChat(existingChat);
          setSelectedTrade(trade);
          setChatModalOpen(true);
          toast.info("Chat já existe! Abrindo conversa...");
        }
      } else {
        toast.error("Erro ao iniciar chat");
      }
    }
  };

  const handleOpenChatForTrade = (tradeId: string) => {
    if (!user) return;
    
    // Find chat where current user is either initiator or recipient
    const chat = userChats.find(c => 
      c.trade_id === tradeId && 
      (c.initiator_id === user.id || c.recipient_id === user.id)
    );
    const trade = trades.find(t => t.id === tradeId);
    
    if (chat && trade) {
      setSelectedChat(chat);
      setSelectedTrade(trade);
      setChatModalOpen(true);
    } else {
      toast.info("Nenhuma conversa aberta ainda para esta troca.");
    }
  };

  const handleDeleteTrade = async (tradeId: string) => {
    if (!user || !userProfile) return;

    console.log('[HerbTradeMap] Deleting trade:', tradeId, 'user role:', userProfile.role);

    try {
      console.log('[HerbTradeMap] Calling deleteTrade for trade ID:', tradeId);
      await deleteTrade(tradeId);
      toast.success("Troca excluída com sucesso!");
    } catch (error) {
      console.error('[HerbTradeMap] Error deleting trade:', error);
      toast.error("Erro ao excluir troca");
    }
  };

  const handleDiscoveryClick = (discovery: any) => {
    setSelectedDiscovery(discovery);
    setIsDetailModalOpen(true);
  };

  const handleDeleteDiscovery = async (discoveryId: string) => {
    if (!user || !userProfile) return;

    console.log('[HerbTradeMap] Admin deleting discovery:', discoveryId, 'user role:', userProfile.role);

    if (userProfile.role !== 'admin') {
      toast.error("Apenas administradores podem excluir descobertas");
      return;
    }

    try {
      await deleteDiscovery(discoveryId);
      toast.success("Descoberta excluída com sucesso!");
    } catch (error) {
      console.error('[HerbTradeMap] Error deleting discovery:', error);
      toast.error("Erro ao excluir descoberta");
    }
  };

  const filteredTrades = trades.filter(trade => {
    const matchesHas = !filterHasHerb || trade.has_herb.toLowerCase().includes(filterHasHerb.toLowerCase());
    const matchesWants = !filterWantsHerb || trade.wants_herb.toLowerCase().includes(filterWantsHerb.toLowerCase());
    return matchesHas && matchesWants;
  });

  const filteredDiscoveries = discoveries.filter(discovery => {
    const matchesName = !filterDiscoveryName || discovery.name_popular.toLowerCase().includes(filterDiscoveryName.toLowerCase());
    return matchesName;
  });

  console.log(`[HerbTradeMap] Discoveries total: ${discoveries.length}, filtered: ${filteredDiscoveries.length}`);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  if (!userLocation) {
    console.log("[HerbTradeMap] No location yet, showing loading spinner");
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando mapa...</p>
        </div>
      </div>
    );
  }

  console.log("[HerbTradeMap] Rendering map with trades:", trades.length);

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        <div className="flex flex-col w-full">
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-[10000] lg:hidden" 
              onClick={() => setSidebarOpen(false)} 
            />
          )}
          
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-[10001] transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          <div className="flex-1">
            <main className="h-[calc(100vh-4rem)] relative">
              {/* Mobile controls */}
              <div className="absolute top-4 left-4 right-4 z-[1001] space-y-2">
                <div className="flex flex-wrap gap-2 justify-center">
                  <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-primary/90 backdrop-blur flex-1 min-w-[100px] max-w-[140px]">
                        <Plus className="h-4 w-4 mr-1" />
                        Troca
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[95%] max-w-md z-[10002]">
                      <DialogHeader>
                        <DialogTitle>Cadastrar Nova Troca</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="hasHerb">Tenho</Label>
                          <Input
                            id="hasHerb"
                            placeholder="Arruda, Guiné..."
                            value={formData.hasHerb}
                            onChange={(e) => setFormData(prev => ({ ...prev, hasHerb: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="wantsHerb">Procuro</Label>
                          <Input
                            id="wantsHerb"
                            placeholder="Pinhão Roxo, Manjericão..."
                            value={formData.wantsHerb}
                            onChange={(e) => setFormData(prev => ({ ...prev, wantsHerb: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="location">Localização (Descritiva)</Label>
                          <Input
                            id="location"
                            placeholder="Ex: Zona Sul - São Paulo, SP"
                            value={formData.location}
                            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            📍 O pin será posicionado na sua localização GPS real
                          </p>
                        </div>
                        <Button onClick={handleCreateTrade} className="w-full">
                          Cadastrar Troca
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="bg-card/90 backdrop-blur flex-1 min-w-[100px] max-w-[120px]"
                    onClick={() => setCreateDiscoveryModalOpen(true)}
                  >
                    🌿 Descoberta
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant={showDiscoveries ? "default" : "outline"}
                    className="bg-card/90 backdrop-blur flex-1 min-w-[100px] max-w-[110px]"
                    onClick={() => setShowDiscoveries(!showDiscoveries)}
                  >
                    {showDiscoveries ? "Trocas" : "Mapa Vivo"}
                  </Button>
                </div>
                
                {/* Filters */}
                <Card className="bg-card/90 backdrop-blur">
                  <CardContent className="p-3 space-y-2">
                    {showDiscoveries ? (
                      <Input
                        placeholder="Filtrar descobertas por nome..."
                        value={filterDiscoveryName}
                        onChange={(e) => setFilterDiscoveryName(e.target.value)}
                        className="text-sm"
                      />
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Filtrar por erva que tem..."
                          value={filterHasHerb}
                          onChange={(e) => setFilterHasHerb(e.target.value)}
                          className="text-sm"
                        />
                        <Input
                          placeholder="Filtrar por erva que procura..."
                          value={filterWantsHerb}
                          onChange={(e) => setFilterWantsHerb(e.target.value)}
                          className="text-sm"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Map */}
              {showDiscoveries ? (
                <HerbDiscoveriesLeafletMap
                  center={userLocation}
                  zoom={6}
                  discoveries={filteredDiscoveries}
                  currentUserId={user?.id}
                  userRole={userProfile?.role}
                  className="h-full w-full"
                  onDiscoveryClick={handleDiscoveryClick}
                  onDeleteDiscovery={handleDeleteDiscovery}
                />
              ) : (
                <HerbTradesLeafletMap
                  center={userLocation}
                  zoom={6}
                  trades={filteredTrades as any}
                  currentUserId={user?.id}
                  userRole={userProfile?.role}
                  unreadMessages={unreadMessages}
                  hasActiveChat={hasActiveChat}
                  isUserParticipant={isUserParticipant}
                  onInitiateChat={handleInitiateChat}
                  onDeleteTrade={handleDeleteTrade}
                  onOpenChat={handleOpenChatForTrade}
                  className="h-full w-full"
                />
              )}
            </main>
          </div>
        </div>
      ) : (
        // Desktop layout
        <div className="flex w-full">
          <Sidebar />
          <main className="flex-1 h-[calc(100vh-4rem)] relative">
            {/* Desktop controls */}
            <div className="absolute top-6 left-6 z-[1001] space-y-4">
              <Card className="bg-card/90 backdrop-blur">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    {showDiscoveries ? "Mapa Vivo de Ervas" : "Mapa de Trocas de Ervas"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                      <DialogTrigger asChild>
                        <Button className="flex-1">
                          <Plus className="h-4 w-4 mr-2" />
                          Cadastrar Troca
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="z-[10002] max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Cadastrar Nova Troca</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="hasHerb">Tenho</Label>
                            <Input
                              id="hasHerb"
                              placeholder="Arruda, Guiné..."
                              value={formData.hasHerb}
                              onChange={(e) => setFormData(prev => ({ ...prev, hasHerb: e.target.value }))}
                            />
                          </div>
                          <div>
                            <Label htmlFor="wantsHerb">Procuro</Label>
                            <Input
                              id="wantsHerb"
                              placeholder="Pinhão Roxo, Manjericão..."
                              value={formData.wantsHerb}
                              onChange={(e) => setFormData(prev => ({ ...prev, wantsHerb: e.target.value }))}
                            />
                          </div>
                          <div>
                            <Label htmlFor="location">Localização (Descritiva)</Label>
                            <Input
                              id="location"
                              placeholder="Ex: Zona Sul - São Paulo, SP"
                              value={formData.location}
                              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                            />
                          </div>
                          
                          {/* Pin Position Adjuster */}
                          <div>
                            <Label>Ajustar Posição do Pin</Label>
                            <div className="mt-2 relative h-[300px] w-full rounded-lg overflow-hidden border">
                              <div id="pin-adjuster-map" className="h-full w-full"></div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              📍 Arraste o pin para ajustar sua posição exata (raio limitado)
                            </p>
                          </div>
                          
                          <Button onClick={handleCreateTrade} className="w-full">
                            Cadastrar Troca
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setCreateDiscoveryModalOpen(true)}
                    >
                      🌿 Nova Descoberta
                    </Button>
                  </div>
                  
                  <Button 
                    variant={showDiscoveries ? "default" : "outline"}
                    className="w-full"
                    onClick={() => setShowDiscoveries(!showDiscoveries)}
                  >
                    {showDiscoveries ? "Ver Trocas" : "Ver Mapa Vivo"}
                  </Button>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Filtros</span>
                    </div>
                    
                    <Input
                      placeholder="Filtrar por erva que tem..."
                      value={filterHasHerb}
                      onChange={(e) => setFilterHasHerb(e.target.value)}
                    />
                    <Input
                      placeholder="Filtrar por erva que procura..."
                      value={filterWantsHerb}
                      onChange={(e) => setFilterWantsHerb(e.target.value)}
                    />
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    {showDiscoveries 
                      ? `${discoveries.length} descobertas encontradas`
                      : `${filteredTrades.length} trocas encontradas`
                    }
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Map */}
            {showDiscoveries ? (
              <HerbDiscoveriesLeafletMap
                center={userLocation}
                zoom={6}
                discoveries={filteredDiscoveries}
                currentUserId={user?.id}
                userRole={userProfile?.role}
                className="h-full w-full"
                onDiscoveryClick={handleDiscoveryClick}
                onDeleteDiscovery={handleDeleteDiscovery}
              />
            ) : (
              <HerbTradesLeafletMap
                center={userLocation}
                zoom={6}
                trades={filteredTrades as any}
                currentUserId={user?.id}
                userRole={userProfile?.role}
                unreadMessages={unreadMessages}
                hasActiveChat={hasActiveChat}
                isUserParticipant={isUserParticipant}
                onInitiateChat={handleInitiateChat}
                onDeleteTrade={handleDeleteTrade}
                onOpenChat={handleOpenChatForTrade}
                className="h-full w-full"
              />
            )}
          </main>
          <RightSidebar />
        </div>
      )}

      {/* Trade Chat Modal */}
      <TradeChatModal
        isOpen={chatModalOpen}
        onClose={() => {
          setChatModalOpen(false);
          setSelectedChat(null);
          setSelectedTrade(null);
        }}
        chat={selectedChat}
        trade={selectedTrade}
      />

      {/* Create Discovery Modal */}
      <CreateHerbDiscoveryModal
        open={createDiscoveryModalOpen}
        onOpenChange={setCreateDiscoveryModalOpen}
        onSubmit={async (data) => {
          await createDiscovery(data);
        }}
        userLocation={userLocation}
      />

      {/* Herb Discovery Detail Modal */}
      <HerbDiscoveryDetailModal
        discovery={selectedDiscovery}
        isOpen={!!selectedDiscovery}
        onClose={() => setSelectedDiscovery(null)}
        onValidate={validateDiscovery}
        onGetComments={getDiscoveryComments}
        onAddComment={addComment}
        onDeleteDiscovery={handleDeleteDiscovery}
        currentUserId={user?.id}
        userRole={userProfile?.role}
      />
    </div>
  );
}