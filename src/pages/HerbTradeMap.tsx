import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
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
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/hooks/useUserProfile";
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
      <div class="w-12 h-12 rounded-full border-4 ${isOwn ? 'border-primary' : 'border-accent'} bg-card shadow-lg overflow-hidden">
        ${avatarUrl 
          ? `<img src="${avatarUrl}" alt="User" class="w-full h-full object-cover" />` 
          : `<div class="w-full h-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">U</div>`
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

interface HerbTrade {
  id: string;
  user_id: string;
  has_herb: string;
  wants_herb: string;
  location: string;
  latitude: number;
  longitude: number;
  is_active: boolean;
  created_at: string;
  profiles?: {
    display_name: string;
    avatar_url?: string;
  } | null;
}

interface TradeFormData {
  hasHerb: string;
  wantsHerb: string;
  location: string;
}

export default function HerbTradeMap() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [trades, setTrades] = useState<HerbTrade[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<HerbTrade | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [filterHasHerb, setFilterHasHerb] = useState("");
  const [filterWantsHerb, setFilterWantsHerb] = useState("");
  const [formData, setFormData] = useState<TradeFormData>({
    hasHerb: "",
    wantsHerb: "",
    location: ""
  });
  
  const { user } = useAuth();
  const { userProfile } = useUserProfile();
  const mapRef = useRef<L.Map | null>(null);

  // Load trades from Supabase
  useEffect(() => {
    fetchTrades();
  }, []);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.log("Geolocation error:", error);
          // Default to Brazil center
          setUserLocation([-14.235, -51.9253]);
        }
      );
    } else {
      setUserLocation([-14.235, -51.9253]);
    }
  }, []);

  const fetchTrades = async () => {
    try {
      const { data, error } = await supabase
        .from('herb_trades')
        .select(`
          *,
          profiles:user_id (
            display_name,
            avatar_url
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTrades((data as unknown as HerbTrade[]) || []);
    } catch (error) {
      console.error('Error fetching trades:', error);
      toast.error("Erro ao carregar trocas");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrade = async () => {
    if (!user || !formData.hasHerb || !formData.wantsHerb || !formData.location) {
      toast.error("Preencha todos os campos");
      return;
    }

    try {
      // Get coordinates from location name using a geocoding service
      const coords = await geocodeLocation(formData.location);
      
      const { error } = await supabase
        .from('herb_trades')
        .insert({
          user_id: user.id,
          has_herb: formData.hasHerb,
          wants_herb: formData.wantsHerb,
          location: formData.location,
          latitude: coords.lat,
          longitude: coords.lng
        });

      if (error) throw error;

      toast.success("Troca cadastrada com sucesso!");
      setCreateModalOpen(false);
      setFormData({ hasHerb: "", wantsHerb: "", location: "" });
      fetchTrades();
    } catch (error) {
      console.error('Error creating trade:', error);
      toast.error("Erro ao cadastrar troca");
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

  const handleInitiateChat = async (trade: HerbTrade) => {
    if (!user || trade.user_id === user.id) {
      toast.error("Você não pode iniciar um chat com sua própria troca");
      return;
    }

    try {
      // Check if chat already exists
      const { data: existingChat } = await supabase
        .from('trade_chats')
        .select('id')
        .eq('trade_id', trade.id)
        .eq('initiator_id', user.id)
        .eq('is_active', true)
        .single();

      if (existingChat) {
        toast.error("Você já iniciou um chat para esta troca");
        return;
      }

      const { data: newChat, error } = await supabase
        .from('trade_chats')
        .insert({
          trade_id: trade.id,
          initiator_id: user.id,
          recipient_id: trade.user_id
        })
        .select()
        .single();

      if (error) throw error;

      toast.success("Chat iniciado! Você pode conversar sobre a troca.");
      // Here you would navigate to the chat interface
    } catch (error) {
      console.error('Error initiating chat:', error);
      toast.error("Erro ao iniciar chat");
    }
  };

  const filteredTrades = trades.filter(trade => {
    const matchesHas = !filterHasHerb || trade.has_herb.toLowerCase().includes(filterHasHerb.toLowerCase());
    const matchesWants = !filterWantsHerb || trade.wants_herb.toLowerCase().includes(filterWantsHerb.toLowerCase());
    return matchesHas && matchesWants;
  });

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  if (!userLocation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando mapa...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} />
      
      {isMobile ? (
        <div className="flex flex-col w-full">
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
              onClick={() => setSidebarOpen(false)} 
            />
          )}
          
          <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } w-64 lg:hidden`}>
            <Sidebar />
          </div>

          <div className="flex-1">
            <main className="h-[calc(100vh-4rem)] relative">
              {/* Mobile controls */}
              <div className="absolute top-4 left-4 right-4 z-[1000] space-y-2">
                <div className="flex gap-2">
                  <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-primary/90 backdrop-blur">
                        <Plus className="h-4 w-4 mr-1" />
                        Cadastrar Troca
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[95%] max-w-md">
                      <DialogHeader>
                        <DialogTitle>Cadastrar Nova Troca</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="hasHerb">Tenho</Label>
                          <Input
                            id="hasHerb"
                            placeholder="Ex: Alecrim, Hortelã..."
                            value={formData.hasHerb}
                            onChange={(e) => setFormData(prev => ({ ...prev, hasHerb: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="wantsHerb">Procuro</Label>
                          <Input
                            id="wantsHerb"
                            placeholder="Ex: Lavanda, Camomila..."
                            value={formData.wantsHerb}
                            onChange={(e) => setFormData(prev => ({ ...prev, wantsHerb: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="location">Localização</Label>
                          <Input
                            id="location"
                            placeholder="Ex: São Paulo, SP"
                            value={formData.location}
                            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                          />
                        </div>
                        <Button onClick={handleCreateTrade} className="w-full">
                          Cadastrar Troca
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                
                {/* Filters */}
                <Card className="bg-card/90 backdrop-blur">
                  <CardContent className="p-3 space-y-2">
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
                  </CardContent>
                </Card>
              </div>

              {/* Map */}
              <MapContainer
                center={userLocation}
                zoom={6}
                className="h-full w-full"
                ref={mapRef}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                
                {filteredTrades.map((trade) => (
                  <Marker
                    key={trade.id}
                    position={[trade.latitude, trade.longitude]}
                    icon={createUserMarker(
                      trade.profiles?.avatar_url || "", 
                      trade.user_id === user?.id
                    )}
                  >
                    <Popup className="custom-popup">
                      <Card className="w-64 border-0 shadow-none">
                        <CardContent className="p-3">
                          <div className="space-y-2">
                            <div className="font-semibold text-sm">
                              {trade.profiles?.display_name || "Usuário"}
                            </div>
                            <div className="space-y-1 text-xs">
                              <div className="flex items-center gap-1">
                                <Badge variant="secondary" className="text-xs">Tem</Badge>
                                <span>{trade.has_herb}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Badge variant="outline" className="text-xs">Procura</Badge>
                                <span>{trade.wants_herb}</span>
                              </div>
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                <span>{trade.location}</span>
                              </div>
                            </div>
                            {trade.user_id !== user?.id && (
                              <Button 
                                size="sm" 
                                className="w-full text-xs h-7"
                                onClick={() => handleInitiateChat(trade)}
                              >
                                <MessageCircle className="h-3 w-3 mr-1" />
                                Iniciar Troca
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </main>
          </div>
        </div>
      ) : (
        // Desktop layout
        <div className="flex w-full">
          <Sidebar />
          <main className="flex-1 h-[calc(100vh-4rem)] relative">
            {/* Desktop controls */}
            <div className="absolute top-6 left-6 z-[1000] space-y-4">
              <Card className="bg-card/90 backdrop-blur">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Mapa de Trocas de Ervas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Cadastrar Nova Troca
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Cadastrar Nova Troca</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="hasHerb">Tenho</Label>
                          <Input
                            id="hasHerb"
                            placeholder="Ex: Alecrim, Hortelã..."
                            value={formData.hasHerb}
                            onChange={(e) => setFormData(prev => ({ ...prev, hasHerb: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="wantsHerb">Procuro</Label>
                          <Input
                            id="wantsHerb"
                            placeholder="Ex: Lavanda, Camomila..."
                            value={formData.wantsHerb}
                            onChange={(e) => setFormData(prev => ({ ...prev, wantsHerb: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="location">Localização</Label>
                          <Input
                            id="location"
                            placeholder="Ex: São Paulo, SP"
                            value={formData.location}
                            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                          />
                        </div>
                        <Button onClick={handleCreateTrade} className="w-full">
                          Cadastrar Troca
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  {/* Filters */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Filtros</Label>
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
                    {filteredTrades.length} trocas encontradas
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Map */}
            <MapContainer
              center={userLocation}
              zoom={6}
              className="h-full w-full"
              ref={mapRef}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              
              {filteredTrades.map((trade) => (
                <Marker
                  key={trade.id}
                  position={[trade.latitude, trade.longitude]}
                  icon={createUserMarker(
                    trade.profiles?.avatar_url || "", 
                    trade.user_id === user?.id
                  )}
                >
                  <Popup className="custom-popup">
                    <Card className="w-80 border-0 shadow-none">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="font-semibold">
                            {trade.profiles?.display_name || "Usuário"}
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">Tem</Badge>
                              <span className="font-medium">{trade.has_herb}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">Procura</Badge>
                              <span className="font-medium">{trade.wants_herb}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <MapPin className="h-4 w-4" />
                              <span>{trade.location}</span>
                            </div>
                          </div>
                          {trade.user_id !== user?.id && (
                            <Button 
                              className="w-full"
                              onClick={() => handleInitiateChat(trade)}
                            >
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Iniciar Troca
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </main>
          <RightSidebar />
        </div>
      )}
    </div>
  );
}