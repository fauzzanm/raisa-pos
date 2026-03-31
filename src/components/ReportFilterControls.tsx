"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar, Filter } from "lucide-react";

export default function ReportFilterControls({
  startDate: initStartDate = "",
  endDate: initEndDate = "",
}: {
  startDate?: string;
  endDate?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [startDate, setStartDate] = useState(initStartDate);
  const [endDate, setEndDate] = useState(initEndDate);

  const handleFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (startDate) {
      params.set("startDate", startDate);
    } else {
      params.delete("startDate");
    }
    
    if (endDate) {
      params.set("endDate", endDate);
    } else {
      params.delete("endDate");
    }

    if (startDate || endDate) {
      params.set("period", "custom");
    } else {
      params.set("period", "daily");
    }

    router.push(`/reports?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-1.5 shadow-sm backdrop-blur-sm">
      <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <Calendar className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Dari:</span>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="bg-transparent border-0 p-0 text-sm font-medium focus:ring-0 text-gray-900 dark:text-white w-[115px] cursor-pointer"
        />
      </div>
      <span className="text-gray-400 dark:text-gray-600 text-xs font-bold">-</span>
      <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <Calendar className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Sampai:</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="bg-transparent border-0 p-0 text-sm font-medium focus:ring-0 text-gray-900 dark:text-white w-[115px] cursor-pointer"
        />
      </div>
      <button
        onClick={handleFilter}
        className="flex items-center space-x-1 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
      >
        <Filter className="h-3.5 w-3.5" />
        <span>Filter</span>
      </button>
    </div>
  );
}
