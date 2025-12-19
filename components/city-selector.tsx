"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { MapPin, ChevronDown, Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface CitySelectorProps {
  value: string
  onChange: (value: string) => void
  label: string
  icon?: React.ReactNode
}

const vietnamLocations = [
  // Thành phố trực thuộc trung ương
  { value: "Hà Nội", label: "Hà Nội", description: "Thủ đô, Thành phố trực thuộc trung ương", region: "Miền Bắc" },
  { value: "Hồ Chí Minh", label: "Hồ Chí Minh", description: "Thành phố trực thuộc trung ương", region: "Miền Nam" },
  { value: "Đà Nẵng", label: "Đà Nẵng", description: "Thành phố trực thuộc trung ương", region: "Miền Trung" },
  { value: "Hải Phòng", label: "Hải Phòng", description: "Thành phố trực thuộc trung ương", region: "Miền Bắc" },
  { value: "Cần Thơ", label: "Cần Thơ", description: "Thành phố trực thuộc trung ương", region: "Miền Nam" },

  // Miền Bắc
  { value: "Hà Giang", label: "Hà Giang", description: "Tỉnh miền núi phía Bắc", region: "Miền Bắc" },
  { value: "Cao Bằng", label: "Cao Bằng", description: "Tỉnh biên giới phía Bắc", region: "Miền Bắc" },
  { value: "Bắc Kạn", label: "Bắc Kạn", description: "Tỉnh miền núi phía Bắc", region: "Miền Bắc" },
  { value: "Tuyên Quang", label: "Tuyên Quang", description: "Tỉnh miền núi phía Bắc", region: "Miền Bắc" },
  { value: "Lào Cai", label: "Lào Cai", description: "Tỉnh biên giới, có Sa Pa", region: "Miền Bắc" },
  { value: "Điện Biên", label: "Điện Biên", description: "Tỉnh miền núi phía Tây Bắc", region: "Miền Bắc" },
  { value: "Lai Châu", label: "Lai Châu", description: "Tỉnh miền núi phía Tây Bắc", region: "Miền Bắc" },
  { value: "Sơn La", label: "Sơn La", description: "Tỉnh miền núi phía Tây Bắc", region: "Miền Bắc" },
  { value: "Yên Bái", label: "Yên Bái", description: "Tỉnh miền núi, có ruộng bậc thang", region: "Miền Bắc" },
  { value: "Hoà Bình", label: "Hoà Bình", description: "Tỉnh miền núi phía Tây Bắc", region: "Miền Bắc" },
  { value: "Thái Nguyên", label: "Thái Nguyên", description: "Tỉnh công nghiệp miền Bắc", region: "Miền Bắc" },
  { value: "Lạng Sơn", label: "Lạng Sơn", description: "Tỉnh biên giới phía Bắc", region: "Miền Bắc" },
  { value: "Quảng Ninh", label: "Quảng Ninh", description: "Tỉnh có Vịnh Hạ Long", region: "Miền Bắc" },
  { value: "Bắc Giang", label: "Bắc Giang", description: "Tỉnh miền Bắc", region: "Miền Bắc" },
  { value: "Phú Thọ", label: "Phú Thọ", description: "Tỉnh có đền Hùng", region: "Miền Bắc" },
  { value: "Vĩnh Phúc", label: "Vĩnh Phúc", description: "Tỉnh miền Bắc", region: "Miền Bắc" },
  { value: "Bắc Ninh", label: "Bắc Ninh", description: "Tỉnh công nghiệp miền Bắc", region: "Miền Bắc" },
  { value: "Hải Dương", label: "Hải Dương", description: "Tỉnh đồng bằng sông Hồng", region: "Miền Bắc" },
  { value: "Hưng Yên", label: "Hưng Yên", description: "Tỉnh đồng bằng sông Hồng", region: "Miền Bắc" },
  { value: "Thái Bình", label: "Thái Bình", description: "Tỉnh đồng bằng sông Hồng", region: "Miền Bắc" },
  { value: "Hà Nam", label: "Hà Nam", description: "Tỉnh đồng bằng sông Hồng", region: "Miền Bắc" },
  { value: "Nam Định", label: "Nam Định", description: "Tỉnh đồng bằng sông Hồng", region: "Miền Bắc" },
  { value: "Ninh Bình", label: "Ninh Bình", description: "Tỉnh có Tràng An, Tam Cốc", region: "Miền Bắc" },

  // Miền Trung
  { value: "Thanh Hóa", label: "Thanh Hóa", description: "Tỉnh miền Trung", region: "Miền Trung" },
  { value: "Nghệ An", label: "Nghệ An", description: "Tỉnh lớn nhất Việt Nam", region: "Miền Trung" },
  { value: "Hà Tĩnh", label: "Hà Tĩnh", description: "Tỉnh miền Trung", region: "Miền Trung" },
  { value: "Quảng Bình", label: "Quảng Bình", description: "Tỉnh có động Phong Nha", region: "Miền Trung" },
  { value: "Quảng Trị", label: "Quảng Trị", description: "Tỉnh miền Trung", region: "Miền Trung" },
  { value: "Thừa Thiên Huế", label: "Thừa Thiên Huế", description: "Tỉnh có cố đô Huế", region: "Miền Trung" },
  { value: "Quảng Nam", label: "Quảng Nam", description: "Tỉnh có Hội An, Mỹ Sơn", region: "Miền Trung" },
  { value: "Quảng Ngãi", label: "Quảng Ngãi", description: "Tỉnh miền Trung", region: "Miền Trung" },
  { value: "Bình Định", label: "Bình Định", description: "Tỉnh có Quy Nhon", region: "Miền Trung" },
  { value: "Phú Yên", label: "Phú Yên", description: "Tỉnh có Tuy Hòa", region: "Miền Trung" },
  { value: "Khánh Hòa", label: "Khánh Hòa", description: "Tỉnh có Nha Trang", region: "Miền Trung" },
  { value: "Ninh Thuận", label: "Ninh Thuận", description: "Tỉnh có Phan Rang", region: "Miền Trung" },
  { value: "Bình Thuận", label: "Bình Thuận", description: "Tỉnh có Phan Thiết, Mũi Né", region: "Miền Trung" },
  { value: "Kon Tum", label: "Kon Tum", description: "Tỉnh Tây Nguyên", region: "Tây Nguyên" },
  { value: "Gia Lai", label: "Gia Lai", description: "Tỉnh Tây Nguyên", region: "Tây Nguyên" },
  { value: "Đắk Lắk", label: "Đắk Lắk", description: "Tỉnh Tây Nguyên, có Buôn Ma Thuột", region: "Tây Nguyên" },
  { value: "Đắk Nông", label: "Đắk Nông", description: "Tỉnh Tây Nguyên", region: "Tây Nguyên" },
  { value: "Lâm Đồng", label: "Lâm Đồng", description: "Tỉnh có Đà Lạt", region: "Tây Nguyên" },

  // Miền Nam
  { value: "Bình Phước", label: "Bình Phước", description: "Tỉnh Đông Nam Bộ", region: "Miền Nam" },
  { value: "Tây Ninh", label: "Tây Ninh", description: "Tỉnh có núi Bà Đen", region: "Miền Nam" },
  { value: "Bình Dương", label: "Bình Dương", description: "Tỉnh công nghiệp phía Nam", region: "Miền Nam" },
  { value: "Đồng Nai", label: "Đồng Nai", description: "Tỉnh công nghiệp phía Nam", region: "Miền Nam" },
  { value: "Bà Rịa - Vũng Tàu", label: "Bà Rịa - Vũng Tàu", description: "Tỉnh có biển Vũng Tàu", region: "Miền Nam" },
  { value: "Long An", label: "Long An", description: "Tỉnh Đồng bằng sông Cửu Long", region: "Miền Nam" },
  { value: "Tiền Giang", label: "Tiền Giang", description: "Tỉnh Đồng bằng sông Cửu Long", region: "Miền Nam" },
  { value: "Bến Tre", label: "Bến Tre", description: "Tỉnh có nhiều dừa", region: "Miền Nam" },
  { value: "Trà Vinh", label: "Trà Vinh", description: "Tỉnh Đồng bằng sông Cửu Long", region: "Miền Nam" },
  { value: "Vĩnh Long", label: "Vĩnh Long", description: "Tỉnh Đồng bằng sông Cửu Long", region: "Miền Nam" },
  { value: "Đồng Tháp", label: "Đồng Tháp", description: "Tỉnh có vườn quốc gia Tràm Chim", region: "Miền Nam" },
  { value: "An Giang", label: "An Giang", description: "Tỉnh có núi Sam, Châu Đốc", region: "Miền Nam" },
  { value: "Kiên Giang", label: "Kiên Giang", description: "Tỉnh có đảo Phú Quốc", region: "Miền Nam" },
  { value: "Hậu Giang", label: "Hậu Giang", description: "Tỉnh Đồng bằng sông Cửu Long", region: "Miền Nam" },
  { value: "Sóc Trăng", label: "Sóc Trăng", description: "Tỉnh Đồng bằng sông Cửu Long", region: "Miền Nam" },
  { value: "Bạc Liêu", label: "Bạc Liêu", description: "Tỉnh Đồng bằng sông Cửu Long", region: "Miền Nam" },
  { value: "Cà Mau", label: "Cà Mau", description: "Tỉnh cực Nam Việt Nam", region: "Miền Nam" },

  // Các đảo và khu vực đặc biệt
  { value: "Phú Quốc", label: "Phú Quốc", description: "Đảo ngọc, thuộc Kiên Giang", region: "Đảo" },
  { value: "Côn Đảo", label: "Côn Đảo", description: "Quần đảo, thuộc Bà Rịa - Vũng Tàu", region: "Đảo" },
  { value: "Cát Bà", label: "Cát Bà", description: "Đảo thuộc Hải Phòng", region: "Đảo" },
]

