"use client";

import type { ToolSlug } from "@/lib/site-config";
import { AudioTool } from "@/components/tools/AudioTool";
import { CalcTool } from "@/components/tools/CalcTool";
import { CompressTool } from "@/components/tools/CompressTool";
import { DocsTool } from "@/components/tools/DocsTool";
import { ImageTool } from "@/components/tools/ImageTool";
import { OcrTool } from "@/components/tools/OcrTool";
import { PassTool } from "@/components/tools/PassTool";
import { PdfTool } from "@/components/tools/PdfTool";
import { QrTool } from "@/components/tools/QrTool";
import { VideoTool } from "@/components/tools/VideoTool";

type ToolRegistryProps = {
  slug: ToolSlug;
  segment?: string;
};

export function ToolRegistry({ slug, segment }: ToolRegistryProps) {
  switch (slug) {
    case "images":
      return <ImageTool />;
    case "compress":
      return <CompressTool />;
    case "docs":
      return <DocsTool />;
    case "video":
      return <VideoTool />;
    case "audio":
      return <AudioTool />;
    case "ocr":
      return <OcrTool />;
    case "qr":
      return <QrTool />;
    case "pdf":
      return <PdfTool />;
    case "pass":
      return <PassTool />;
    case "calc":
      return <CalcTool segment={segment} />;
    default:
      return null;
  }
}
