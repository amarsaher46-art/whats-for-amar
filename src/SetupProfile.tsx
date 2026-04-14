import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function SetupProfile() {
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const setupProfile = useMutation(api.users.setupProfile);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error("من فضلك أدخل اسمك");
      return;
    }
    try {
      await setupProfile({ displayName: displayName.trim(), phone: phone.trim() || undefined, bio: bio.trim() || undefined });
      toast.success("تم إنشاء الملف الشخصي!");
    } catch {
      toast.error("حدث خطأ، حاول مرة أخرى");
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-[#111b21] min-h-screen">
      <div className="w-full max-w-md mx-auto p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-[#25D366] rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
            👤
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">إعداد ملفك الشخصي</h1>
          <p className="text-[#8696a0]">أدخل بياناتك للبدء</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-[#202c33] rounded-2xl p-6 shadow-xl flex flex-col gap-4">
          <div>
            <label className="text-[#8696a0] text-sm mb-1 block">الاسم *</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="اسمك الكامل"
              className="w-full bg-[#2a3942] text-white rounded-lg px-4 py-3 outline-none border border-transparent focus:border-[#25D366] transition-colors"
              dir="rtl"
            />
          </div>
          <div>
            <label className="text-[#8696a0] text-sm mb-1 block">رقم الهاتف</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+20 1XX XXX XXXX"
              className="w-full bg-[#2a3942] text-white rounded-lg px-4 py-3 outline-none border border-transparent focus:border-[#25D366] transition-colors"
              dir="ltr"
            />
          </div>
          <div>
            <label className="text-[#8696a0] text-sm mb-1 block">الحالة</label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="متاح"
              className="w-full bg-[#2a3942] text-white rounded-lg px-4 py-3 outline-none border border-transparent focus:border-[#25D366] transition-colors"
              dir="rtl"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#25D366] text-white font-bold py-3 rounded-lg hover:bg-[#1da851] transition-colors mt-2"
          >
            ابدأ المحادثات
          </button>
        </form>
      </div>
    </div>
  );
}
