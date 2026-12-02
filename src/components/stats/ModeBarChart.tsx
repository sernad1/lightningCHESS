"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type { UserStatsResponse } from "@/actions/stats";
import { CHART_TOOLTIP_STYLE } from "./ChartConfig";

interface ModeBarChartProps {
  data: UserStatsResponse["modeChart"];
}

export default function ModeBarChart({ data }: ModeBarChartProps) {
  return (
    <section className="bg-main-darkest/80 border border-main-dark/60 rounded-2xl p-4 sm:p-6 shadow-lg flex flex-col">
      <h2 className="text-lg sm:text-xl font-semibold text-main-accent mb-1">
        Partie według trybu czasu
      </h2>
      <p className="text-xs text-main-light mb-4">
        Liczba rozegranych i wygranych gier w poszczególnych tempach gry
      </p>

      <div className="w-full h-[240px] sm:h-[280px] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: -20, bottom: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#4d774e"
              opacity={0.3}
            />
            <XAxis
              dataKey="mode"
              stroke="#9dc88d"
              interval={0}
              tick={{ fontSize: 11 }}
              tickMargin={6}
            />
            <YAxis
              allowDecimals={false}
              stroke="#9dc88d"
              tick={{ fontSize: 11 }}
            />
            <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
            <Bar
              dataKey="played"
              name="Rozegrane"
              fill="#4d774e"
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
            />
            <Bar
              dataKey="won"
              name="Wygrane"
              fill="#f1b24a"
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
