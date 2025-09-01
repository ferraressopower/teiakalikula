
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { GroupMembersModal } from "@/components/modals/GroupMembersModal";

interface GroupMember {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
}

interface GroupMembersAvatarsProps {
  members: GroupMember[];
  groupName: string;
  maxVisible?: number;
  isMobile?: boolean;
}

export function GroupMembersAvatars({
  members,
  groupName,
  maxVisible = 6,
  isMobile = false,
}: GroupMembersAvatarsProps) {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  
  const visibleMembers = members.slice(0, maxVisible);
  const extraCount = members.length - maxVisible;

  const handleAvatarClick = (userId: string) => {
    navigate(`/profile/${userId}`);
  };

  if (members.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        Nenhum membro encontrado
      </p>
    );
  }

  return (
    <>
      <TooltipProvider>
        <div className="flex items-center gap-2">
          {visibleMembers.map((member, index) => (
            <Tooltip key={member.user_id}>
              <TooltipTrigger asChild>
                <Avatar 
                  className={`h-8 w-8 cursor-pointer hover:scale-110 transition-all duration-200 border-2 border-primary/20 hover:border-primary/50 ${
                    index > 0 ? '-ml-2' : ''
                  }`}
                  onClick={() => handleAvatarClick(member.user_id)}
                  style={{ zIndex: maxVisible - index }}
                >
                  <AvatarImage src={member.avatar_url || undefined} />
                  <AvatarFallback className="text-xs bg-primary/10">
                    {member.display_name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              <TooltipContent>
                <p>Clique para ver o perfil de {member.display_name}</p>
              </TooltipContent>
            </Tooltip>
          ))}
          
          {extraCount > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div 
                  className="h-8 w-8 -ml-2 rounded-full bg-primary/10 border-2 border-primary/20 hover:border-primary/50 flex items-center justify-center cursor-pointer hover:scale-110 transition-all duration-200 hover:bg-primary/20"
                  onClick={() => setShowModal(true)}
                  style={{ zIndex: 0 }}
                >
                  <span className="text-xs text-primary font-medium">
                    +{extraCount}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Ver todos os {members.length} membros</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </TooltipProvider>

      <GroupMembersModal
        open={showModal}
        onOpenChange={setShowModal}
        members={members}
        groupName={groupName}
      />
    </>
  );
}
