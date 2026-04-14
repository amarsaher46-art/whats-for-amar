import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";

interface Props {
  selectedConversation: Id<"conversations"> | null;
  onSelectConversation: (id: Id<"conversations">) => void;
}

export function ConversationList({ selectedConversation, onSelectConversation }: Props) {
  const conversations = useQuery(api.conversations.getMyConversations);
  const myProfile = useQuery(api.users.getMyProfile);

  if (conversations === undefined) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#25D366]"></div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="text-5xl mb-4">💬</div>
        <p className="text-[#8696a0] text-sm">لا توجد محادثات بعد</p>
        <p className="text-[#8696a0] text-xs mt-1">اضغط على أيقونة المحادثة الجديدة للبدء</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((conv) => {
        const otherProfile = conv.otherProfiles?.[0];
        const name = conv.isGroup
          ? conv.groupName
          : otherProfile?.displayName ?? "مستخدم";
        const avatarColor = otherProfile?.avatarColor ?? "#25D366";
        const initial = name?.[0]?.toUpperCase() ?? "?";
        const isSelected = selectedConversation === conv._id;

        const unreadCount = 0; // simplified

        return (
          <button
            key={conv._id}
            onClick={() => onSelectConversation(conv._id)}
            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-[#2a3942] transition-colors border-b border-[#2a3942]/50 ${
              isSelected ? "bg-[#2a3942]" : ""
            }`}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
              style={{ backgroundColor: avatarColor }}
            >
              {initial}
            </div>
            <div className="flex-1 min-w-0 text-right">
              <div className="flex items-center justify-between">
                <span className="text-[#8696a0] text-xs">
                  {conv.lastMessageTime
                    ? formatTime(conv.lastMessageTime)
                    : ""}
                </span>
                <span className="text-white font-medium text-sm truncate">{name}</span>
              </div>
              <div className="flex items-center justify-between mt-0.5">
                {unreadCount > 0 && (
                  <span className="bg-[#25D366] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                    {unreadCount}
                  </span>
                )}
                <p className="text-[#8696a0] text-xs truncate flex-1 text-right">
                  {conv.lastMessage ?? "ابدأ المحادثة"}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return date.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  } else if (days === 1) {
    return "أمس";
  } else if (days < 7) {
    return date.toLocaleDateString("ar-EG", { weekday: "short" });
  } else {
    return date.toLocaleDateString("ar-EG", { day: "2-digit", month: "2-digit" });
  }
}
