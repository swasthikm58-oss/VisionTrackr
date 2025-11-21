import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function QRPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [activeLogId, setActiveLogId] = useState<string | null>(null);

  const { data: resource, isLoading } = useQuery({
    queryKey: [`/api/qr/${id}`],
  });

  const startMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/qr/${id}/start`, {});
    },
    onSuccess: (data: any) => {
      setActiveLogId(data.id);
      toast({ title: "Success", description: "Usage session started" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start session", variant: "destructive" });
    },
  });

  const stopMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/qr/${id}/stop`, { logId: activeLogId });
    },
    onSuccess: () => {
      setActiveLogId(null);
      toast({ title: "Success", description: "Usage session ended" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to stop session", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Resource Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">The QR code you scanned is invalid or the resource doesn't exist.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{resource.name}</CardTitle>
          <CardDescription>
            {resource.type} · Status: <span className="capitalize font-medium">{resource.status}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Description</p>
            <p className="text-sm">{resource.description || "No description available"}</p>
          </div>

          <div className="space-y-2">
            {!activeLogId ? (
              <>
                <Button
                  onClick={() => startMutation.mutate()}
                  disabled={startMutation.isPending || resource.status === "maintenance"}
                  className="w-full"
                  size="lg"
                  data-testid="button-start-usage"
                >
                  {startMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Start Using
                </Button>
                <Button variant="outline" className="w-full" disabled data-testid="button-stop-usage">
                  Stop Using (inactive)
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="w-full" disabled data-testid="button-start-usage">
                  Start Using (active)
                </Button>
                <Button
                  onClick={() => stopMutation.mutate()}
                  disabled={stopMutation.isPending}
                  variant="destructive"
                  className="w-full"
                  size="lg"
                  data-testid="button-stop-usage"
                >
                  {stopMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Stop Using
                </Button>
              </>
            )}
          </div>

          <Button variant="outline" className="w-full" data-testid="button-report-issue">
            Report Issue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
