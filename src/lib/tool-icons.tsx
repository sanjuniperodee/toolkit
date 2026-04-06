import {
  Calculator,
  FileStack,
  FileText,
  Film,
  Image as ImageIcon,
  KeyRound,
  Minimize2,
  Music,
  QrCode,
  ScanText,
  type LucideIcon,
} from "lucide-react";
import type { ToolSlug } from "@/lib/site-config";

export const TOOL_ICONS: Record<ToolSlug, LucideIcon> = {
  images: ImageIcon,
  compress: Minimize2,
  docs: FileText,
  video: Film,
  audio: Music,
  ocr: ScanText,
  qr: QrCode,
  pdf: FileStack,
  pass: KeyRound,
  calc: Calculator,
};
