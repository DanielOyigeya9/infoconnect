"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useUser } from "./useUser";

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export function useNotifications() {
  const { user } = useUser();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadNotifications() {
    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
      console.log("Notifications:", data);

    if (error) {
      console.error(error);
    } else {
      setNotifications(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadNotifications();
  }, [user]);

  async function markAsRead(id: string) {
    const { error } = await supabase
      .from("notifications")
      .update({
        is_read: true,
      })
      .eq("id", id);

    if (!error) {
      loadNotifications();
    }
  }

  const unreadCount = notifications.filter(
    (n) => !n.is_read
  ).length;

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    refresh: loadNotifications,
  };
}