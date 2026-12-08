"use client";

import React from 'react'
import {Outlet} from '@/shared/lib/router'
import SelectedEntities from "@/pages/profile/ui/SelectedEntities/SelectedEntities";

const Trips = ({ children }) => {
  return (
    <>
    {children}
    </>
  )
}

export default Trips