"use client";

import dynamic from "next/dynamic";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="size-8 animate-spin rounded-full border-2 border-white/30 border-t-white/80" />
    </div>
  ),
});

export default function DNAModel() {
  return (
    <div className="pointer-events-none relative h-[300px] w-full max-w-md animate-[float_6s_ease-in-out_infinite] sm:h-[340px]">
      <Spline scene="https://prod.spline.design/lnOpdYjAumbr9B36/scene.splinecode" />
    </div>
  );
}
