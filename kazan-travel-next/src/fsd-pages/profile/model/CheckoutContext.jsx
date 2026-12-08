"use client";

import { createContext, useContext } from "react";
import {
  getTourOrder,
  patchTourOrder,
  getCruiseOrder,
  patchCruiseOrder,
} from "@/shared/api/orderApi";

const CheckoutContext = createContext({
  getOrder: getTourOrder,
  patchOrder: patchTourOrder,
  basePath: "/profile/checkout",
  orderType: "tour",
  visitedCountries: [],
});

export const useCheckoutContext = () => useContext(CheckoutContext);

export const tourCheckoutValue = {
  getOrder: getTourOrder,
  patchOrder: patchTourOrder,
  basePath: "/profile/checkout",
  orderType: "tour",
  visitedCountries: [],
};

export const cruiseCheckoutValue = {
  getOrder: getCruiseOrder,
  patchOrder: patchCruiseOrder,
  basePath: "/profile/cruise-checkout",
  orderType: "cruise",
  visitedCountries: [],
};

export default CheckoutContext;
