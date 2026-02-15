import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Copy, MessageCircle, Share2, Users, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useInvite } from "@/hooks/useInvite";

interface InviteFriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteFriendsModal({ isOpen, onClose }: InviteFriendsModalProps) {
  const { toast } = useToast();
  const { invite, loading, getInviteLink, updateCustomMessage } = useInvite();
  const [customMessage, setCustomMessage] = useState(
    "Oi! Descobri uma comunidade incrível e queria te convidar para participar. Tem muito conteúdo interessante e pessoas engajadas. Vem comigo!"
  );

  // Sync custom message from DB
  useEffect(() => {
    if (invite?.mensagem_personalizada) {
      setCustomMessage(invite.mensagem_personalizada);
    }
  }, [invite?.mensagem_personalizada]);

  const inviteLink = getInviteLink();

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: "Link copiado!",
      description: "O link de convite foi copiado para a área de transferência.",
    });
  };

  const handleMessageBlur = () => {
    if (invite) {
      updateCustomMessage(customMessage);
    }
  };

  const getShareText = () => {
    const msg = customMessage.trim() || "Oi! Descobri uma comunidade incrível e queria te convidar para participar. Vem comigo!";
    return `${msg}\n\nEntrar na comunidade:\n${inviteLink}`;
  };

  const handleShare = (platform: string) => {
    const text = getShareText();
    let url = "";

    switch (platform) {
      case "whatsapp":
        url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        break;
      case "telegram":
        url = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(customMessage.trim())}`;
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

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Link de Convite */}
            <div className="space-y-2">
              <Label htmlFor="invite-link">Link de Convite</Label>
              <div className="flex space-x-2">
                <Input
                  id="invite-link"
                  value={inviteLink}
                  readOnly
                  className="bg-gaming-surface border-gaming-accent text-xs"
                />
                <Button onClick={handleCopyLink} size="sm" variant="outline">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Mensagem Personalizada */}
            <div className="space-y-2">
              <Label htmlFor="message">Mensagem Personalizada</Label>
              <Textarea
                id="message"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                onBlur={handleMessageBlur}
                className="bg-gaming-surface border-gaming-accent"
                rows={3}
              />
            </div>

            {/* Compartilhar - WhatsApp e Telegram */}
            <div className="space-y-3">
              <Label>Compartilhar</Label>
              <div className="grid grid-cols-2 gap-2">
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
              </div>
            </div>

            {/* Estatísticas Reais */}
            <div className="bg-gaming-surface p-4 rounded-lg border border-gaming-accent">
              <h4 className="text-sm font-medium mb-2">Suas Estatísticas de Convite</h4>
              <div className="flex justify-between text-sm">
                <span>Convites enviados:</span>
                <Badge variant="outline">{invite?.total_cliques ?? 0}</Badge>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span>Amigos que aderiram:</span>
                <Badge className="bg-gaming-neon-green/20 text-gaming-neon-green">{invite?.total_cadastros ?? 0}</Badge>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
