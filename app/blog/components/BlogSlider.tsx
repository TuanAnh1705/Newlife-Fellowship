"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import Image from "next/image";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const SLIDER_IMAGES = [
  { url: "/assets/1.jpg", alt: "Phòng khách sạn sang trọng" },
  { url: "/assets/2.jpg", alt: "Cảnh quan thành phố" },
  { url: "/assets/3.jpg", alt: "Hồ bơi resort" },
  { url: "/assets/4.jpg", alt: "Hồ bơi resort" },
];

export function BlogSlider() {
  return (
    <div className="relative h-187.5 w-full">
      <Swiper
        modules={[Autoplay, EffectFade, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        effect={"fade"}
        pagination={{ clickable: true }}
        className="h-full w-full"
      >
        {SLIDER_IMAGES.map((img, index) => (
          <SwiperSlide key={index}>
            <Image
              src={img.url}
              alt={img.alt}
              fill
              priority={index === 0} 
              className="object-cover"
            />
          </SwiperSlide>
        ))}
      </Swiper>
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 z-10"></div>
    </div>
  );
}