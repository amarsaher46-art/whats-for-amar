import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";
import { SignOutButton } from "./SignOutButton";

interface Props {
  onClose: () => void;
}

export function ProfileModal({ onClose }: Props) {
  const profile = useQuery(api.users.getMyProfile);
  const setupProfile = useMutation(api.users.setupProfile);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  const startEdit = () => {
    setDisplayName(profile?.displayName ?? "");
    setPhone(profile?.phone ?? "");
    setBio(profile?.bio ?? "");
    setEditing(true);
  };

  const handleSave = async () => {
    try {
      await setupProfile({
        displayName: displayName.trim(),
        phone: phone.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      toast.success("تم حفظ التغييرات");
      setEditing(false);
    } catch {
      toast.error("حدث خطأ");
    }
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
          <h2 className="text-white font-semibold text-lg flex-1 text-right">الملف الشخصي</h2>
        </div>

        <div className="p-6 flex flex-col items-center gap-4">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-white font-bold text-4xl"
            style={{ backgroundColor: profile?.avatarColor ?? "#25D366" }}
          >
            {profile?.displayName?.[0]?.toUpperCase() ?? "?"}
          </div>

          {editing ? (
            <div className="w-full flex flex-col gap-3">
              <div>
                <label className="text-[#8696a0] text-xs mb-1 block text-right">الاسم</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-[#2a3942] text-white rounded-lg px-4 py-2.5 outline-none border border-transparent focus:border-[#25D366] transition-colors text-right"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="text-[#8696a0] text-xs mb-1 block text-right">رقم الهاتف</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#2a3942] text-white rounded-lg px-4 py-2.5 outline-none border border-transparent focus:border-[#25D366] transition-colors"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-[#8696a0] text-xs mb-1 block text-right">الحالة</label>
                <input
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-[#2a3942] text-white rounded-lg px-4 py-2.5 outline-none border border-transparent focus:border-[#25D366] transition-colors text-right"
                  dir="rtl"
                />
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => setEditing(false)}
                  className="flex-1 py-2.5 rounded-lg border border-[#2a3942] text-[#8696a0] hover:text-white transition-colors text-sm"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 py-2.5 rounded-lg bg-[#25D366] text-white font-semibold hover:bg-[#1da851] transition-colors text-sm"
                >
                  حفظ
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col gap-3 text-right">
              <div className="bg-[#202c33] rounded-lg p-4">
                <p className="text-[#8696a0] text-xs mb-1">الاسم</p>
                <p className="text-white font-medium">{profile?.displayName}</p>
              </div>
              {profile?.phone && (
                <div className="bg-[#202c33] rounded-lg p-4">
                  <p className="text-[#8696a0] text-xs mb-1">رقم الهاتف</p>
                  <p className="text-white" dir="ltr">{profile.phone}</p>
                </div>
              )}
              {profile?.bio && (
                <div className="bg-[#202c33] rounded-lg p-4">
                  <p className="text-[#8696a0] text-xs mb-1">الحالة</p>
                  <p className="text-white">{profile.bio}</p>
                </div>
              )}
              <button
                onClick={startEdit}
                className="w-full py-2.5 rounded-lg bg-[#25D366] text-white font-semibold hover:bg-[#1da851] transition-colors text-sm"
              >
                تعديل الملف الشخصي
              </button>
              <div className="mt-2">
                <SignOutButton />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
