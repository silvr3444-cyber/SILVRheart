import { useState } from "react";
import { Link } from "wouter";
import { useListSquads, useCreateSquad, useJoinSquad } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, Zap } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Squads() {
  const currentProfileId = 1;
  const { data: squads, refetch } = useListSquads();
  const createSquad = useCreateSquad();
  const joinSquad = useJoinSquad();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newSquadName, setNewSquadName] = useState("");
  const [newSquadDesc, setNewSquadDesc] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSquadName.trim() || !newSquadDesc.trim()) return;
    createSquad.mutate({ data: { name: newSquadName, description: newSquadDesc, leaderId: currentProfileId } }, {
      onSuccess: () => {
        setIsCreateOpen(false);
        setNewSquadName("");
        setNewSquadDesc("");
        refetch();
      }
    });
  };

  const handleJoin = (id: number) => {
    joinSquad.mutate({ id, data: { profileId: currentProfileId } }, {
      onSuccess: () => refetch()
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto w-full space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-foreground">Squads</h1>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-primary text-primary-foreground">Create Squad</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-display font-bold text-xl">Create a New Squad</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Squad Name</label>
                <Input value={newSquadName} onChange={e => setNewSquadName(e.target.value)} placeholder="e.g. Nairobi Techies" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea value={newSquadDesc} onChange={e => setNewSquadDesc(e.target.value)} placeholder="What's this squad about?" className="rounded-xl" />
              </div>
              <Button type="submit" className="w-full rounded-full" disabled={createSquad.isPending}>
                Create Squad
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {squads?.map(squad => (
          <Card key={squad.id} className="p-5 flex flex-col gap-4 bg-card border-border rounded-2xl shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <Link href={`/squads/${squad.id}`} className="hover:underline">
                  <h3 className="font-display font-bold text-xl">{squad.name}</h3>
                </Link>
                <p className="text-muted-foreground text-sm mt-1">{squad.description}</p>
              </div>
              <Badge variant="secondary" className="flex items-center gap-1 font-bold shrink-0">
                <Zap size={14} />
                {squad.score}
              </Badge>
            </div>
            
            <div className="flex items-center gap-3 bg-muted/50 p-3 rounded-xl mt-auto border border-border/50">
              <Avatar className="w-8 h-8 border border-border">
                <AvatarImage src={squad.leader?.photoUrl || undefined} />
                <AvatarFallback><Shield size={14} /></AvatarFallback>
              </Avatar>
              <div className="flex-1 text-sm">
                <span className="text-muted-foreground">Led by </span>
                <span className="font-bold">{squad.leader?.name || "Unknown"}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground text-sm font-medium bg-card px-2 py-1 rounded-full border border-border">
                <Users size={14} />
                {squad.memberCount}
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1 rounded-full border-primary/20 text-primary hover:bg-primary/10"
                onClick={() => handleJoin(squad.id)}
                disabled={joinSquad.isPending}
              >
                Join Squad
              </Button>
              <Link href={`/squads/${squad.id}`} className="flex-1">
                <Button className="w-full rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/20">
                  View
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}