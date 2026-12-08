"use client";

import styled from './Aside.module.css'

const Aside = ({children}) => {
  return (
    <aside className={styled.aside}>
        {children}
    </aside>
  )
}

export default Aside