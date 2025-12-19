"use client";

import { Search, SearchIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useState } from "react";

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Lấy giá trị tìm kiếm hiện tại từ URL nếu có
  const initialSearch = searchParams.get("q") || "";
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    if (searchTerm) {
      params.set("q", searchTerm);
    } else {
      params.delete("q");
    }

    // Cập nhật URL và kích hoạt lại server component
    router.push(`/blog?${params.toString()}`);
  };

  return (
    <div className="max-w-4xl mx-auto -mt-10 md:mt-16 relative z-20 px-4">
      <form
        onSubmit={handleSearch}
        className="bg-white p-4 md:p-6 rounded-full shadow-2xl border border-gray-100/70"
      >
        <div className="flex items-center space-x-3">
          <Search className="w-6 h-6 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm bài viết, chủ đề..."
            className="flex-1 text-lg py-2 focus:outline-none focus:ring-0 placeholder-gray-500 text-gray-800"
          />
          <button
            type="submit"
            className=" text-white bg-black px-6 py-2 rounded-full font-semibol hover:bg-white hover:text-black transition duration-300 shadow-md hidden sm:block"
          >
            <SearchIcon/>
          </button>
        </div>
      </form>
    </div>
  );
}