import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import usePresence from "@convex-dev/presence/react";

interface Props {
  conversationId: Id<"conversations">;
  onBack: () => void;
}

export function ChatWindow({ conversationId, onBack }: Props) {
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const messages = useQuery(api.messages.getMessages, { conversationId });
  const conversation = useQuery(api.conversations.getConversation, { conversationId });
  const myProfile = useQuery(api.users.getMyProfile);
  const sendMessage = useMutation(api.messages.sendMessage);
  const markAsRead = useMutation(api.messages.markAsRead);
  const generateUploadUrl = useMutation(api.messages.generateUploadUrl);
  const userId = useQuery(api.presence.getUserId);

  const presenceState = usePresence(
    api.presence,
    `conv-${conversationId}`,
    userId ?? "",
    10000
  );

  const otherParticipants = conversation?.participants.filter(
    (p) => p !== myProfile?.userId
  ) ?? [];

  const otherProfiles = useQuery(
    api.users.getUserProfile,
    otherParticipants[0] ? { userId: otherParticipants[0] } : "skip"
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (conversationId) {
      markAsRead({ conversationId });
    }
  }, [conversationId, messages?.length]);

  const isOtherOnline = presenceState?.some(
    (p) => p.userId !== userId
  );

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const content = message.trim();
    setMessage("");
    await sendMessage({ conversationId, content, type: "text" });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      await sendMessage({
        conversationId,
        content: "📷 صورة",
        type: "image",
        storageId,
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const chatName = otherProfiles?.displayName ?? "محادثة";
  const avatarColor = otherProfiles?.avatarColor ?? "#25D366";
  const initial = chatName[0]?.toUpperCase() ?? "?";

  return (
    <div className="flex flex-col h-full bg-[#0b141a]">
      {/* Header */}
      <div className="bg-[#202c33] px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onBack}
          className="md:hidden text-[#aebac1] hover:text-white p-1"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
        </button>
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
          style={{ backgroundColor: avatarColor }}
        >
          {initial}
        </div>
        <div className="flex-1 text-right">
          <h2 className="text-white font-medium text-sm">{chatName}</h2>
          <p className="text-xs text-[#8696a0]">
            {otherProfiles?.phone && `${otherProfiles.phone} · `}
            {isOtherOnline ? (
              <span className="text-[#25D366]">متصل الآن</span>
            ) : (
              <span>
                آخر ظهور:{" "}
                {otherProfiles?.lastSeen
                  ? formatLastSeen(otherProfiles.lastSeen)
                  : "غير معروف"}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 flex flex-col gap-1"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      >
        {messages === undefined ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#25D366]"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-[#182229] text-[#8696a0] text-sm px-4 py-2 rounded-lg">
              ابدأ المحادثة الآن 👋
            </div>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.senderId === myProfile?.userId;
            const prevMsg = messages[i - 1];
            const showTime =
              !prevMsg ||
              msg._creationTime - prevMsg._creationTime > 5 * 60 * 1000;

            return (
              <div key={msg._id}>
                {showTime && (
                  <div className="flex justify-center my-2">
                    <span className="bg-[#182229] text-[#8696a0] text-xs px-3 py-1 rounded-full">
                      {formatDate(msg._creationTime)}
                    </span>
                  </div>
                )}
                <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] rounded-lg px-3 py-2 shadow-sm ${
                      isMe
                        ? "bg-[#005c4b] text-white rounded-br-none"
                        : "bg-[#202c33] text-white rounded-bl-none"
                    }`}
                  >
                    {msg.type === "image" && msg.imageUrl ? (
                      <img
                        src={msg.imageUrl}
                        alt="صورة"
                        className="max-w-full rounded-md mb-1"
                        style={{ maxHeight: "300px" }}
                      />
                    ) : (
                      <p className="text-sm leading-relaxed" dir="auto">
                        {msg.content}
                      </p>
                    )}
                    <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                      <span className="text-[10px] text-[#8696a0]">
                        {new Date(msg._creationTime).toLocaleTimeString("ar-EG", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {isMe && (
                        <svg viewBox="0 0 16 11" className="w-4 h-3 fill-[#53bdeb]">
                          <path d="M11.071.653a.45.45 0 0 0-.304-.152.46.46 0 0 0-.322.114L4.954 5.727l-1.97-2.1a.459.459 0 0 0-.322-.114.45.45 0 0 0-.304.152L1.43 4.804a.47.47 0 0 0-.114.323.46.46 0 0 0 .152.303l3.325 3.325a.46.46 0 0 0 .303.152.47.47 0 0 0 .323-.114l6.478-5.765a.46.46 0 0 0 .152-.303.47.47 0 0 0-.114-.323L11.07.653zm2.8 0a.45.45 0 0 0-.304-.152.46.46 0 0 0-.322.114l-5.49 4.886.76.836 5.49-4.886a.46.46 0 0 0 .152-.303.47.47 0 0 0-.114-.323L13.87.653z" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-[#202c33] px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="text-[#aebac1] hover:text-white transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#25D366]"></div>
          ) : (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
              <path d="M1.816 15.556v.002c0 1.502.584 2.912 1.646 3.972s2.472 1.647 3.974 1.647a5.58 5.58 0 0 0 3.972-1.645l9.547-9.548c.769-.768 1.147-1.767 1.058-2.817-.079-.968-.548-1.927-1.319-2.698-1.594-1.592-4.068-1.711-5.517-.262l-7.916 7.915c-.881.881-.792 2.25.214 3.261.959.958 2.423 1.053 3.263.215l5.511-5.512c.28-.28.267-.722.053-.936l-.244-.244c-.191-.191-.567-.349-.957.04l-5.506 5.506c-.18.18-.635.127-.976-.214-.098-.097-.576-.613-.213-.973l7.915-7.917c.818-.817 2.267-.699 3.23.262.5.501.802 1.1.849 1.685.051.573-.156 1.111-.589 1.543l-9.547 9.549a3.97 3.97 0 0 1-2.829 1.171 3.975 3.975 0 0 1-2.83-1.173 3.973 3.973 0 0 1-1.172-2.828c0-1.071.415-2.076 1.172-2.83l7.209-7.211c.157-.157.264-.579.028-.814L11.5 4.36a.572.572 0 0 0-.834.018L3.456 11.59a5.58 5.58 0 0 0-1.64 3.966z" />
            </svg>
          )}
        </button>
        <form onSubmit={handleSend} className="flex-1 flex items-center gap-3">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="اكتب رسالة"
            className="flex-1 bg-[#2a3942] text-white rounded-lg px-4 py-2.5 outline-none text-sm placeholder-[#8696a0]"
            dir="auto"
          />
          <button
            type="submit"
            disabled={!message.trim()}
            className="w-10 h-10 bg-[#25D366] rounded-full flex items-center justify-center hover:bg-[#1da851] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
              <path d="M1.101 21.757L23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

function formatLastSeen(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "الآن";
  if (minutes < 60) return `منذ ${minutes} دقيقة`;
  if (hours < 24) return `منذ ${hours} ساعة`;
  if (days === 1) return "أمس";
  return date.toLocaleDateString("ar-EG");
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);

  if (days === 0) return "اليوم";
  if (days === 1) return "أمس";
  return date.toLocaleDateString("ar-EG");
}
