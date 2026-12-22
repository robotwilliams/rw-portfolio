"use client";

import { useReportWebVitals } from "next/web-vitals";
import { track } from "@/lib/track";

// The three speed scores Google ranks on: loading, responding and staying put
const SCORES = ["LCP", "INP", "CLS"];

type Report = Parameters<typeof useReportWebVitals>[0];

// Lives outside the component because a new function each render would send scores twice
const countScore: Report = ({ name, value, rating }) => {
  if (!SCORES.includes(name)) return;

  track("web_vitals", {
    metric_name: name,
    metric_value: Number(value.toFixed(3)),
    metric_rating: rating,
  });
};

export default function WebVitals() {
  useReportWebVitals(countScore);
  return null;
}
