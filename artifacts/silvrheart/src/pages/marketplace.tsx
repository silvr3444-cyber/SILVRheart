import { useState } from "react";
import { useListProducts, useListStores, usePlaceOrder } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Store as StoreIcon, Check } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function Marketplace() {
  const currentProfileId = 1;
  const [category, setCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  
  const { data: products, refetch: refetchProducts } = useListProducts({ 
    category: category === "all" ? undefined : category 
  });
  const { data: stores } = useListStores();
  
  const placeOrder = usePlaceOrder();

  const handleOrder = () => {
    if (!selectedProduct) return;
    placeOrder.mutate({ 
      data: { profileId: currentProfileId, productId: selectedProduct.id, quantity: 1 } 
    }, {
      onSuccess: () => {
        setSelectedProduct(null);
        refetchProducts();
      }
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto w-full space-y-8 pb-24">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Marketplace</h1>
        <p className="text-muted-foreground mt-1">Cop the freshest drops from local creators</p>
      </div>

      <Tabs value={category} onValueChange={setCategory} className="w-full">
        <TabsList className="bg-muted/50 p-1 rounded-full w-full justify-start overflow-x-auto no-scrollbar">
          <TabsTrigger value="all" className="rounded-full px-6">All</TabsTrigger>
          <TabsTrigger value="Fashion" className="rounded-full px-6">Fashion</TabsTrigger>
          <TabsTrigger value="Art" className="rounded-full px-6">Art</TabsTrigger>
          <TabsTrigger value="Music" className="rounded-full px-6">Music</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products?.map(product => (
          <Card 
            key={product.id} 
            className="overflow-hidden border-border bg-card shadow-sm rounded-2xl cursor-pointer group hover:border-primary/50 transition-colors"
            onClick={() => setSelectedProduct(product)}
          >
            <div className="aspect-square bg-muted relative overflow-hidden">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <ShoppingBag size={32} opacity={0.2} />
                </div>
              )}
              {product.inStock && (
                <Badge className="absolute top-2 left-2 bg-green-500 text-white border-none font-bold text-[10px] px-2 py-0.5">
                  IN STOCK
                </Badge>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-bold text-sm line-clamp-1 mb-1">{product.name}</h3>
              <p className="text-xs text-muted-foreground line-clamp-1 mb-3">{product.store?.name}</p>
              <div className="font-display font-bold text-primary">
                KES {product.price.toLocaleString()}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="pt-8 mt-8 border-t border-border">
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">Featured Stores</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores?.map(store => (
            <Card key={store.id} className="p-4 flex items-center gap-4 bg-card border-border rounded-2xl shadow-sm">
              <div className="w-16 h-16 rounded-xl bg-muted shrink-0 overflow-hidden">
                {store.imageUrl ? (
                  <img src={store.imageUrl} alt={store.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <StoreIcon size={24} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg truncate">{store.name}</h3>
                <p className="text-sm text-muted-foreground truncate">{store.city}</p>
              </div>
              <Badge variant="secondary" className="shrink-0 rounded-full font-bold">
                {store.productCount} items
              </Badge>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="sm:max-w-[425px] overflow-hidden p-0 rounded-3xl">
          {selectedProduct && (
            <div className="flex flex-col">
              <div className="aspect-square bg-muted w-full relative">
                {selectedProduct.imageUrl ? (
                  <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <ShoppingBag size={48} opacity={0.2} />
                  </div>
                )}
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h2 className="font-display font-bold text-2xl">{selectedProduct.name}</h2>
                    <span className="font-display font-bold text-xl text-primary">KES {selectedProduct.price.toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">By {selectedProduct.store?.name}</p>
                </div>
                
                <p className="text-sm leading-relaxed text-foreground/80">
                  {selectedProduct.description}
                </p>

                <Button 
                  className="w-full rounded-full h-12 text-lg font-bold shadow-md shadow-primary/20 mt-4"
                  onClick={handleOrder}
                  disabled={!selectedProduct.inStock || placeOrder.isPending}
                >
                  {selectedProduct.inStock ? "Order Now" : "Out of Stock"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}