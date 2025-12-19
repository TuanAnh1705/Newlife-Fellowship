"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Filter, ChevronDown, Search, Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface Hotel {
  id: string
  name: string
  rating?: number
}

interface HotelSelectorProps {
  value: string
  onChange: (value: string) => void
  hotels: Hotel[]
  label: string
  icon?: React.ReactNode
  disabled?: boolean
}

export default function HotelSelector({ value, onChange, hotels, label, icon, disabled }: HotelSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredHotels = hotels.filter((hotel) => hotel.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const selectedHotel = hotels.find((hotel) => hotel.id === value)

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${i < Math.floor(rating) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
        />
      ))}
    </div>
  )

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 font-serif font-semibold text-gray-700">
        {icon}
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className="w-full justify-between h-12 px-4 border-gray-200 hover:border-sky-300 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 bg-transparent"
          >
            <span className={cn("truncate", !value && "text-gray-500")}>
              {selectedHotel ? selectedHotel.name : "Tất cả khách sạn"}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0 shadow-xl border-0" align="start">
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm khách sạn..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="max-h-60 overflow-auto">
            <button
              onClick={() => {
                onChange("")
                setOpen(false)
                setSearchTerm("")
              }}
              className={cn(
                "w-full px-4 py-3 text-left hover:bg-sky-50 transition-colors duration-150 border-b border-gray-50",
                !value && "bg-sky-50 text-sky-700",
              )}
            >
              <div className="flex items-center gap-3">
                <Filter className="h-4 w-4 text-sky-600" />
                <div className="font-medium">Tất cả khách sạn</div>
              </div>
            </button>
            {filteredHotels.length === 0 ? (
              <div className="p-4 text-center text-gray-500">Không tìm thấy khách sạn nào</div>
            ) : (
              filteredHotels.map((hotel) => (
                <button
                  key={hotel.id}
                  onClick={() => {
                    onChange(hotel.id)
                    setOpen(false)
                    setSearchTerm("")
                  }}
                  className={cn(
                    "w-full px-4 py-3 text-left hover:bg-sky-50 transition-colors duration-150 border-b border-gray-50 last:border-b-0",
                    value === hotel.id && "bg-sky-50 text-sky-700",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Filter className="h-4 w-4 text-sky-600" />
                      <div className="font-medium truncate">{hotel.name}</div>
                    </div>
                    {hotel.rating && renderStars(hotel.rating)}
                  </div>
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
