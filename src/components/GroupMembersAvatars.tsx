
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
  maxVisible = 3,
  isMobile = false,
}: GroupMembersAvatarsProps) {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  
  const visibleMembers = members.slice(0, maxVisible);
  const extraCount = members.length - maxVisible;
  const displayExtraCount = extraCount > 99 ? 99 : extraCount;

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

  const avatarSize = isMobile ? "h-8 w-8" : "h-10 w-10";
  const gridCols = isMobile ? "grid-cols-4" : "grid-cols-4";

  return (
    <>
      <TooltipProvider>
        <div className={`grid ${gridCols} gap-2`}>
          {visibleMembers.map((member) => (
            <Tooltip key={member.user_id}>
              <TooltipTrigger asChild>
                <Avatar 
                  className={`${avatarSize} cursor-pointer hover:scale-110 transition-all duration-200 border-2 border-primary/20 hover:border-primary/50`}
                  onClick={() => handleAvatarClick(member.user_id)}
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
                  className={`${avatarSize} rounded-full bg-primary/10 border-2 border-primary/20 hover:border-primary/50 flex items-center justify-center cursor-pointer hover:scale-110 transition-all duration-200 hover:bg-primary/20`}
                  onClick={() => setShowModal(true)}
                >
                  <span className="text-xs text-primary font-medium">
                    +{displayExtraCount}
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
