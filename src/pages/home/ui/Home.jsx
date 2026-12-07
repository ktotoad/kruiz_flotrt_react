import React from "react";
import Hero from "@/pages/home/ui/sections/Hero.jsx";
import Examples from "@/pages/home/ui/sections/Examples.jsx";
import About from "@/pages/home/ui/sections/About.jsx";
import News from "@/pages/home/ui/sections/News.jsx";
import Popular from "@/pages/home/ui/sections/Popular.jsx";
import SocialIcons from "@/shared/ui/social-icons";

const Home = () => {
  return (
    <main id="page" className="page">
      <div
        className="
      "
        style={{
          display: "flex",
          flexDirection: 'column',
          gap: '10px',
          alignItems: "center",
          justifyContent: "center",
          width: "100vw",
          height: "100vh",
        }}
      >
        <h1
          style={{
            fontSize: "32px",
            paddingTop: "40px",
            textAlign: "center",
            maxWidth: "60%",
            lineHeight: "1.2",
          }}
        >
          Уважаемые гости! Данный сайт находится в разработке. А пока вы можете
          связаться с нами, посетив наши социальные сети.
        </h1>
        <SocialIcons
          items={[
            { type: "vk", href: "https://vk.ru/kudaru_official" },
            { type: "max", href: "https://max.ru/id1655511819_biz" },
          ]}
          style={{ margin: "0 auto", width: "fit-content", paddingTop: "30px" }}
        />
      </div>

      {/* <Hero></Hero> */}
      {/* <Examples></Examples> */}
      {/* <About></About> */}
      {/* <News></News> */}
      {/* <Popular></Popular> */}
    </main>
  );
};

export default Home;
