import { useState, useRef, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { 
  useListMessages, 
  useSendMessage, 
  useGetMessageSuggestions, 
  useGetChemistryScore,
  useGetProfile
} from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, ArrowLeft, Bot, Sparkles } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function Chat() {
  const [, params] = useRoute("/chat/:matchId");
  const matchId = Number(params?.matchId);
  const currentProfileId = 1;

  const [messageText, setMessageText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], refetch: refetchMessages } = useListMessages(
    { matchId },
    { query: { enabled: !!matchId, refetchInterval: 3000 } }
  );

  const { data: chemistry } = useGetChemistryScore(matchId, {
    query: { enabled: !!matchId }
  });

  const { data: suggestions } = useGetMessageSuggestions(
    { matchId },
    { query: { enabled: !!matchId && messages.length > 0 } }
  );

  const sendMessage = useSendMessage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    sendMessage.mutate(
      { data: { matchId, senderProfileId: currentProfileId, content: text } },
      {
        onSuccess: () => {
          setMessageText("");
          refetchMessages();
        }
      }
    );
  };

  return (
    <div className="flex flex-col h-full bg-background max-w-3xl mx-auto w-full border-x border-border">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Link href="/matches">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <div className="font-display font-bold text-lg">Conversation</div>
        </div>
        
        {chemistry && (
          <div className="flex items-center gap-2 bg-secondary/10 px-3 py-1.5 rounded-full border border-secondary/20">
            <Sparkles size={14} className="text-secondary" />
            <span className="text-sm font-bold text-secondary-foreground">{chemistry.chemistry}% Chem</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg) => {
          const isMe = msg.senderProfileId === currentProfileId;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                  isMe 
                    ? "bg-primary text-primary-foreground rounded-tr-sm" 
                    : "bg-muted text-foreground rounded-tl-sm"
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[10px] text-muted-foreground mt-1 px-1">
                {format(new Date(msg.createdAt), "HH:mm")}
              </span>
            </div>
          );
        })}
      </div>

      {/* Suggestions */}
      {suggestions?.suggestions && suggestions.suggestions.length > 0 && (
        <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-center bg-primary/10 text-primary w-8 h-8 rounded-full shrink-0">
            <Bot size={16} />
          </div>
          {suggestions.suggestions.map((sug, i) => (
            <Button
              key={i}
              variant="outline"
              size="sm"
              className="rounded-full whitespace-nowrap shrink-0 border-primary/20 text-primary hover:bg-primary/10"
              onClick={() => handleSend(sug)}
            >
              {sug}
            </Button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border bg-card">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(messageText);
          }}
        >
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type a message..."
            className="rounded-full bg-muted/50 border-0 focus-visible:ring-primary h-12 px-5"
          />
          <Button 
            type="submit" 
            size="icon" 
            className="rounded-full w-12 h-12 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground"
            disabled={!messageText.trim() || sendMessage.isPending}
          >
            <Send size={18} />
          </Button>
        </form>
      </div>
    </div>
  );
}
