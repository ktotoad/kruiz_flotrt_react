import {
  TelegramIcon,
  YoutubeIcon,
  VkIcon,
  WhatsappIcon,
  MaxIcon,
} from "../ui/icons"; 

export const iconMap = {
  telegram: TelegramIcon,
  youtube: YoutubeIcon,
  vk: VkIcon,
  whatsapp: WhatsappIcon,
  max: MaxIcon,
};

// Конфигурация по умолчанию
export const defaultSocialItems = [
  {
    type: "telegram",
    href: "https://t.me/yourchannel",
  },
  {
    type: "youtube",
    href: "https://youtube.com/@yourchannel",
  },
  {
    type: "vk",
    href: "https://vk.ru/kudaru_official",
  },
  {
    type: "whatsapp",
    href: "https://wa.me/79123456789",
  },
  {
    type: "max",
    href: "https://max.ru/id1655511819_biz",
  },
];