"use client";

import styled from "./Content.module.css";

const Content = ({ children }) => {
  return <section className={styled.content}>{children}</section>;
};

export default Content;
