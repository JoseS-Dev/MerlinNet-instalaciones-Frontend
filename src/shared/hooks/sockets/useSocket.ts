import {io, Socket} from "socket.io-client";
import { useEffect, useRef } from "react";
import { WS_URL } from "@/shared/config/constant";
import { useAuth } from "@/app/providers/AuthProvider";
import { getAccessToken, refreshSession } from "@/shared/lib/session-client";
import type { Notification } from "@/shared/types";

export function useSocket(onNotification: (data: Notification) => void) {
    const { user } = useAuth();
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        if(!user) return;

        const token = getAccessToken();
        const socket = io(`${WS_URL.replace(/\/$/, "")}/notifications`, {
            withCredentials: true,
            auth: token ? { token } : undefined,
        });
        socketRef.current = socket;

        let hasRetried = false;

        socket.on('connect', () => {
            hasRetried = false;
        });

        socket.on('notification', (data: Notification) => {
            onNotification(data);
        });

        socket.on('connect_error', () => {
            // Si la sesión expiró se renueva y se reintenta la conexión con la cookie nueva
            if(hasRetried) return;
            hasRetried = true;
            void refreshSession().then((refreshed) => {
                if(refreshed) socket.connect();
            });
        });

        return () => {socket.disconnect();}
    }, [user, onNotification])

    return socketRef
}