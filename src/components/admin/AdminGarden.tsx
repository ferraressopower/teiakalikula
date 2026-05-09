import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Trash2, Plus, Sprout } from "lucide-react";
import { toast } from "sonner";

interface Plant {
  id: string;
  name: string;
  image_url: string | null;
  harvest_days: number;
  description: string | null;
  is_active: boolean;
}

interface Message {
  id: string;
  category: string;
  message_text: string;
  is_active: boolean;
}

const CATEGORIES = ["diversidade", "primeiro_plantio", "composteira", "combinacao_positiva", "combinacao_negativa"];

export function AdminGarden() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newPlant, setNewPlant] = useState({ name: "", image_url: "", harvest_days: 30, description: "" });
  const [newMsg, setNewMsg] = useState({ category: CATEGORIES[0], message_text: "" });

  const load = async () => {
    const [{ data: p }, { data: m }] = await Promise.all([
      supabase.from("garden_plants_catalog").select("*").order("created_at"),
      supabase.from("garden_messages").select("*").order("created_at"),
    ]);
    setPlants((p as Plant[]) || []);
    setMessages((m as Message[]) || []);
  };

  useEffect(() => {
    load();
  }, []);

  const addPlant = async () => {
    if (!newPlant.name) return toast.error("Nome obrigatório");
    const { error } = await supabase.from("garden_plants_catalog").insert({
      name: newPlant.name,
      image_url: newPlant.image_url || null,
      harvest_days: newPlant.harvest_days,
      description: newPlant.description || null,
    });
    if (error) return toast.error(error.message);
    toast.success("Planta adicionada");
    setNewPlant({ name: "", image_url: "", harvest_days: 30, description: "" });
    load();
  };

  const deletePlant = async (id: string) => {
    const { error } = await supabase.from("garden_plants_catalog").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const addMessage = async () => {
    if (!newMsg.message_text) return toast.error("Mensagem obrigatória");
    const { error } = await supabase.from("garden_messages").insert(newMsg);
    if (error) return toast.error(error.message);
    setNewMsg({ category: CATEGORIES[0], message_text: "" });
    load();
  };

  const deleteMessage = async (id: string) => {
    const { error } = await supabase.from("garden_messages").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Sprout className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Minha Horta — Gestão</h2>
      </div>

      <Tabs defaultValue="plants">
        <TabsList>
          <TabsTrigger value="plants">Catálogo de Plantas</TabsTrigger>
          <TabsTrigger value="messages">Mensagens / Sugestões</TabsTrigger>
        </TabsList>

        <TabsContent value="plants">
          <Card className="p-4 mb-4">
            <h3 className="font-semibold mb-3">Adicionar planta</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                placeholder="Nome (ex: Tomate)"
                value={newPlant.name}
                onChange={(e) => setNewPlant({ ...newPlant, name: e.target.value })}
              />
              <Input
                placeholder="URL da imagem"
                value={newPlant.image_url}
                onChange={(e) => setNewPlant({ ...newPlant, image_url: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Dias para colheita"
                value={newPlant.harvest_days}
                onChange={(e) => setNewPlant({ ...newPlant, harvest_days: parseInt(e.target.value) || 30 })}
              />
              <Textarea
                placeholder="Descrição"
                value={newPlant.description}
                onChange={(e) => setNewPlant({ ...newPlant, description: e.target.value })}
                className="sm:col-span-2"
              />
            </div>
            <Button onClick={addPlant} className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Adicionar
            </Button>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {plants.map((p) => (
              <Card key={p.id} className="p-3 flex gap-3 items-start">
                <div className="h-16 w-16 rounded-md bg-muted overflow-hidden flex-shrink-0">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Sprout className="h-6 w-6 text-primary/60" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.harvest_days} dias</p>
                  {p.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
                  )}
                </div>
                <Button size="icon" variant="ghost" onClick={() => deletePlant(p.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Card>
            ))}
            {plants.length === 0 && (
              <p className="text-muted-foreground text-sm col-span-full text-center py-6">
                Nenhuma planta cadastrada ainda.
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="messages">
          <Card className="p-4 mb-4">
            <h3 className="font-semibold mb-3">Adicionar mensagem</h3>
            <div className="flex flex-col gap-3">
              <select
                className="bg-background border border-border rounded-md p-2"
                value={newMsg.category}
                onChange={(e) => setNewMsg({ ...newMsg, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <Textarea
                placeholder="Texto da mensagem"
                value={newMsg.message_text}
                onChange={(e) => setNewMsg({ ...newMsg, message_text: e.target.value })}
              />
              <Button onClick={addMessage} className="gap-2 self-start">
                <Plus className="h-4 w-4" /> Adicionar
              </Button>
            </div>
          </Card>

          <div className="space-y-2">
            {messages.map((m) => (
              <Card key={m.id} className="p-3 flex justify-between items-start gap-2">
                <div>
                  <p className="text-xs text-primary uppercase font-semibold">{m.category}</p>
                  <p className="text-sm">{m.message_text}</p>
                </div>
                <Button size="icon" variant="ghost" onClick={() => deleteMessage(m.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Card>
            ))}
            {messages.length === 0 && (
              <p className="text-muted-foreground text-sm text-center py-6">Nenhuma mensagem cadastrada.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
