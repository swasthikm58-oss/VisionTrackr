import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Monitor, Laptop, FileText, FlaskConical } from "lucide-react";
import type { Resource } from "@shared/schema";
import classroomImg from "@assets/generated_images/modern_classroom_with_projector.png";
import laptopImg from "@assets/generated_images/laptop_computers_for_education.png";
import conferenceImg from "@assets/generated_images/conference_room_with_whiteboard.png";
import labImg from "@assets/generated_images/science_laboratory_classroom.png";

interface ResourceCardProps {
  resource: Resource;
  onBook: (resource: Resource) => void;
}

const resourceImages: Record<string, string> = {
  projector: classroomImg,
  laptop: laptopImg,
  whiteboard: conferenceImg,
  lab_equipment: labImg,
  tablet: laptopImg,
  room: conferenceImg,
};

const resourceIcons: Record<string, any> = {
  projector: Monitor,
  laptop: Laptop,
  whiteboard: FileText,
  lab_equipment: FlaskConical,
  tablet: Laptop,
  room: MapPin,
};

const statusConfig = {
  available: {
    color: "bg-available text-white",
    label: "Available",
  },
  in_use: {
    color: "bg-in-use text-white",
    label: "In Use",
  },
  booked: {
    color: "bg-booked text-white",
    label: "Booked",
  },
  maintenance: {
    color: "bg-maintenance text-white",
    label: "Maintenance",
  },
};

export function ResourceCard({ resource, onBook }: ResourceCardProps) {
  const statusInfo = statusConfig[resource.status as keyof typeof statusConfig];
  const ResourceIcon = resourceIcons[resource.type] || Monitor;

  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200" data-testid={`card-resource-${resource.id}`}>
      <div className="aspect-video overflow-hidden bg-muted relative">
        <img
          src={resource.imageUrl || resourceImages[resource.type] || classroomImg}
          alt={resource.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3">
          <Badge className={`${statusInfo.color} font-medium px-3 py-1`} data-testid={`badge-status-${resource.id}`}>
            {statusInfo.label}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-foreground mb-1 truncate" data-testid={`text-resource-name-${resource.id}`}>
              {resource.name}
            </h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ResourceIcon className="h-4 w-4 flex-shrink-0" />
              <span className="capitalize">{resource.type.replace("_", " ")}</span>
            </div>
          </div>
        </div>

        {resource.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {resource.description}
          </p>
        )}

        <div className="flex items-center gap-4 mb-4 text-sm">
          {resource.serialNumber && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <span className="font-mono text-xs">{resource.serialNumber}</span>
            </div>
          )}
          {resource.quantity > 1 && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>Qty: {resource.quantity}</span>
            </div>
          )}
        </div>

        <Button
          onClick={() => onBook(resource)}
          disabled={resource.status !== "available"}
          className="w-full"
          data-testid={`button-book-${resource.id}`}
        >
          <Calendar className="h-4 w-4 mr-2" />
          {resource.status === "available" ? "Book Resource" : "Unavailable"}
        </Button>
      </CardContent>
    </Card>
  );
}
