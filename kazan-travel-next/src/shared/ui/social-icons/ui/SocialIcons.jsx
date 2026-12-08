"use client";

import { iconMap, defaultSocialItems } from "../model/socialIconsModel";
import styled from "./SocialIcons.module.css";

const SocialIcons = ({
  items = defaultSocialItems,
  style, 
  className,
}) => {
  return (
    <ul className={`${styled.social__icons} ${className || ""}`} style={style}>
      {items.map(({ type, href }, index) => {
        const IconComponent = iconMap[type];

        if (!IconComponent) {
          console.warn(`SocialIcons: неизвестный тип иконки "${type}"`);
          return null;
        }

        return (
          <li key={index} className={styled.social__icon}>
            <a
              className={styled[type]}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={type.charAt(0).toUpperCase() + type.slice(1)}
            >
              <IconComponent />
            </a>
          </li>
        );
      })}
    </ul>
  );
};

export default SocialIcons;
