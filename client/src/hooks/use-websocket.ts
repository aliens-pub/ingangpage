import { useEffect, useRef, useState } from 'react';

export interface WebSocketMessage {
  type: 'typing' | 'stopTyping' | 'fieldUpdate';
  groupId?: string;
  field?: string;
  value?: string;
  userId?: string;
}

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const userIdRef = useRef<string>(`user-${Math.random().toString(36).substr(2, 9)}`);

  const connect = () => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
      };

      ws.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          if (message.type === 'typing' && message.userId && message.groupId && message.field) {
            const key = `${message.groupId}-${message.field}-${message.userId}`;
            setTypingUsers(prev => new Set(Array.from(prev).concat(key)));
          } else if (message.type === 'stopTyping' && message.userId && message.groupId && message.field) {
            const key = `${message.groupId}-${message.field}-${message.userId}`;
            setTypingUsers(prev => {
              const array = Array.from(prev);
              const filtered = array.filter(item => item !== key);
              return new Set(filtered);
            });
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.current.onclose = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
        setTypingUsers(new Set());
        
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 3000);
      };

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setIsConnected(false);
    }
  };

  const sendMessage = (message: Omit<WebSocketMessage, 'userId'>) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      const fullMessage = { ...message, userId: userIdRef.current };
      ws.current.send(JSON.stringify(fullMessage));
    }
  };

  const sendTyping = (groupId: string, field: string) => {
    sendMessage({ type: 'typing', groupId, field });
  };

  const sendStopTyping = (groupId: string, field: string) => {
    sendMessage({ type: 'stopTyping', groupId, field });
  };

  const isTyping = (groupId: string, field: string) => {
    const pattern = `${groupId}-${field}-`;
    return Array.from(typingUsers).some(key => 
      key.startsWith(pattern) && !key.endsWith(userIdRef.current)
    );
  };

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return {
    isConnected,
    sendTyping,
    sendStopTyping,
    isTyping,
    userId: userIdRef.current
  };
}