"use client";

import styled from "./Layout.module.css"

const Layout = ({children}) => {
    return (
        <div className={styled.layout}>
            {children}
        </div>
    )
};

export default Layout;