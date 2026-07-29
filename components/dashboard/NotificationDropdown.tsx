"use client";

import { Bell } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useNotifications } from "@/hooks/useNotifications";

export default function NotificationDropdown() {
  const {
    notifications,
    unreadCount,
    markAsRead,
  } = useNotifications();

  const [open, setOpen] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        ref.current &&
        !ref.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () =>
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
  }, []);

  return (
    <div className="relative" ref={ref}>

      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-full p-2 transition hover:bg-slate-100"
      >
        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-96 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

          <div className="border-b p-4">

            <h3 className="font-bold text-lg">
              Notifications
            </h3>

          </div>

          <div className="max-h-96 overflow-y-auto">

            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No notifications yet.
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() =>
                    markAsRead(notification.id)
                  }
                  className={`w-full border-b p-4 text-left transition hover:bg-slate-50 ${
                    !notification.is_read
                      ? "bg-blue-50"
                      : ""
                  }`}
                >
                  <div className="flex justify-between">

                    <h4 className="font-semibold">
                      {notification.title}
                    </h4>

                    {!notification.is_read && (
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                    )}

                  </div>

                  <p className="mt-1 text-sm text-slate-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(
                      notification.created_at
                    ).toLocaleString()}
                  </p>

                </button>
              ))
            )}

          </div>

        </div>
      )}

    </div>
  );
}