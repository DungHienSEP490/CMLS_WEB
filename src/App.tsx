import AppLayout from "@/components/layout/app-layout";
import { ROUTE_PATHS } from "@/config/paths";
import CalendarPage from "@/pages/main/calendar";
import EcommercePage from "@/pages/main/dashboard/ecommerce";
import FormElementsPage from "@/pages/main/forms/form-elements";
import { HomePage } from "@/pages/main/home";
import { BlankPage, Error404Page } from "@/pages/main/pages";
import ProfilePage from "@/pages/main/profile";
import BasicTablesPage from "@/pages/main/tables/basic-tables";
import { AuthLayout, SignInPage, SignUpPage } from "@/pages/others/auth";
import BarChartPage from "@/pages/others/charts/bar-chart";
import LineChartPage from "@/pages/others/charts/line-chart";
import Alerts from "@/pages/others/ui-elements/alerts";
import Avatars from "@/pages/others/ui-elements/avatars";
import Badges from "@/pages/others/ui-elements/badges";
import Buttons from "@/pages/others/ui-elements/buttons";
import Images from "@/pages/others/ui-elements/images";
import Videos from "@/pages/others/ui-elements/videos";
import "flatpickr/dist/flatpickr.css";
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      {/* Dashboard Layout */}
      <Route element={<AppLayout />}>
        <Route path={ROUTE_PATHS.dashboard} element={<EcommercePage />} />
        <Route path={ROUTE_PATHS.home} element={<HomePage />} />

        {/* Others Page */}
        <Route path={ROUTE_PATHS.profile} element={<ProfilePage />} />
        <Route path={ROUTE_PATHS.calendar} element={<CalendarPage />} />
        <Route path={ROUTE_PATHS.blank} element={<BlankPage />} />

        {/* Forms */}
        <Route path={ROUTE_PATHS.formElements} element={<FormElementsPage />} />

        {/* Tables */}
        <Route path={ROUTE_PATHS.basicTables} element={<BasicTablesPage />} />

        {/* Ui Elements */}
        <Route path={ROUTE_PATHS.alerts} element={<Alerts />} />
        <Route path={ROUTE_PATHS.avatars} element={<Avatars />} />
        <Route path={ROUTE_PATHS.badges} element={<Badges />} />
        <Route path={ROUTE_PATHS.buttons} element={<Buttons />} />
        <Route path={ROUTE_PATHS.images} element={<Images />} />
        <Route path={ROUTE_PATHS.videos} element={<Videos />} />

        {/* Charts */}
        <Route path={ROUTE_PATHS.lineChart} element={<LineChartPage />} />
        <Route path={ROUTE_PATHS.barChart} element={<BarChartPage />} />
      </Route>

      {/* Auth Layout */}
      <Route element={<AuthLayout />}>
        <Route path={ROUTE_PATHS.signIn} element={<SignInPage />} />
        <Route path={ROUTE_PATHS.signUp} element={<SignUpPage />} />
      </Route>

      {/* Full-width / Error / Status Pages */}
      <Route path={ROUTE_PATHS.error404} element={<Error404Page />} />

      {/* Fallback Route */}
      <Route path={ROUTE_PATHS.fallback} element={<Error404Page />} />
    </Routes>
  );
}
