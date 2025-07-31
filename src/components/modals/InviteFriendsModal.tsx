import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Copy, Mail, Share2, MessageCircle, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface InviteFriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteFriendsModal({ isOpen, onClose }: InviteFriendsModalProps) {
  const { toast } = useToast();
  const [emailList, setEmailList] = useState("");
  const [customMessage, setCustomMessage] = useState(
    "Oi! Descobri uma comunidade incrível e queria te convidar para participar. Tem muito conteúdo interessante e pessoas engajadas. Vem comigo!"
  );

  const inviteLink = "https://comunidade.exemplo.com/convite/abc123";

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: "Link copiado!",
      description: "O link de convite foi copiado para a área de transferência.",
    });
  };

  const handleSendEmails = () => {
    if (!emailList.trim()) {
      toast({
        title: "Erro",
        description: "Digite pelo menos um email para enviar o convite.",
        variant: "destructive",
      });
      return;
    }

    // Simular envio de emails
    toast({
      title: "Convites enviados!",
      description: "Os convites foram enviados com sucesso por email.",
    });
    setEmailList("");
  };

  const handleShare = (platform: string) => {
    const message = encodeURIComponent(`${customMessage}\n\n${inviteLink}`);
    let url = "";

    switch (platform) {
      case "whatsapp":
        url = `https://wa.me/?text=${message}`;
        break;
      case "telegram":
        url = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(customMessage)}`;
        break;
      case "twitter":
        url = `https://twitter.com/intent/tweet?text=${message}`;
        break;
    }

    window.open(url, "_blank");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-gaming-neon-blue" />
            Convidar Amigos
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Link de Convite */}
          <div className="space-y-2">
            <Label htmlFor="invite-link">Link de Convite</Label>
            <div className="flex space-x-2">
              <Input
                id="invite-link"
                value={inviteLink}
                readOnly
                className="bg-gaming-surface border-gaming-accent"
              />
              <Button onClick={handleCopyLink} size="sm" variant="outline">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Convite por Email */}
          <div className="space-y-3">
            <Label htmlFor="emails">Convidar por Email</Label>
            <Textarea
              id="emails"
              placeholder="Digite os emails separados por vírgula ou quebra de linha&#10;exemplo@email.com, outro@email.com"
              value={emailList}
              onChange={(e) => setEmailList(e.target.value)}
              className="bg-gaming-surface border-gaming-accent"
              rows={3}
            />
            <Button onClick={handleSendEmails} className="w-full">
              <Mail className="h-4 w-4 mr-2" />
              Enviar Convites por Email
            </Button>
          </div>

          {/* Mensagem Personalizada */}
          <div className="space-y-2">
            <Label htmlFor="message">Mensagem Personalizada</Label>
            <Textarea
              id="message"
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="bg-gaming-surface border-gaming-accent"
              rows={3}
            />
          </div>

          {/* Compartilhar em Redes Sociais */}
          <div className="space-y-3">
            <Label>Compartilhar</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                onClick={() => handleShare("whatsapp")}
                variant="outline"
                className="bg-green-600/20 border-green-600/30 hover:bg-green-600/30"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
              <Button
                onClick={() => handleShare("telegram")}
                variant="outline"
                className="bg-blue-600/20 border-blue-600/30 hover:bg-blue-600/30"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Telegram
              </Button>
              <Button
                onClick={() => handleShare("twitter")}
                variant="outline"
                className="bg-blue-400/20 border-blue-400/30 hover:bg-blue-400/30"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Twitter
              </Button>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="bg-gaming-surface p-4 rounded-lg border border-gaming-accent">
            <h4 className="text-sm font-medium mb-2">Suas Estatísticas de Convite</h4>
            <div className="flex justify-between text-sm">
              <span>Convites enviados:</span>
              <Badge variant="outline">12</Badge>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span>Amigos que aderiram:</span>
              <Badge className="bg-gaming-neon-green/20 text-gaming-neon-green">8</Badge>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}