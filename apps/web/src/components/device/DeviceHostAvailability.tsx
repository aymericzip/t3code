import type { DevicePlatformAvailability } from "@t3tools/contracts";
import { Check, Minus } from "lucide-react";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";

export function DeviceHostAvailability({
  platforms,
}: {
  platforms: ReadonlyArray<DevicePlatformAvailability>;
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {platforms.map((platform) => (
        <SharedTooltipTrigger
          key={platform.platform}
          render={<span tabIndex={0} className="inline-flex items-center gap-1" />}
          label={platform.reason ?? `${platform.platform === "ios" ? "iOS" : "Android"} available`}
        >
          {platform.available ? <Check className="size-3" /> : <Minus className="size-3" />}
          {platform.available
            ? `${platform.platform === "ios" ? "iOS" : "Android"} available`
            : `${platform.platform === "ios" ? "iOS" : "Android"} unavailable`}
        </SharedTooltipTrigger>
      ))}
    </div>
  );
}
