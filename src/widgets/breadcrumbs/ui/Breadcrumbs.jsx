import { Link, useLocation, matchPath } from "react-router-dom";
import { breadcrumbConfig } from "../model/breadcrumbs.config";
import styled from "./Breadcrumbs.module.css";

const Breadcrumbs = () => {
  const { pathname } = useLocation();

  //Формируем крошки из url и используем конфиг
  const crumbs = breadcrumbConfig
    .filter((route) => matchPath({ path: route.path, end: false }, pathname))
    .map((route) => {
      const match = matchPath(route.path, pathname);

      let to = route.path;

      if (match?.params) {
        Object.entries(match.params).forEach(([key, value]) => {
          to = to.replace(`:${key}`, value || "");
        });
      }

      return {
        label: route.label,
        to,
      };
    });

  //На главной не рендерим
  if (pathname === "/") return;

  return (
    <div className="container">
      <nav className={`${styled.breadcrumbs}`}>
        {crumbs.map((crumb, index) => (
          <span key={crumb.to} className={styled.breadcrumbWrapper}>
            {index !== 0 && (
              <svg
                width="8"
                height="8"
                viewBox="0 0 8 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.96875 6.64035L5.14208 4.46702C5.39875 4.21035 5.39875 3.79035 5.14208 3.53369L2.96875 1.36035"
                  stroke="#ADB7C0"
                  stroke-miterlimit="10"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            )}
            <Link to={crumb.to} className={styled.breadcrumbLink}>
              {crumb.label}
            </Link>
          </span>
        ))}
      </nav>
    </div>
  );
};

export default Breadcrumbs;
