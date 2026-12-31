import { useEffect, useState } from "react";
import { SearchDialog } from "./components/SearchDialog";
import { DOC_BY_SLUG } from "./data/docs";
import { useScrollManager, useReselectScroll, useRoute } from "./lib/router";
import { DocsPage } from "./pages/DocsPage";
import { LandingPage } from "./pages/LandingPage";
import { NotFound } from "./pages/NotFound";

export default function App() {
  const route = useRoute();
  const [searchOpen, setSearchOpen] = useState(false);

  useScrollManager(route);
  useReselectScroll();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openSearch = () => setSearchOpen(true);

  let view: React.ReactNode;
  if (route.path === "/") {
    view = <LandingPage onOpenSearch={openSearch} />;
  } else if (route.path === "/docs") {
    view = <DocsPage slug="" onOpenSearch={openSearch} />;
  } else if (route.path.startsWith("/docs/")) {
    const slug = route.path.slice("/docs/".length);
    view = DOC_BY_SLUG.has(slug) ? (
      <DocsPage slug={slug} onOpenSearch={openSearch} />
    ) : (
      <NotFound onOpenSearch={openSearch} />
    );
  } else {
    view = <NotFound onOpenSearch={openSearch} />;
  }

  return (
    <>
      {view}
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
