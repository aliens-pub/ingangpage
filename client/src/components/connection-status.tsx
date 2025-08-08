export default function ConnectionStatus() {
  return (
    <div className="fixed bottom-6 right-6" data-testid="connection-status">
      <div className="glass-morphism rounded-xl px-4 py-3 flex items-center space-x-3">
        <div className="flex space-x-1">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
          <div 
            className="w-2 h-2 rounded-full bg-green-400 animate-pulse" 
            style={{ animationDelay: "0.2s" }}
          ></div>
          <div 
            className="w-2 h-2 rounded-full bg-green-400 animate-pulse" 
            style={{ animationDelay: "0.4s" }}
          ></div>
        </div>
        <span className="text-sm text-green-300 font-medium">실시간 연결됨</span>
      </div>
    </div>
  );
}
