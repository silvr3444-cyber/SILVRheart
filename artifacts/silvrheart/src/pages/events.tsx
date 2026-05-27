import { useState } from "react";
import { useListEvents, useBuyTicket, useListMyTickets } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Ticket as TicketIcon } from "lucide-react";
import { format } from "date-fns";

export default function Events() {
  const currentProfileId = 1;
  const [cityFilter, setCityFilter] = useState("");
  
  const { data: events, refetch: refetchEvents } = useListEvents({ city: cityFilter || undefined });
  const { data: myTickets, refetch: refetchTickets } = useListMyTickets({ profileId: currentProfileId });
  const buyTicket = useBuyTicket();

  const handleBuy = (eventId: number) => {
    buyTicket.mutate({ id: eventId, data: { profileId: currentProfileId } }, {
      onSuccess: () => {
        refetchEvents();
        refetchTickets();
      }
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto w-full space-y-6 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-display font-bold text-foreground">Events</h1>
        <Input 
          placeholder="Filter by city..." 
          value={cityFilter}
          onChange={e => setCityFilter(e.target.value)}
          className="max-w-xs rounded-full bg-card"
        />
      </div>

      <Tabs defaultValue="explore" className="w-full">
        <TabsList className="mb-6 bg-muted/50 p-1 rounded-full">
          <TabsTrigger value="explore" className="rounded-full px-6">Explore</TabsTrigger>
          <TabsTrigger value="tickets" className="rounded-full px-6">My Tickets</TabsTrigger>
        </TabsList>

        <TabsContent value="explore" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events?.map(event => (
              <Card key={event.id} className="overflow-hidden border-border bg-card shadow-sm rounded-2xl flex flex-col">
                <div className="h-48 w-full bg-muted relative">
                  {event.imageUrl ? (
                    <img src={event.imageUrl} alt={event.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40">
                      <Calendar size={48} />
                    </div>
                  )}
                  {event.category && (
                    <Badge className="absolute top-3 left-3 bg-background/80 backdrop-blur text-foreground border-border">
                      {event.category}
                    </Badge>
                  )}
                  <Badge variant="secondary" className="absolute top-3 right-3 font-bold">
                    KES {event.price.toLocaleString()}
                  </Badge>
                </div>
                
                <div className="p-5 flex flex-col flex-1 gap-4">
                  <div>
                    <h3 className="font-display font-bold text-xl mb-2 line-clamp-1">{event.name}</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-primary" />
                        <span>{format(new Date(event.date), "EEE dd MMM, yyyy")}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-primary" />
                        <span className="truncate">{event.venue}, {event.city}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={16} className="text-primary" />
                        <span>{event.attendeesCount} / {event.capacity} attending</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-border/50">
                    <Button 
                      className="w-full rounded-full bg-primary text-primary-foreground shadow-sm"
                      onClick={() => handleBuy(event.id)}
                      disabled={buyTicket.isPending}
                    >
                      Get Ticket
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            {events?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-2xl">
                No events found in this city.
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="tickets" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myTickets?.map(ticket => (
              <Card key={ticket.id} className="p-6 border-border bg-card shadow-sm rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -z-10" />
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <Badge variant="outline" className="mb-2 border-primary/20 text-primary">Ticket</Badge>
                    <h3 className="font-display font-bold text-lg leading-tight">{ticket.event.name}</h3>
                  </div>
                  <TicketIcon className="text-primary/50" size={24} />
                </div>
                
                <div className="space-y-3 text-sm mb-6">
                  <div className="flex items-center gap-2 text-foreground">
                    <Calendar size={14} className="text-muted-foreground" />
                    <span className="font-medium">{format(new Date(ticket.event.date), "EEE dd MMM")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-foreground">
                    <MapPin size={14} className="text-muted-foreground" />
                    <span className="font-medium truncate">{ticket.event.venue}</span>
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-xl text-center border border-border/50">
                  <div className="text-xs text-muted-foreground mb-1 uppercase tracking-widest font-bold">Entry Code</div>
                  <code className="font-mono text-lg font-bold tracking-wider text-foreground">
                    {ticket.qrCode}
                  </code>
                </div>
              </Card>
            ))}
            {myTickets?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-2xl">
                You haven't bought any tickets yet.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}