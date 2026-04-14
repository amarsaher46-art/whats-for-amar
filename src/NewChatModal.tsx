import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";

interface Props {
  onClose: () => void;
  onSelectConversation: (id: Id<"conversations">) => void;
}

export function NewChatModal({ onClose, onSelectConversation }: Props) {
  const [search, setSearch] = useState("");
  const allUsers = useQuery(api.users.getAllUsers);
  const getOrCreate = useMutation(api.conversations.getOrCreateConversation);

  const filtered = allUsers?.filter(
    (u) =>
      u.displayName.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone && u.phone.includes(search))
  );

  const handleSelect = async (userId: Id<"users">) => {
    const convId = await getOrCreate({ otherUserId: userId });
    onSelectConversation(convId);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-[#111b21] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="bg-[#202c33] px-4 py-4 flex items-center gap-3">
          <button onClick={onClose} className="text-[#aebac1] hover:text-white">
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
          <h2 className="text-white font-semibold text-lg flex-1 text-right">محادثة جديدة</h2>
        </div>

        <div className="px-4 py-3">
          <div className="bg-[#202c33] rounded-lg px-4 py-2 flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#8696a0] flex-shrink-0">
              <path d="M15.009 13.805h-.636l-.22-.219a5.184 5.184 0 0 0 1.256-3.386 5.207 5.207 0 1 0-5.207 5.208 5.183 5.183 0 0 0 3.385-1.255l.221.22v.635l4.004 3.999 1.194-1.195-3.997-4.007zm-4.808 0a3.605 3.605 0 1 1 0-7.21 3.605 3.605 0 0 1 0 7.21z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالاسم أو رقم الهاتف"
              className="bg-transparent text-white text-sm outline-none flex-1 placeholder-[#8696a0]"
              dir="rtl"
              autoFocus
            />
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {filtered === undefined ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#25D366]"></div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-[#8696a0] text-sm">
              {search ? "لا توجد نتائج" : "لا يوجد مستخدمون آخرون بعد"}
            </div>
          ) : (
            filtered.map((user) => (
              <button
                key={user._id}
                onClick={() => handleSelect(user.userId)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#2a3942] transition-colors"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {user.displayName[0]?.toUpperCase()}
                </div>
                <div className="flex-1 text-right">
                  <p className="text-white font-medium text-sm">{user.displayName}</p>
                  {user.phone && (
                    <p className="text-[#8696a0] text-xs">{user.phone}</p>
                  )}
                  {user.bio && (
                    <p className="text-[#8696a0] text-xs truncate">{user.bio}</p>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
