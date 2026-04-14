import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { ConversationList } from "./ConversationList";
import { ChatWindow } from "./ChatWindow";
import { NewChatModal } from "./NewChatModal";
import { ProfileModal } from "./ProfileModal";

export function ChatApp() {
  const [selectedConversation, setSelectedConversation] = useState<Id<"conversations"> | null>(null);
  const [showNewChat, setShowNewChat] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const myProfile = useQuery(api.users.getMyProfile);

  return (
    <div className="h-screen flex bg-[#111b21] overflow-hidden">
      {/* Sidebar */}
      <div className={`${selectedConversation ? "hidden md:flex" : "flex"} flex-col w-full md:w-[380px] border-r border-[#2a3942] bg-[#111b21] flex-shrink-0`}>
        {/* Header */}
        <div className="bg-[#202c33] px-4 py-3 flex items-center justify-between">
          <button onClick={() => setShowProfile(true)} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
              style={{ backgroundColor: myProfile?.avatarColor ?? "#25D366" }}
            >
              {myProfile?.displayName?.[0]?.toUpperCase() ?? "?"}
            </div>
          </button>
          <h1 className="text-white font-semibold text-lg">واتساب</h1>
          <button
            onClick={() => setShowNewChat(true)}
            className="w-10 h-10 flex items-center justify-center text-[#aebac1] hover:text-white hover:bg-[#2a3942] rounded-full transition-colors"
            title="محادثة جديدة"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
              <path d="M19.005 3.175H4.674C3.642 3.175 3 3.789 3 4.821V21.02l3.544-3.514h12.461c1.033 0 2.064-1.06 2.064-2.093V4.821c-.001-1.032-1.032-1.646-2.064-1.646zm-4.989 9.869H7.041V11.1h6.975v1.944zm3-4H7.041V7.1h9.975v1.944z" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="px-3 py-2 bg-[#111b21]">
          <div className="bg-[#202c33] rounded-lg px-4 py-2 flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#8696a0] flex-shrink-0">
              <path d="M15.009 13.805h-.636l-.22-.219a5.184 5.184 0 0 0 1.256-3.386 5.207 5.207 0 1 0-5.207 5.208 5.183 5.183 0 0 0 3.385-1.255l.221.22v.635l4.004 3.999 1.194-1.195-3.997-4.007zm-4.808 0a3.605 3.605 0 1 1 0-7.21 3.605 3.605 0 0 1 0 7.21z" />
            </svg>
            <input
              type="text"
              placeholder="بحث أو بدء محادثة جديدة"
              className="bg-transparent text-white text-sm outline-none flex-1 placeholder-[#8696a0]"
              dir="rtl"
            />
          </div>
        </div>

        <ConversationList
          selectedConversation={selectedConversation}
          onSelectConversation={setSelectedConversation}
        />
      </div>

      {/* Chat Window */}
      <div className={`${selectedConversation ? "flex" : "hidden md:flex"} flex-1 flex-col`}>
        {selectedConversation ? (
          <ChatWindow
            conversationId={selectedConversation}
            onBack={() => setSelectedConversation(null)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#222e35]">
            <div className="w-32 h-32 bg-[#25D366] rounded-full flex items-center justify-center mb-6 opacity-20">
              <svg viewBox="0 0 24 24" className="w-20 h-20 fill-white">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </div>
            <h2 className="text-[#e9edef] text-2xl font-light mb-2">واتساب ويب</h2>
            <p className="text-[#8696a0] text-sm text-center max-w-xs">
              اختر محادثة من القائمة أو ابدأ محادثة جديدة
            </p>
          </div>
        )}
      </div>

      {showNewChat && (
        <NewChatModal
          onClose={() => setShowNewChat(false)}
          onSelectConversation={(id) => {
            setSelectedConversation(id);
            setShowNewChat(false);
          }}
        />
      )}

      {showProfile && (
        <ProfileModal onClose={() => setShowProfile(false)} />
      )}
    </div>
  );
}
