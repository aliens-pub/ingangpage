import { useWebSocket } from '@/hooks/use-websocket';

export default function ConnectionStatus() {
  const { isConnected } = useWebSocket();
  
  return (
    <div className="fixed bottom-6 right-6" data-testid="connection-status">
      <div className="glass-morphism rounded-xl px-4 py-3 flex items-center space-x-3">
        <div className="flex space-x-1">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}></div>
          <div 
            className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}
            style={{ animationDelay: "0.2s" }}
          ></div>
          <div 
            className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}
            style={{ animationDelay: "0.4s" }}
          ></div>
        </div>
        <span className={`text-sm font-medium ${isConnected ? 'text-green-300' : 'text-red-300'}`}>
          {isConnected ? '실시간 연결됨' : '연결 중...'}
        </span>
      </div>
    </div>
  );
}
