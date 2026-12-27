import { ROUTE_PATHS } from "@/config/paths";
import {
  BoxIcon,
  CalendarIcon,
  LayoutGridIcon,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PluginIcon,
  TableIcon,
  UserCircleIcon,
} from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    subItems: [
      { key: "ecommerceHome", path: ROUTE_PATHS.dashboard },
      { key: "home", path: ROUTE_PATHS.home },
    ],
  },
  {
    icon: <CalendarIcon className="size-6" />,
    key: "calendar",
    path: ROUTE_PATHS.calendar,
  },
  {
    icon: <UserCircleIcon className="size-6" />,
    key: "userProfile",
    path: ROUTE_PATHS.profile,
  },
  {
    key: "forms",
    icon: <ListIcon className="size-6" />,
    subItems: [
      { key: "formElements", path: ROUTE_PATHS.formElements, pro: false },
    ],
  },
  {
    key: "tables",
    icon: <TableIcon className="size-6" />,
    subItems: [
      { key: "basicTables", path: ROUTE_PATHS.basicTables, pro: false },
    ],
  },
  {
    key: "pages",
    icon: <PageIcon className="size-6" />,
    subItems: [
      { key: "blankPage", path: ROUTE_PATHS.blank },
      { key: "error404", path: ROUTE_PATHS.error404 },
    ],
  },
];

export const othersItems: NavItem[] = [
  {
    icon: <PieChartIcon className="size-6" />,
    key: "charts",
    subItems: [
      { key: "lineChart", path: ROUTE_PATHS.lineChart, pro: false },
      { key: "barChart", path: ROUTE_PATHS.barChart, pro: false },
    ],
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "uiElements",
    subItems: [
      { key: "alerts", path: ROUTE_PATHS.alerts },
      { key: "avatar", path: ROUTE_PATHS.avatars },
      { key: "badge", path: ROUTE_PATHS.badges },
      { key: "buttons", path: ROUTE_PATHS.buttons },
      { key: "images", path: ROUTE_PATHS.images },
      { key: "videos", path: ROUTE_PATHS.videos },
    ],
  },
  {
    icon: <PluginIcon className="size-6" />,
    key: "authentication",
    subItems: [
      { key: "signIn", path: ROUTE_PATHS.signIn, pro: false },
      { key: "signUp", path: ROUTE_PATHS.signUp, pro: false },
    ],
  },
];

export const supportItems: NavItem[] = [];
