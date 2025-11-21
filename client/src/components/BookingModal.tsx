import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Resource } from "@shared/schema";
import { useAuth } from "@/lib/auth";

interface BookingModalProps {
  resource: Resource | null;
  open: boolean;
  onClose: () => void;
}

export function BookingModal({ resource, open, onClose }: BookingModalProps) {
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [notes, setNotes] = useState("");
  const [conflictCheck, setConflictCheck] = useState<{ hasConflict: boolean; message: string } | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const createBookingMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/bookings", data);
    },
    onSuccess: () => {
      toast({
        title: "Booking Confirmed",
        description: "Your resource has been successfully booked.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Unable to create booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const checkConflictMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/bookings/check-conflict", data);
    },
    onSuccess: (data: any) => {
      setConflictCheck(data);
    },
  });

  const handleCheckConflict = () => {
    if (!resource || !startTime || !endTime) return;

    checkConflictMutation.mutate({
      resourceId: resource.id,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resource || !user) return;

    createBookingMutation.mutate({
      resourceId: resource.id,
      userId: user.id,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      purpose,
      notes,
    });
  };

  const handleClose = () => {
    setStartTime("");
    setEndTime("");
    setPurpose("");
    setNotes("");
    setConflictCheck(null);
    onClose();
  };

  if (!resource) return null;

  const isFormValid = startTime && endTime && purpose && new Date(endTime) > new Date(startTime);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl" data-testid="dialog-booking-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">Book Resource</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-3">Resource Details</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>
                    <p className="font-medium" data-testid="text-resource-name">{resource.name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <p className="font-medium capitalize">{resource.type.replace("_", " ")}</p>
                  </div>
                  {resource.description && (
                    <div>
                      <span className="text-muted-foreground">Description:</span>
                      <p className="text-muted-foreground">{resource.description}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg mb-3">Booking Information</h3>
              
              <div className="space-y-2">
                <Label htmlFor="startTime">
                  <Calendar className="h-4 w-4 inline mr-1" />
                  Start Time
                </Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  data-testid="input-start-time"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime">
                  <Clock className="h-4 w-4 inline mr-1" />
                  End Time
                </Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  data-testid="input-end-time"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose</Label>
                <Input
                  id="purpose"
                  placeholder="e.g., Class presentation, Lab work"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  required
                  data-testid="input-purpose"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  data-testid="textarea-notes"
                />
              </div>

              {isFormValid && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCheckConflict}
                  disabled={checkConflictMutation.isPending}
                  className="w-full"
                  data-testid="button-check-conflict"
                >
                  Check Availability
                </Button>
              )}

              {conflictCheck && (
                <Alert variant={conflictCheck.hasConflict ? "destructive" : "default"} data-testid="alert-conflict-status">
                  {conflictCheck.hasConflict ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <AlertDescription>{conflictCheck.message}</AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={handleClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isFormValid || createBookingMutation.isPending || conflictCheck?.hasConflict}
              data-testid="button-confirm-booking"
            >
              {createBookingMutation.isPending ? "Booking..." : "Confirm Booking"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
