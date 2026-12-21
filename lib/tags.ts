export const ANNOUNCEMENT_TAGS = [
  "緊急通知",
  "流程更新",
  "集合提示",
  "溫馨提醒",
] as const;

export type AnnouncementTag = (typeof ANNOUNCEMENT_TAGS)[number];

export function isAnnouncementTag(value: string): value is AnnouncementTag {
  return (ANNOUNCEMENT_TAGS as readonly string[]).includes(value);
}

export function tagTone(tag: string): string {
  switch (tag) {
    case "緊急通知":
      return "bg-[#f3d6d8] text-[#8a3d45] border-[#d4a5a5]";
    case "流程更新":
      return "bg-[#f7e7e9] text-[#6b4f52] border-[#d4a5a5]";
    case "集合提示":
      return "bg-[#f4ead8] text-[#7a6238] border-[#c8a97e]";
    default:
      return "bg-[#faf6f4] text-[#7a6f6f] border-[#e6d8d4]";
  }
}
