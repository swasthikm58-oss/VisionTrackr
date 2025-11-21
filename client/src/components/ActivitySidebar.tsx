import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Clock, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Booking, UsageLog } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export function ActivitySidebar() {
  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings/active"],
  });

  const { data: usageLogs, isLoading: logsLoading } = useQuery<UsageLog[]>({
    queryKey: ["/api/usage/recent"],
  });

  const { data: stats } = useQuery<any>({
    queryKey: ["/api/stats/quick"],
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Quick Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stats ? (
            <>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Resources</span>
                <span className="font-semibold text-lg" data-testid="text-total-resources">{stats.totalResources || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Available Now</span>
                <span className="font-semibold text-lg text-available" data-testid="text-available-resources">{stats.availableResources || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Active Bookings</span>
                <span className="font-semibold text-lg" data-testid="text-active-bookings">{stats.activeBookings || 0}</span>
              </div>
            </>
          ) : (
            <>
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Active Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[250px]">
            {bookingsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : bookings && bookings.length > 0 ? (
              <div className="space-y-3">
                {bookings.slice(0, 5).map((booking) => (
                  <div
                    key={booking.id}
                    className="p-3 border rounded-lg space-y-2 hover-elevate"
                    data-testid={`booking-item-${booking.id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm line-clamp-1">{booking.purpose}</p>
                      <Badge variant="secondary" className="text-xs">
                        {booking.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        {new Date(booking.startTime).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8" data-testid="text-no-bookings">
                No active bookings
              </p>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[200px]">
            {logsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : usageLogs && usageLogs.length > 0 ? (
              <div className="space-y-3">
                {usageLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="text-sm" data-testid={`usage-log-${log.id}`}>
                    <p className="font-medium">
                      {log.endTime ? "Completed" : "Started"} session
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.startTime), { addSuffix: true })}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8" data-testid="text-no-activity">
                No recent activity
              </p>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
