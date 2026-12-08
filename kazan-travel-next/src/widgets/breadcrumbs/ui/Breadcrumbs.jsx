"use client";

import { Link, useLocation } from "@/shared/lib/router";
import { buildBreadcrumbsFromPathname } from "../model/buildBreadcrumbs";
import styled from "./Breadcrumbs.module.css";

const Breadcrumbs = () => {
  const { pathname } = useLocation();

  if (pathname === "/") return null;

  const crumbs = buildBreadcrumbsFromPathname(pathname);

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
                aria-hidden
              >
                <path
                  d="M2.96875 6.64035L5.14208 4.46702C5.39875 4.21035 5.39875 3.79035 5.14208 3.53369L2.96875 1.36035"
                  stroke="#ADB7C0"
                  strokeMiterlimit="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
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
