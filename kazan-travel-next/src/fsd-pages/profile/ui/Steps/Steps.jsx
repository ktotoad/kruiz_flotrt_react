"use client";

// Steps.jsx — шаги оформления заявки (пути с orderId).
import styled from "./Steps.module.css";
import { useLocation, Link, useParams } from '@/shared/lib/router';
import { useProfileStore } from "@/pages/profile/model/useProfileStore";
import { useCheckoutContext } from "@/pages/profile/model/CheckoutContext";

const STEPS = [
  { id: 1, number: "01", text: "Основное", pathSuffix: "" },
  { id: 2, number: "02", text: "Оплата", pathSuffix: "/payment" },
  { id: 3, number: "03", text: "Завершение", pathSuffix: "/final" },
];

const Steps = () => {
  const location = useLocation();
  const { orderId } = useParams();
  const { maxStep } = useProfileStore();
  const { basePath: checkoutBasePath } = useCheckoutContext();
  const basePath = orderId
    ? `${checkoutBasePath}/${orderId}`
    : "/profile";

  const currentPath = location.pathname;
  let currentStep = 1;
  if (currentPath.endsWith("/payment")) currentStep = 2;
  else if (currentPath.endsWith("/final")) currentStep = 3;

  return (
    <ul className={styled.steps}>
      {STEPS.map((step) => {
        const isActive = currentStep === step.id;
        const isAccessible = step.id <= maxStep;
        const stepPath = `${basePath}${step.pathSuffix}`;

        const className = `${styled.step} ${isActive ? styled.active : ""} ${!isAccessible ? styled.disabled : ""}`;

        return isAccessible ? (
          <Link to={stepPath} key={step.id} className={className}>
            <span className={`${styled.step__number} ${styled.active}`}>
              {step.number}
            </span>
            <span className={styled.step__name}>{step.text}</span>
          </Link>
        ) : (
          <span key={step.id} className={className} aria-disabled="true">
            <span className={`${styled.step__number} ${styled.active}`}>
              {step.number}
            </span>
            <span className={styled.step__name}>{step.text}</span>
          </span>
        );
      })}
    </ul>
  );
};

export default Steps;