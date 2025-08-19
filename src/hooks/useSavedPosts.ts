import { useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface SavedPostItem {
  saved_id: string;
  post_id: string;
  saved_at: string;
  // Joined post data
  post?: {
    id: string;
    user_id: string;
    content_text: string;
    content_image?: string | null;
    content_video_url?: string | null;
    content_embed_url?: string | null;
    content_type: string;
    content_poll?: any;
    content_link?: any;
    likes_count: number;
    comments_count: number;
    shares_count: number;
    created_at: string;
    group_name?: string | null;
  };
  // Joined author profile
  author?: {
    user_id: string;
    display_name: string;
    avatar_url?: string | null;
    gamification_level: number;
  };
}

export function useSavedPosts() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<SavedPostItem[]>([]);

  const fetchSaved = useCallback(async () => {
    if (!user?.id) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      // 1) Get saved posts ids for this user
      const { data: savedRows, error: savedError } = await supabase
        .from("saved_posts")
        .select("id, post_id, saved_at")
        .eq("user_id", user.id)
        .order("saved_at", { ascending: false });
      if (savedError) throw savedError;
      const postIds = (savedRows || []).map((r) => r.post_id);
      if (postIds.length === 0) {
        setItems([]);
        return;
      }

      // 2) Fetch posts
      const { data: posts, error: postsError } = await supabase
        .from("posts")
        .select("id, user_id, content_text, content_image, content_video_url, content_embed_url, content_type, content_poll, content_link, likes_count, comments_count, shares_count, created_at, group_name")
        .in("id", postIds);
      if (postsError) throw postsError;

      // 3) Fetch authors profiles
      const authorIds = Array.from(new Set((posts || []).map((p) => p.user_id)));
      let profilesMap = new Map<string, any>();
      if (authorIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("user_id, display_name, avatar_url, gamification_level")
          .in("user_id", authorIds);
        if (profilesError) throw profilesError;
        profilesMap = new Map(profiles.map((p) => [p.user_id, p]));
      }

      // 4) Merge
      const postMap = new Map(posts?.map((p) => [p.id, p]) || []);
      const merged: SavedPostItem[] = (savedRows || []).map((r) => {
        const post = postMap.get(r.post_id);
        const author = post ? profilesMap.get(post.user_id) : undefined;
        return {
          saved_id: r.id,
          post_id: r.post_id,
          saved_at: r.saved_at as string,
          post: post as any,
          author: author as any,
        };
      }).filter((i) => !!i.post);

      setItems(merged);
    } catch (e) {
      console.error("Error fetching saved posts:", e);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  // Realtime subscription for this user's saved posts
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel("saved_posts_changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "saved_posts", filter: `user_id=eq.${user.id}` },
        () => fetchSaved()
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "saved_posts", filter: `user_id=eq.${user.id}` },
        () => fetchSaved()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, fetchSaved]);

  const isSaved = useMemo(() => {
    const idSet = new Set(items.map((i) => i.post_id));
    return (postId: string) => idSet.has(postId);
  }, [items]);

  const save = useCallback(async (postId: string) => {
    if (!user?.id) return false;
    const { error } = await supabase
      .from("saved_posts")
      .insert({ user_id: user.id, post_id: postId });
    if (error && error.message.includes("duplicate key")) return true; // already saved
    if (error) {
      console.error("Error saving post:", error);
      return false;
    }
    return true;
  }, [user?.id]);

  const unsave = useCallback(async (postId: string) => {
    if (!user?.id) return false;
    const { error } = await supabase
      .from("saved_posts")
      .delete()
      .match({ user_id: user.id, post_id: postId });
    if (error) {
      console.error("Error removing saved post:", error);
      return false;
    }
    return true;
  }, [user?.id]);

  const toggleSave = useCallback(async (postId: string) => {
    const saved = isSaved(postId);
    return saved ? unsave(postId) : save(postId);
  }, [isSaved, save, unsave]);

  return {
    loading,
    items,
    fetchSaved,
    isSaved,
    save,
    unsave,
    toggleSave,
  };
}
