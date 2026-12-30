import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { refresh } from "./queries";

export function useLiveState() {
  const client = useQueryClient();
  useEffect(() => {
    let disposed = false;
    let socket: import("socket.io-client").Socket | undefined;
    const reconnect = () => void client.invalidateQueries();
    void import("socket.io-client")
      .then(({ io }) => {
        if (disposed) return;
        socket = io({
          path: "/api/live",
          addTrailingSlash: false,
          transports: ["polling", "websocket"],
        });
        socket.on("refresh", (topic) => {
          // Local writes already refresh the same resources when they settle.
          if (!client.isMutating({ mutationKey: [topic] }))
            void refresh(client, topic);
        });
        socket.io.on("reconnect", reconnect);
      })
      .catch(() => {
        // Inventory still polls when the socket chunk cannot load.
      });
    return () => {
      disposed = true;
      socket?.io.off("reconnect", reconnect);
      socket?.disconnect();
    };
  }, [client]);
}