export default function CitySelector({ value, onChange, label, icon }: CitySelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredLocations = useMemo(() => {
    if (!searchTerm) return vietnamLocations

    return vietnamLocations.filter(
      (location) =>
        location.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        location.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        location.region.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [searchTerm])

  const groupedLocations = useMemo(() => {
    const groups: Record<string, typeof vietnamLocations> = {}
    filteredLocations.forEach((location) => {
      if (!groups[location.region]) {
        groups[location.region] = []
      }
      groups[location.region].push(location)
    })
    return groups
  }, [filteredLocations])

  const selectedLocation = vietnamLocations.find((location) => location.value === value)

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
            className="w-full justify-between h-9 px-4 border-gray-200 hover:border-sky-300 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-200 bg-transparent"
          >
            <span className={cn("truncate", !value && "text-gray-500")}>
              {selectedLocation ? selectedLocation.label : "Chọn tỉnh thành"}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto min-w-[200px] max-w-[500px] p-0 shadow-xl border-0" align="start">
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm tỉnh thành..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="max-h-80 overflow-auto">
            {Object.keys(groupedLocations).length === 0 ? (
              <div className="p-4 text-center text-gray-500">Không tìm thấy tỉnh thành nào</div>
            ) : (
              Object.entries(groupedLocations).map(([region, locations]) => (
                <div key={region}>
                  {!searchTerm && (
                    <div className="px-4 py-2 bg-gray-50 text-sm font-medium text-gray-600 border-b border-gray-100">
                      {region}
                    </div>
                  )}
                  {locations.map((location) => (
                    <button
                      key={location.value}
                      onClick={() => {
                        onChange(location.value)
                        setOpen(false)
                        setSearchTerm("")
                      }}
                      className={cn(
                        "w-full px-4 py-3 text-left hover:bg-sky-50 transition-colors duration-150 border-b border-gray-50 last:border-b-0",
                        value === location.value && "bg-sky-50 text-sky-700",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-sky-600 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium truncate">{location.label}</div>
                          <div className="text-sm text-gray-500 truncate">{location.description}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
