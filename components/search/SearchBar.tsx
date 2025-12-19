/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Search } from "lucide-react"
import WhereSection from "./WhereSection"
import DateSection from "./DateSection"
import { AnimatePresence, motion } from "framer-motion"

interface SearchBarProps {
    onSearch: (searchData: any) => void
    compact?: boolean
}

export default function SearchBar({ onSearch, compact = false }: SearchBarProps) {
    const [activeSection, setActiveSection] = useState<string | null>(null)
    const [searchData, setSearchData] = useState({
        destination: "", 
        checkIn: null as Date | null,
        checkOut: null as Date | null,
    })

    const handleSectionClick = (section: string) => {
        setActiveSection(activeSection === section ? null : section)
    }

    const handleSearch = () => {
        if (!searchData.destination && !searchData.checkIn && !searchData.checkOut) {
            console.warn("Please select at least one search criteria")
            return
        }

        console.log("Searching with params:", {
            destination: searchData.destination,
            checkIn: searchData.checkIn?.toISOString(),
            checkOut: searchData.checkOut?.toISOString(),
        })

        onSearch(searchData)
        setActiveSection(null)
    }

    const updateSearchData = (key: string, value: any) => {
        setSearchData((prev) => ({
            ...prev,
            [key]: value,
        }))
    }

    return (
        <div
            className={`flex items-center justify-center w-full transition-all duration-300 ${compact
                ? "bg-black/20 px-4 py-2 rounded-full scale-95"
                : "bg-white/20 backdrop-blur-lg px-6 py-3 rounded-full shadow-lg scale-100"
                }`}
        >
            <div className="flex items-center gap-2 w-full max-w-250">
                <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className={`flex flex-col cursor-pointer flex-1 ${activeSection === "where" ? "bg-white/10 rounded-full" : ""
                        } hover:bg-white/5 hover:rounded-full focus:outline-none ${compact ? "px-3 py-1" : "px-6 py-3"
                        }`}
                    onClick={() => handleSectionClick("where")}
                >
                    <span className={`font-semibold ${compact ? "text-black" : "text-white text-center"} ${compact ? "text-base" : "text-lg"}`}>
                        Địa điểm
                    </span>
                    <span className={`truncate ${compact ? "text-black" : "text-white text-center"} ${compact ? "text-xs" : "text-sm"}`}>
                        {searchData.destination || "Tìm kiếm nơi đến"}
                    </span>
                </motion.div>

                <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className={`flex flex-col cursor-pointer flex-1 ${activeSection === "checkIn" ? "bg-white/10 rounded-full" : ""
                        } hover:bg-white/5 hover:rounded-full focus:outline-none ${compact ? "px-3 py-1" : "px-6 py-3"
                        }`}
                    onClick={() => handleSectionClick("checkIn")}
                >
                    <span className={`font-semibold ${compact ? "text-black" : "text-white text-center"} ${compact ? "text-base" : "text-lg"}`}>
                        Ngày Đến
                    </span>
                    <span className={`truncate ${compact ? "text-black" : "text-white text-center"} ${compact ? "text-xs" : "text-sm"}`}>
                        {searchData.checkIn ? searchData.checkIn.toLocaleDateString() : "Ngày"}
                    </span>
                </motion.div>

                <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className={`flex flex-col cursor-pointer flex-1 ${activeSection === "checkOut" ? "bg-white/10 rounded-full" : ""
                        } hover:bg-white/5 hover:rounded-full focus:outline-none ${compact ? "px-3 py-1" : "px-6 py-3"
                        }`}
                    onClick={() => handleSectionClick("checkOut")}
                >
                    <span className={`font-semibold ${compact ? "text-black" : "text-white text-center"} ${compact ? "text-base" : "text-lg"}`}>
                        Ngày Đi
                    </span>
                    <span className={`truncate ${compact ? "text-black" : "text-white text-center"} ${compact ? "text-xs" : "text-sm"}`}>
                        {searchData.checkOut ? searchData.checkOut.toLocaleDateString() : "Ngày"}
                    </span>
                </motion.div>

                <div className="pl-2">
                    <Button
                        onClick={handleSearch}
                        className={`bg-rose-500 hover:bg-rose-600 text-white rounded-full p-0 ${compact ? "h-10 w-10" : "h-14 w-14"
                            }`}
                    >
                        <Search className={`${compact ? "h-4 w-4" : "h-5 w-5"}`} />
                    </Button>
                </div>
            </div>

            <AnimatePresence>
                {activeSection && !compact && (
                    <motion.div
                        key={activeSection}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className={`absolute top-full mt-2 z-50 shadow-2xl rounded-2xl bg-white/30 backdrop-blur-md border border-white/20 
                                overflow-y-auto hide-scrollbar

                                ${activeSection === "where"
                                ? "left-0 w-100 max-h-75"
                                : "left-0 right-0 max-h-75"
                            }`}
                    >
                        {activeSection === "where" && (
                            <WhereSection
                                value={searchData.destination}
                                onChange={(value) => updateSearchData("destination", value)}
                                onClose={() => setActiveSection(null)}
                            />
                        )}
                        {(activeSection === "checkIn" || activeSection === "checkOut") && (
                            <DateSection
                                checkIn={searchData.checkIn}
                                checkOut={searchData.checkOut}
                                onCheckInChange={(date) => updateSearchData("checkIn", date)}
                                onCheckOutChange={(date) => updateSearchData("checkOut", date)}
                                onClose={() => setActiveSection(null)}
                            />
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}