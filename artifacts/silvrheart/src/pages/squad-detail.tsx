import { useState, useRef, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { 
  useGetSquad, 
  useListSquadMessages, 
  useSendSquadMessage 
} from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, ArrowLeft, Zap, Users } from "lucide-react";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function SquadDetail() {
  const [, params] = useRoute("/squads/:id");
  const squadId = Number(params?.id);
  const currentProfileId = 1;

  const [messageText, setMessageText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: squad } = useGetSquad(squadId, {
    query: { enabled: !!squadId }
  });

  const { data: messages = [], refetch: refetchMessages } = useListSquadMessages(
    { id: squadId },
    { query: { enabled: !!squadId, refetchInterval: 3000 } }
  );

  const sendMessage = useSendSquadMessage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    sendMessage.mutate(
      { id: squadId, data: { senderProfileId: currentProfileId, content: text } },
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
      <div className="flex flex-col p-4 border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/squads">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft size={20} />
              </Button>
            </Link>
            <div className="font-display font-bold text-lg">{squad?.name || "Squad"}</div>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 bg-secondary/10 px-3 py-1 rounded-full border border-secondary/20">
              <Zap size={14} className="text-secondary" />
              <span className="text-sm font-bold text-secondary-foreground">{squad?.score || 0} pts</span>
            </div>
            <div className="flex items-center gap-1.5 bg-muted px-3 py-1 rounded-full border border-border">
              <Users size={14} className="text-muted-foreground" />
              <span className="text-sm font-bold">{squad?.memberCount || 0}</span>
            </div>
          </div>
        </div>
        {squad?.description && (
          <p className="text-sm text-muted-foreground px-1">{squad.description}</p>
        )}
        <div className="flex gap-1 overflow-x-auto no-scrollbar pt-1 px-1">
          {squad?.members?.map(member => (
            <Avatar key={member.id} className="w-8 h-8 border-2 border-background">
              <AvatarImage src={member.photoUrl || undefined} />
              <AvatarFallback className="text-[10px]">{member.name?.[0]}</AvatarFallback>
            </Avatar>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg) => {
          const isMe = msg.senderProfileId === currentProfileId;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              {!isMe && (
                <div className="flex items-center gap-2 mb-1 pl-1">
                  <Avatar className="w-4 h-4">
                    <AvatarImage src={msg.sender?.photoUrl || undefined} />
                    <AvatarFallback className="text-[8px]">{msg.sender?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-[10px] font-medium text-muted-foreground">{msg.sender?.name}</span>
                </div>
              )}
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
            placeholder="Message the squad..."
            className="rounded-full bg-muted/50 border-0 focus-visible:ring-primary h-12 px-5"
          />
          <Button 
            type="submit" 
            size="icon" 
            className="rounded-full w-12 h-12 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
            disabled={!messageText.trim() || sendMessage.isPending}
          >
            <Send size={18} />
          </Button>
        </form>
      </div>
    </div>
  );
}