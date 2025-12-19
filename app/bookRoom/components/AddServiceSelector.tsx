/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Check, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ServiceItem {
  id: number
  serviceName: string
  price: number
  icon?: string
}

interface ServiceSelectorProps {
  services: ServiceItem[]
  selected?: ServiceItem[]
  onChange: (selected: ServiceItem[]) => void
}

const getIconComponent = (iconName?: string) => {
  if (!iconName) return LucideIcons.HelpCircle
  return (LucideIcons as any)[iconName] || LucideIcons.HelpCircle
}

export default function ServiceSelector({ services, selected = [], onChange }: ServiceSelectorProps) {
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>(selected)

  const toggle = (s: ServiceItem) => {
    const exists = selectedServices.find((x) => x.id === s.id)
    let newSelected: ServiceItem[]
    if (exists) {
      newSelected = selectedServices.filter((x) => x.id !== s.id)
    } else {
      newSelected = [...selectedServices, s]
    }
    setSelectedServices(newSelected)
    onChange(newSelected)
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      {services.map((s) => {
        const isSelected = !!selectedServices.find((x) => x.id === s.id)
        const IconComponent = getIconComponent(s.icon) as LucideIcon

        return (
          <Card
            key={s.id}
            className={cn(
              "group relative overflow-hidden transition-all duration-300 cursor-pointer hover:shadow-lg hover:scale-[1.02]",
              "border-2 bg-card/50 backdrop-blur-sm",
              isSelected
                ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                : "border-border hover:border-accent/50",
            )}
            onClick={() => toggle(s)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300",
                      isSelected
                        ? "bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg"
                        : "bg-gradient-to-br from-muted to-card text-muted-foreground group-hover:from-accent/20 group-hover:to-primary/20",
                    )}
                  >
                    <IconComponent
                      className={cn("h-6 w-6 transition-transform duration-300", isSelected && "scale-110")}
                    />
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-semibold text-card-foreground group-hover:text-green-400 transition-colors">
                      {s.serviceName}
                    </h3>
                    <div className="flex items-center gap-2">
                      <Badge variant={isSelected ? "default" : "secondary"} className="text-xs">
                        {s.price.toLocaleString()} VND
                      </Badge>
                    </div>
                  </div>
                </div>

                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border group-hover:border-accent",
                  )}
                >
                  {isSelected ? (
                    <Check className="h-4 w-4 animate-in zoom-in-50 duration-200" />
                  ) : (
                    <Plus
                      className={cn(
                        "h-4 w-4 transition-transform duration-300",
                        "group-hover:rotate-90 group-hover:text-green-400",
                      )}
                    />
                  )}
                </div>
              </div>

              {isSelected && (
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 pointer-events-none animate-in fade-in duration-300" />
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
