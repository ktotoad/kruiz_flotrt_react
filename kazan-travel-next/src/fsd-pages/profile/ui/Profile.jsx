"use client";

import { useEffect } from "react";
import { useNavigate, useLocation } from '@/shared/lib/router';
import NavigationMenu from "./NavigationMenu/NavigationMenu";
import { useAuthStore } from "@/shared/store/useAuthStore";
import Loader from '@/widgets/loader'
import "./Profile.css";

/** Оформление заказа по ссылке с id заявки и токеном в sessionStorage (без входа в аккаунт). */
const isCheckoutRoute = (pathname) =>
  /^\/profile\/(cruise-)?checkout\/[^/]+/.test(pathname || "");

const Profile = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, loadUser } = useAuthStore();

  useEffect(() => {
    if (isCheckoutRoute(location.pathname)) {
      return;
    }
    loadUser().then((loadedUser) => {
      if (loadedUser == null) {
        const from = encodeURIComponent(location.pathname + location.search);
        navigate(`/login?from=${from}`, { replace: true });
      }
    });
  }, [loadUser, navigate, location.pathname, location.search]);

  if (!isCheckoutRoute(location.pathname) && loading) {
    return (
      <Loader/>
    );
  }
  if (!isCheckoutRoute(location.pathname) && !user) {
    return null;
  }

  return (
    <div className="profile container">
      <NavigationMenu />
      {children}
    </div>
  );
};

export default Profile;
