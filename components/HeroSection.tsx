"use client"

import { motion } from "framer-motion"
import SearchBar from "./search/SearchBar"

interface HeroSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSearch: (searchData: any) => void
}

export default function HeroSection({ onSearch }: HeroSectionProps) {
  return (
    <section className="relative h-screen flex flex-col justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <video autoPlay muted loop className="w-full h-full object-cover">
          <source src="/HotelVideo.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12">
        <div className="max-w-3xl flex flex-col items-start text-left">
          <motion.h1
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold italic text-white mb-24 -mt-20 uppercase tracking-wide leading-tight drop-shadow-lg"
          >
            Khám phá
            <br />
            Kỳ nghỉ hoàn hảo
            <br />
            dành cho bạn
          </motion.h1>
        </div>

        <div className="relative z-10 translate-y-5">
          <div className="max-w-5xl mx-auto px-4">
            <SearchBar onSearch={onSearch} compact={false} />
          </div>
        </div>
      </div>
    </section>
  )
}