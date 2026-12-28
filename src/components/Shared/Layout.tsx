import { Outlet } from "react-router";
import { Header } from "../Header/Header";
import BackToTopBtn from "./BackToTopBtn";

export function Layout() {
  return (
    <div className="bg-background relative isolate flex min-h-dvh flex-col [--header-height:6.25rem]">
      <BackToTopBtn />

      <Header />

      <main className="flex-1 px-15 has-[.not-found]:grid has-[.not-found]:px-5">
        <Outlet />
      </main>
    </div>
  );
}
