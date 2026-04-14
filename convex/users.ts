import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

const AVATAR_COLORS = [
  "#25D366", "#128C7E", "#075E54", "#34B7F1",
  "#6B4FBB", "#E91E63", "#FF5722", "#FF9800",
];

export const setupProfile = mutation({
  args: {
    displayName: v.string(),
    phone: v.optional(v.string()),
    bio: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    if (existing) {
      await ctx.db.patch(existing._id, {
        displayName: args.displayName,
        phone: args.phone,
        bio: args.bio,
        lastSeen: Date.now(),
      });
    } else {
      await ctx.db.insert("userProfiles", {
        userId,
        displayName: args.displayName,
        phone: args.phone,
        bio: args.bio,
        avatarColor: color,
        lastSeen: Date.now(),
      });
    }
  },
});

export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const searchUsers = query({
  args: { phone: v.string() },
  handler: async (ctx) => {
    return await ctx.db.query("userProfiles").collect();
  },
});

export const getUserProfile = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

export const updateLastSeen = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return;
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile) {
      await ctx.db.patch(profile._id, { lastSeen: Date.now() });
    }
  },
});

export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const profiles = await ctx.db.query("userProfiles").collect();
    return profiles.filter((p) => p.userId !== userId);
  },
});
