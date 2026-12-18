import {
  Car,
  ConciergeBell,
  CookingPot,
  Droplets,
  LampDesk,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Tv,
  WashingMachine,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { AmenityIcon } from "@/content/types";

export const amenityIcons: Record<AmenityIcon, LucideIcon> = {
  power: Zap,
  wifi: Wifi,
  snowflake: Snowflake,
  shield: ShieldCheck,
  car: Car,
  kitchen: CookingPot,
  tv: Tv,
  desk: LampDesk,
  washer: WashingMachine,
  droplets: Droplets,
  sparkles: Sparkles,
  concierge: ConciergeBell,
};
