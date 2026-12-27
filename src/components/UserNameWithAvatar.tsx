import { User } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/utils/cn";

type UserNameWithAvatarProps = {
  name: string;
  avatarUrl: string | null;
  className?: string;
};

// The fallback also covers an old avatar URL that no longer loads, which the
// dashboard cache can serve for up to 60 seconds.
const UserNameWithAvatar = ({
  name,
  avatarUrl,
  className,
}: UserNameWithAvatarProps) => (
  <span className={cn("flex items-center gap-2", className)}>
    <Avatar size="sm">
      <AvatarImage src={avatarUrl ?? undefined} alt="" />
      <AvatarFallback>
        <User className="size-3" />
      </AvatarFallback>
    </Avatar>
    {name}
  </span>
);

export default UserNameWithAvatar;
