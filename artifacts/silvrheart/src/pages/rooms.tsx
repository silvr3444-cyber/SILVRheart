import { useState } from "react";
import { useListRooms, useCreateRoom, useJoinRoom } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Mic, Video, Music, PartyPopper, Heart, Users, Radio } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Rooms() {
  const currentProfileId = 1;
  const { data: rooms, refetch } = useListRooms();
  const createRoom = useCreateRoom();
  const joinRoom = useJoinRoom();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomType, setNewRoomType] = useState("voice");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    createRoom.mutate({ data: { name: newRoomName, type: newRoomType, hostId: currentProfileId } }, {
      onSuccess: () => {
        setIsCreateOpen(false);
        setNewRoomName("");
        setNewRoomType("voice");
        refetch();
      }
    });
  };

  const handleJoin = (id: number) => {
    joinRoom.mutate({ id, data: { profileId: currentProfileId } }, {
      onSuccess: () => refetch()
    });
  };

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'music': return { border: 'border-amber-500/30', bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', icon: <Music size={16} /> };
      case 'speed-dating': return { border: 'border-pink-500/30', bg: 'bg-pink-500/10', text: 'text-pink-600 dark:text-pink-400', icon: <Heart size={16} /> };
      case 'voice': return { border: 'border-blue-500/30', bg: 'bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', icon: <Mic size={16} /> };
      case 'party': return { border: 'border-purple-500/30', bg: 'bg-purple-500/10', text: 'text-purple-600 dark:text-purple-400', icon: <PartyPopper size={16} /> };
      case 'video': return { border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', icon: <Video size={16} /> };
      default: return { border: 'border-border', bg: 'bg-muted', text: 'text-foreground', icon: <Radio size={16} /> };
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto w-full space-y-6 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Live Rooms</h1>
          <p className="text-muted-foreground mt-1">Jump into live audio, video, and party rooms</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-primary text-primary-foreground gap-2 shadow-sm">
              <Radio size={16} />
              Go Live
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-display font-bold text-xl">Start a Live Room</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Room Name</label>
                <Input value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder="e.g. Late night vibes" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Room Type</label>
                <Select value={newRoomType} onValueChange={setNewRoomType}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="voice">Voice Chat</SelectItem>
                    <SelectItem value="video">Video Call</SelectItem>
                    <SelectItem value="music">Music Session</SelectItem>
                    <SelectItem value="party">Watch Party</SelectItem>
                    <SelectItem value="speed-dating">Speed Dating</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full rounded-full" disabled={createRoom.isPending}>
                Start Room
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms?.map(room => {
          const styles = getTypeStyles(room.type);
          return (
            <Card key={room.id} className={cn("p-5 border-2 bg-card rounded-2xl flex flex-col gap-4 transition-colors", styles.border)}>
              <div className="flex justify-between items-start">
                <Badge variant="outline" className={cn("font-bold capitalize flex items-center gap-1 border-transparent", styles.bg, styles.text)}>
                  {styles.icon}
                  {room.type}
                </Badge>
                {room.isLive && (
                  <div className="flex items-center gap-1.5 bg-red-500/10 text-red-500 px-2 py-0.5 rounded-full text-xs font-bold border border-red-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    LIVE
                  </div>
                )}
              </div>
              
              <div>
                <h3 className="font-display font-bold text-lg mb-3">{room.name}</h3>
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8 border border-border">
                    <AvatarImage src={room.host?.photoUrl || undefined} />
                    <AvatarFallback>{room.host?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Host: </span>
                    <span className="font-medium">{room.host?.name}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-auto pt-4">
                <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <Users size={16} />
                  {room.participantsCount}
                </div>
                <Button 
                  className={cn("rounded-full font-bold shadow-sm hover:opacity-90", styles.bg, styles.text)}
                  variant="ghost"
                  onClick={() => handleJoin(room.id)}
                  disabled={joinRoom.isPending}
                >
                  Join Room
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}