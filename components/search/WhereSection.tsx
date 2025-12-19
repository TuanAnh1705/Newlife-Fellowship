"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Navigation, Building2, Mountain, Waves, Plane, MapPin } from "lucide-react"
import { City, Country } from "country-state-city"

interface WhereSectionProps {
  value: string
  onChange: (value: string) => void
  onClose: () => void
}

const removeVietnameseTones = (str: string): string => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}

const normalizeSearchString = (str: string): string => {
  return removeVietnameseTones(str)
    .toLowerCase()
    .replace(/\s+/g, '') 
}

const getIconForCity = (cityName: string) => {
  const icons = [Building2, Mountain, Waves, Plane, MapPin]
  const hash = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return icons[hash % icons.length]
}

const getColorForCity = (index: number) => {
  const colors = ["text-blue-600", "text-rose-600", "text-green-600", "text-purple-600", "text-orange-600"]
  return colors[index % colors.length]
}

export default function WhereSection({ value, onChange, onClose }: WhereSectionProps) {
  const [searchTerm, setSearchTerm] = useState(value)

  const allCities = useMemo(() => {
    const cities = City.getAllCities()
    
    return cities.map((city, index) => {
      const country = Country.getCountryByCode(city.countryCode)
      
      return {
        id: `${city.name}-${city.countryCode}-${index}`,
        cityName: city.name, 
        displayName: `${city.name}, ${country?.name || city.countryCode}`,
        countryName: country?.name || city.countryCode,
        description: `${country?.name || city.countryCode}`,
        icon: getIconForCity(city.name),
        color: getColorForCity(index),
        normalizedName: normalizeSearchString(`${city.name} ${country?.name || ''}`)
      }
    })
  }, [])

  const suggestedDestinations = useMemo(() => {
    const famousCities = [
      "Hanoi", "Bangkok", "Paris", "Melbourne", "Tokyo", 
      "London", "New York", "Singapore", "Dubai", "Sydney"
    ]
    
    return allCities.filter(city => 
      famousCities.some(famous => 
        normalizeSearchString(city.cityName).includes(normalizeSearchString(famous))
      )
    ).slice(0, 7)
  }, [allCities])

  const filteredDestinations = useMemo(() => {
    if (!searchTerm.trim()) {
      return [
        {
          id: "Gần đây",
          cityName: "",
          displayName: "Gần đây",
          countryName: "",
          description: "Tìm ở địa điểm xung quanh bạn",
          icon: Navigation,
          color: "text-blue-600",
        },
        ...suggestedDestinations
      ]
    }
    const normalizedSearch = normalizeSearchString(searchTerm)
    const filtered = allCities.filter((city) =>
      city.normalizedName.includes(normalizedSearch)
    )
    
    return filtered.slice(0, 20)
  }, [searchTerm, allCities, suggestedDestinations])

  const handleDestinationSelect = (cityName: string, displayName: string) => {
    onChange(cityName || displayName)
    onClose()
  }

  return (
    <div className="p-6 h-full flex flex-col overflow-hidden">
      <div className="mb-6 flex-shrink-0">
        <Input
          placeholder="Tìm kiếm nơi đến của bạn"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="text-lg border-0 bg-white/10 focus:bg-white/40 text-white h-10 rounded-xl"
          autoFocus
        />
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        <h3 className="text-sm font-semibold text-white mb-4 flex-shrink-0">
          {searchTerm ? `Found ${filteredDestinations.length} cities` : "Những điểm đến nổi bật"}
        </h3>
        
        <div 
          className="space-y-2 overflow-y-auto pr-2 scrollbar-hide"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          <style jsx>{`
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
          `}</style>
          
          {filteredDestinations.map((destination) => {
            const IconComponent = destination.icon
            return (
              <div
                key={destination.id}
                className="flex items-center space-x-4 p-3 hover:bg-white/20 rounded-xl cursor-pointer transition-colors"
                onClick={() => handleDestinationSelect(destination.cityName, destination.displayName)}
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-white/40 flex items-center justify-center ${destination.color}`}
                >
                  <IconComponent className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-white">{destination.displayName}</div>
                  <div className="text-sm text-gray-300">{destination.description}</div>
                </div>
              </div>
            )
          })}
          
          {filteredDestinations.length === 0 && (
            <div className="text-center text-gray-300 py-8">
              Không tìm thấy thành phố nào &quot;{searchTerm}&quot;
            </div>
          )}
        </div>
      </div>
    </div>
  )
}