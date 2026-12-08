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
});

export const useCheckoutContext = () => useContext(CheckoutContext);

export const tourCheckoutValue = {
  getOrder: getTourOrder,
  patchOrder: patchTourOrder,
  basePath: "/profile/checkout",
  orderType: "tour",
};

export const cruiseCheckoutValue = {
  getOrder: getCruiseOrder,
  patchOrder: patchCruiseOrder,
  basePath: "/profile/cruise-checkout",
  orderType: "cruise",
};

export default CheckoutContext;
