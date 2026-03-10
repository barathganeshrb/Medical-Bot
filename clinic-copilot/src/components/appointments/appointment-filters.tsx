"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarIcon, ListIcon, FilterIcon } from "lucide-react";
import { format } from "date-fns";

interface AppointmentFiltersProps {
  currentStatus?: string;
  currentDate?: string;
  currentView?: string;
}

export function AppointmentFilters({
  currentStatus,
  currentDate,
  currentView,
}: AppointmentFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleStatusChange = (status: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!status || status === "all") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    router.push(`?${params.toString()}`);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) {
      params.set("date", e.target.value);
    } else {
      params.delete("date");
    }
    router.push(`?${params.toString()}`);
  };

  const handleViewChange = (view: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", view);
    router.push(`?${params.toString()}`);
  };

  const handleClearFilters = () => {
    router.push("/doctor/appointments");
  };

  const hasFilters = currentStatus || currentDate;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          {/* View Toggle */}
          <div className="flex-1">
            <Label className="mb-2 block text-sm font-medium">View</Label>
            <Tabs
              value={currentView || "list"}
              onValueChange={handleViewChange}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="list" className="flex items-center gap-2">
                  <ListIcon className="h-4 w-4" />
                  List
                </TabsTrigger>
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  Calendar
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Status Filter */}
          <div className="flex-1">
            <Label htmlFor="status" className="mb-2 block text-sm font-medium">
              Status
            </Label>
            <Select
              value={currentStatus || "all"}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Filter */}
          <div className="flex-1">
            <Label htmlFor="date" className="mb-2 block text-sm font-medium">
              Date
            </Label>
            <Input
              type="date"
              id="date"
              value={currentDate || ""}
              onChange={handleDateChange}
              className="w-full"
            />
          </div>

          {/* Clear Filters Button */}
          {hasFilters && (
            <Button variant="outline" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
