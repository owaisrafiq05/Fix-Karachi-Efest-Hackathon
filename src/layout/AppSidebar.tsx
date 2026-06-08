import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

// Assume these icons are imported from an icon library
import {
  BoxCubeIcon,
  CalenderIcon,
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PlugInIcon,
  TableIcon,
  UserCircleIcon,
  UserIcon,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

// Define role-specific menu items
const civicMenuItems: NavItem[] = [
  { icon: <TableIcon />, name: "Public Dashboard", path: "/public" },
  { icon: <PageIcon />, name: "Report Issue", path: "/report" },
  { icon: <PieChartIcon />, name: "Civic Analytics", path: "/analytics" },
  { icon: <ListIcon />, name: "Civic Map", path: "/ms" },
];

const userMenuItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/",
  },
  {
    icon: <PageIcon />,
    name: "Report Issue",
    path: "/report",
  },
  {
    icon: <BoxCubeIcon />,
    name: "Recycle & Report",
    path: "/create-scrap",
  },
  {
    icon: <PieChartIcon />,
    name: "Wallet",
    path: "/wallet",
  },
  {
    icon: <ListIcon />,
    name: "Scrap Timeline",
    path: "/timeline",
  },
  {
    icon: <PlugInIcon />,
    name: "Green Store",
    path: "/green-store",
  },
  {
    icon: <UserCircleIcon />,
    name: "User Profile",
    path: "/profile",
  },
    {
    icon: <ListIcon />,
    name: "Select Bidder",
    path: "/bids/review",
  },
];

const authorityMenuItems: NavItem[] = [
  { icon: <GridIcon />, name: "Authority Panel", path: "/authority/dashboard" },
  { icon: <TableIcon />, name: "Public Dashboard", path: "/public" },
  { icon: <PieChartIcon />, name: "Civic Analytics", path: "/analytics" },
  { icon: <ListIcon />, name: "Civic Map", path: "/ms" },
  { icon: <UserCircleIcon />, name: "Profile", path: "/profile" },
];

const pickupTruckMenuItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/",
  },
  {
    icon: <TableIcon />,
    name: "Priority Queue",
    path: "/authority/dashboard",
  },
  {
    icon: <CalenderIcon />,
    name: "Scheduled Pickups",
    path: "/pickup/scheduled",
  },
  {
    icon: <PageIcon />,
    name: "Scan QR Code",
    path: "/pickup/scan",
  },
  {
    icon: <ListIcon />,
    name: "Pickup History",
    path: "/pickup/history",
  },
  {
    icon: <UserCircleIcon />,
    name: "User Profile",
    path: "/profile",
  },
];

const collectionCenterMenuItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/",
  },
  {
    icon: <TableIcon />,
    name: "Public Dashboard",
    path: "/public",
  },
  {
    icon: <CalenderIcon />,
    name: "Recycler To Do's",
    path: "/calendar",
  },
  // {
  //   icon: <ListIcon />,
  //   name: "Select Bidder",
  //   path: "/bids/review",
  // },
  {
    icon: <PieChartIcon />,
    name: "Recycler Bidding",
    path: "/bidding",
  },
  {
    icon: <TableIcon />,
    name: "Track Location",
    path: "/ms",
  },
  {
    icon: <UserCircleIcon />,
    name: "User Profile",
    path: "/profile",
  },
];

const institutionMenuItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Business Dashboard",
    path: "/institution/dashboard",
    subItems: [
      { name: "Overview", path: "/institution/dashboard/overview" },
      { name: "Add Location", path: "/institution/dashboard/add-location" },
      { name: "Schedule Pickup", path: "/institution/dashboard/schedule-pickup" }
    ]
  },
  {
    icon: <CalenderIcon />,
    name: "Bulk Pickup",
    path: "/institution/bulk-pickup",
    subItems: [
      { name: "Upload Inventory", path: "/institution/bulk-pickup/upload" },
      { name: "Schedule Frequency", path: "/institution/bulk-pickup/schedule" },
      { name: "Location Contacts", path: "/institution/bulk-pickup/contacts" }
    ]
  },
  {
    icon: <PieChartIcon />,
    name: "Green Points & ESG",
    path: "/institution/green-points",
    subItems: [
      { name: "Points Statistics", path: "/institution/green-points/stats" },
      { name: "ESG Reports", path: "/institution/green-points/reports" },
      { name: "Impact Leaderboard", path: "/institution/green-points/leaderboard" }
    ]
  },
  {
    icon: <PlugInIcon />,
    name: "Rewards",
    path: "/institution/rewards",
    subItems: [
      { name: "Redeem Points", path: "/institution/rewards/redeem" },
      { name: "Environmental Causes", path: "/institution/rewards/causes" }
    ]
  },
  {
    icon: <UserCircleIcon />,
    name: "Profile",
    path: "/institution/profile",
  },
];

const othersItems: NavItem[] = [
  // {
  //   icon: <PieChartIcon />,
  //   name: "Charts",
  //   subItems: [
  //     { name: "Line Chart", path: "/line-chart", pro: false },
  //     { name: "Bar Chart", path: "/bar-chart", pro: false },
  //   ],
  // },
  // {
  //   icon: <BoxCubeIcon />,
  //   name: "UI Elements",
  //   subItems: [
  //     { name: "Alerts", path: "/alerts", pro: false },
  //     { name: "Avatar", path: "/avatars", pro: false },
  //     { name: "Badge", path: "/badge", pro: false },
  //     { name: "Buttons", path: "/buttons", pro: false },
  //     { name: "Images", path: "/images", pro: false },
  //     { name: "Videos", path: "/videos", pro: false },
  //   ],
  // },
  // {
  //   icon: <PlugInIcon />,
  //   name: "Authentication",
  //   subItems: [
  //     { name: "Sign In", path: "/signin", pro: false },
  //     { name: "Sign Up", path: "/signup", pro: false },
  //   ],
  // },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const { user } = useAuth();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // const isActive = (path: string) => location.pathname === path;
  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  useEffect(() => {
    let submenuMatched = false;
    ["main"].forEach((menuType) => {
      const items = menuType === "main" ? getMenuItems() : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "others",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "others") => (
    <ul className="flex flex-col gap-4">
      {items.map((nav) => (
        <li key={nav.name}>
          {nav.path && (
            <Link
              to={nav.path}
              className={`menu-item group ${
                isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
              }`}
            >
              <span
                className={`menu-item-icon-size ${
                  isActive(nav.path)
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );

  // Get menu items based on user role
  const getMenuItems = (): NavItem[] => {
    if (!user) return [];
    
    switch (user.role) {
      case 'authority':
        return authorityMenuItems;
      case 'pickup_truck':
        return pickupTruckMenuItems;
      case 'collection_center':
        return collectionCenterMenuItems;
      case 'institution':
        return [...institutionMenuItems.slice(0, 1), ...civicMenuItems.slice(0, 2), ...institutionMenuItems.slice(1)];
      case 'user':
      default:
        return userMenuItems;
    }
  };

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <img
                className="dark:hidden"
                src="/images/logo/logo-icon.jpg"
                alt="Logo"
                width={200}
                height={40}
              />
              <img
                className="hidden dark:block"
                src="/images/logo/logo-icon.png"
                alt="Logo"
                width={200}
                height={0}
              />
            </>
          ) : (
            <img
              src="/images/logo/logo-icon.pnh"
              alt="Logo"
              width={32}
              height={32}
            />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Menu"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(getMenuItems(), "main")}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
