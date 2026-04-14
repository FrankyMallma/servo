import { cn } from "react-helpers";
import React, { FC } from "react";
import FadeLoader from "react-spinners/FadeLoader";

interface LoadingFadeProps {
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}

export const LoadingFade: FC<LoadingFadeProps> = ({
  width = 4,
  height = 16,
  color = "#737a71",
  className,
}) => {
  return (
    <div className={cn("overflow-hidden h-5 w-5", className)}>
      <FadeLoader
        color={color}
        cssOverride={{
          transform: "scale(0.3)",
          top: "-13px",
          left: "-13px",
        }}
        speedMultiplier={2}
        loading={true}
        height={height}
        width={width}
      />
    </div>
  );
};

export default LoadingFade;
