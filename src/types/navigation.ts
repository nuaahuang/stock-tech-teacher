export interface NavigationConfig {
  systemName: string;
  logo: LogoConfig;
  navItems: NavItem[];
  sidebarData: Record<string, SidebarGroup[]>;
}

export interface LogoConfig {
  text: string;
  icon?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon?: string;
  defaultSidebar?: string;
}

export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

export interface SidebarItem {
  id: string;
  label: string;
  icon?: string;
  description?: string;
}
