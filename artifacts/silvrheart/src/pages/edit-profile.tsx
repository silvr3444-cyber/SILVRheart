import { useGetProfile, useUpdateProfile } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.coerce.number().min(18, "Must be at least 18"),
  city: z.string().min(2, "City is required"),
  mood: z.string().min(2, "Mood is required"),
  bio: z.string().min(10, "Bio must be at least 10 characters"),
  hobbies: z.string(), // We'll convert comma separated to array
  photoUrl: z.string().url("Must be a valid URL").optional().or(z.literal('')),
});

export default function EditProfile() {
  const currentProfileId = 1;
  const { data: profile, isLoading } = useGetProfile(currentProfileId);
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      age: 18,
      city: "",
      mood: "",
      bio: "",
      hobbies: "",
      photoUrl: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name,
        age: profile.age,
        city: profile.city,
        mood: profile.mood,
        bio: profile.bio,
        hobbies: profile.hobbies.join(", "),
        photoUrl: profile.photoUrl || "",
      });
    }
  }, [profile, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const hobbiesArray = values.hobbies.split(",").map(h => h.trim()).filter(Boolean);
    
    updateProfile.mutate(
      {
        id: currentProfileId,
        data: {
          ...values,
          hobbies: hobbiesArray,
        }
      },
      {
        onSuccess: () => {
          toast({
            title: "Profile updated",
            description: "Your changes have been saved successfully.",
          });
        }
      }
    );
  };

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto w-full pb-24">
      <h1 className="text-3xl font-display font-bold mb-6 text-foreground">Edit Profile</h1>

      <Card className="p-6 md:p-8 rounded-3xl border-border bg-card shadow-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-muted/50 border-0" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="bg-muted/50 border-0" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-muted/50 border-0" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="mood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Mood (e.g. Adventurous, Chill)</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-muted/50 border-0" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="photoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Photo URL</FormLabel>
                  <FormControl>
                    <Input {...field} className="bg-muted/50 border-0" placeholder="https://..." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="hobbies"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hobbies (comma separated)</FormLabel>
                  <FormControl>
                    <Input {...field} className="bg-muted/50 border-0" placeholder="Music, Art, Traveling" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      className="min-h-[120px] bg-muted/50 border-0 resize-none" 
                      placeholder="Tell us about yourself..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full rounded-full h-12 text-lg shadow-lg shadow-primary/20"
              disabled={updateProfile.isPending}
            >
              {updateProfile.isPending ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}
