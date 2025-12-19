"use client"
import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface DateSectionProps {
  checkIn: Date | null
  checkOut: Date | null
  onCheckInChange: (date: Date | null) => void
  onCheckOutChange: (date: Date | null) => void
  onClose: () => void
}

export default function DateSection({
  checkIn,
  checkOut,
  onCheckInChange,
  onCheckOutChange,
  onClose,
}: DateSectionProps) {
  const [viewMode, setViewMode] = useState<"dates" | "months" | "flexible">("dates")
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const nextMonth = useMemo(
    () => new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    [currentMonth]
  )

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return

    if (!checkIn || date < checkIn) {
      onCheckInChange(date)
      onCheckOutChange(null)
      return
    }
    if (date.getTime() === checkIn.getTime()) {
       onCheckOutChange(null)
       return
    }

    if (date > checkIn) {
      onCheckOutChange(date)
      onClose()
    }
  }

  const navigateMonth = (direction: "prev" | "next") => {
    const newMonth = new Date(currentMonth)
    if (direction === "prev") newMonth.setMonth(newMonth.getMonth() - 1)
    else newMonth.setMonth(newMonth.getMonth() + 1)
    setCurrentMonth(newMonth)
  }

  return (
    <div className="p-6">
      <div className="flex justify-center mb-6">
        <div className="bg-white/40 rounded-full p-1 flex">
          {["dates"].map((mode) => (
            <Button
              key={mode}
              variant="ghost"
              size="sm"
              className={`rounded-full px-6 capitalize ${
                viewMode === mode
                  ? "bg-white/30 shadow-sm font-semibold ring-1 ring-white/10"
                  : "hover:bg-white/10"
              }`}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={() => setViewMode(mode as any)}
            >
              {mode}
            </Button>
          ))}
        </div>
      </div>

      {viewMode === "dates" && (
        <>
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" size="sm" onClick={() => navigateMonth("prev")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex space-x-8">
              <h3 className="text-lg font-semibold">
                {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </h3>
              <h3 className="text-lg font-semibold">
                {nextMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </h3>
            </div>

            <Button variant="ghost" size="sm" onClick={() => navigateMonth("next")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex justify-center gap-8 mb-6 w-full">
            <div className="w-fit">
              <Calendar
                mode="single"
                selected={checkIn || undefined}
                onSelect={handleDateSelect}
                month={currentMonth}
                disableNavigation
                className="rounded-md border-0 bg-white/40"
              />
            </div>

            <div className="w-fit">
              <Calendar
                mode="single"
                selected={checkOut || undefined}
                onSelect={handleDateSelect}
                month={nextMonth}
                disableNavigation
                className="rounded-md border-0 bg-white/40"
              />
            </div>
          </div>
        </>
      )}


      <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">

        <div className="flex items-center gap-3">
          <Button variant="default" className="bg-white/20" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}