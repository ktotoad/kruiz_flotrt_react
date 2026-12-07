// Steps.jsx — шаги оформления заявки (пути с orderId).
import styled from "./Steps.module.css";
import { useLocation, Link, useParams } from "react-router-dom";
import { useProfileStore } from "@/pages/profile/model/useProfileStore";

const STEPS = [
  { id: 1, number: "01", text: "Основное", pathSuffix: "" },
  { id: 2, number: "02", text: "Оплата", pathSuffix: "/payment" },
  { id: 3, number: "03", text: "Завершение", pathSuffix: "/final" },
];

const Steps = () => {
  const location = useLocation();
  const { orderId } = useParams();
  const { maxStep } = useProfileStore();
  const basePath = orderId ? `/profile/cruise-checkout/${orderId}` : "/profile";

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

        return (
          <Link
            to={isAccessible ? stepPath : ""}
            key={step.id}
            className={`${styled.step} ${isActive ? styled.active : ""} ${!isAccessible ? styled.disabled : ""}`}
          >
                <span className={`${styled.step__number} ${styled.active}`}>
                  {step.number}
                </span>
                <span className={styled.step__name}>{step.text}</span>
          </Link>
        );
      })}
    </ul>
  );
};

export default Steps;