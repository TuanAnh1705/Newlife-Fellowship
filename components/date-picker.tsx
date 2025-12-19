"use client"

import type React from "react"
import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

interface DatePickerProps {
  selected: Date | null
  onChange: (date: Date) => void
  minDate?: Date
  placeholder?: string
  label?: React.ReactNode 
  icon?: React.ReactNode
}

export default function DatePicker({ selected, onChange, minDate, placeholder, label, icon }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      onChange(date)
      setIsOpen(false)
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <label className="flex items-center gap-2 font-serif font-semibold text-gray-700">
          {icon}
          {label}
        </label>
      )}

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={`
              w-full justify-between text-left font-normal border-gray-200 hover:border-gray-300
              focus:ring-2 focus:ring-sky-500 focus:border-transparent
              ${!selected && "text-muted-foreground"}
            `}
          >
            {selected ? format(selected, "dd/MM/yyyy", { locale: vi }) : placeholder}
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-4">
            <Calendar
              mode="single"
              selected={selected || undefined}
              onSelect={handleDateSelect}
              disabled={{ before: minDate || new Date() }}
              locale={vi}
              weekStartsOn={1}
              showOutsideDays
              fixedWeeks
              className="rounded-md border-0"
            />

            <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDateSelect(new Date())}
                className="flex-1 text-sky-700 border-sky-200 hover:bg-sky-50"
              >
                Hôm nay
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const tomorrow = new Date()
                  tomorrow.setDate(tomorrow.getDate() + 1)
                  handleDateSelect(tomorrow)
                }}
                className="flex-1 text-sky-700 border-sky-200 hover:bg-sky-50"
              >
                Ngày mai
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
