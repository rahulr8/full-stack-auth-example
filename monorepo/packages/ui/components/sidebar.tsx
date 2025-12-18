"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "../lib";

// Root Sidebar component
interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

const Sidebar = ({ className, children, ...props }: SidebarProps) => {
  return (
    <aside
      className={cn(
        "w-[273px] flex-shrink-0 border-r border-white/10",
        className
      )}
      {...props}
    >
      <div className="h-full px-5 py-6 flex flex-col">{children}</div>
    </aside>
  );
};

// Sidebar Header component
interface SidebarHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const SidebarHeader = ({
  className,
  children,
  ...props
}: SidebarHeaderProps) => {
  return (
    <div className={cn("", className)} {...props}>
      {children}
    </div>
  );
};

// Sidebar Nav component
interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

const SidebarNav = ({ className, children, ...props }: SidebarNavProps) => {
  return (
    <nav
      className={cn(
        "mt-5 w-full text-base text-white text-opacity-60",
        className
      )}
      {...props}
    >
      {children}
    </nav>
  );
};

// Sidebar Link component
interface SidebarLinkProps extends React.ComponentPropsWithoutRef<typeof Link> {
  icon: string | React.ReactNode;
  children: React.ReactNode;
}

const SidebarLink = ({
  href,
  icon,
  children,
  className,
  ...props
}: SidebarLinkProps) => {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        "flex gap-2 items-center p-2.5 w-full text-sm",
        isActive
          ? "text-white rounded-lg border border-solid bg-white bg-opacity-10 border-white border-opacity-10"
          : "text-white text-opacity-60 whitespace-nowrap",
        className
      )}
      {...props}
    >
      {typeof icon === "string" ? (
        <Image
          src={icon}
          alt={`${children} icon`}
          width={20}
          height={20}
          className="object-contain"
        />
      ) : (
        icon
      )}
      <div className="self-stretch my-auto">{children}</div>
    </Link>
  );
};

// Sidebar Group component for collapsible sections
interface SidebarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: string | React.ReactNode;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const SidebarGroup = ({
  icon,
  title,
  defaultOpen = false,
  children,
  className,
  ...props
}: SidebarGroupProps) => {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const [userCollapsed, setUserCollapsed] = React.useState(false);
  const pathname = usePathname();

  // Check if any child route is active to auto-expand the menu
  const childRoutes = React.Children.toArray(children)
    .filter(
      (child): child is React.ReactElement<{ href: string }> =>
        React.isValidElement(child) && "href" in child.props
    )
    .map((child) => child.props.href);

  const isChildActive = childRoutes.some((route) =>
    pathname?.startsWith(route)
  );

  // Set open state when a child route is active, but respect user's collapse action
  React.useEffect(() => {
    if (isChildActive && !isOpen && !userCollapsed) {
      setIsOpen(true);
    }
  }, [isChildActive, isOpen, userCollapsed]);

  // Reset user collapsed state when the active route changes
  React.useEffect(() => {
    setUserCollapsed(false);
  }, [pathname]);

  const handleToggle = () => {
    if (isOpen && isChildActive) {
      setUserCollapsed(true);
    }
    setIsOpen(!isOpen);
  };

  return (
    <div className={cn("", className)} {...props}>
      <button
        onClick={handleToggle}
        className={cn(
          "flex gap-2 items-center p-2.5 w-full justify-between",
          "text-white text-sm whitespace-nowrap",
          isChildActive ? "text-opacity-100" : "text-opacity-60"
        )}
      >
        <div className="flex gap-2 items-center">
          {typeof icon === "string" ? (
            <Image
              src={icon}
              alt={`${title} icon`}
              width={20}
              height={20}
              className="object-contain"
            />
          ) : (
            icon
          )}
          <div className="self-stretch my-auto">{title}</div>
        </div>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn("transition-transform", isOpen ? "rotate-180" : "")}
        >
          <path
            d="M7 10L12 15L17 10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {isOpen && <div className="mt-1 ml-1 pl-2 space-y-1">{children}</div>}
    </div>
  );
};

// Sidebar SubLink component
interface SidebarSubLinkProps
  extends React.ComponentPropsWithoutRef<typeof Link> {
  children: React.ReactNode;
  subtitle?: string;
}

const SidebarSubLink = ({
  href,
  children,
  subtitle,
  className,
  ...props
}: SidebarSubLinkProps) => {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <div>
      <Link
        href={href}
        className={cn(
          "flex items-center gap-2 py-2 px-2.5 w-full text-sm",
          isActive
            ? "text-white rounded-lg border border-solid bg-white bg-opacity-10 border-white border-opacity-10"
            : "text-white text-opacity-60 whitespace-nowrap",
          className
        )}
        {...props}
      >
        {children}
      </Link>
      {subtitle && isActive && (
        <div className="text-xs text-white text-opacity-60 mt-1 ml-6 px-2.5">
          {subtitle}
        </div>
      )}
    </div>
  );
};

// Sidebar Footer component
interface SidebarFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const SidebarFooter = ({
  className,
  children,
  ...props
}: SidebarFooterProps) => {
  return (
    <div className={cn("mt-auto", className)} {...props}>
      {children}
    </div>
  );
};

// Support Button component
interface SupportButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
}

const SupportButton = ({
  children,
  icon,
  className,
  ...props
}: SupportButtonProps) => {
  return (
    <button
      className={cn(
        "flex gap-2 justify-center items-center p-2.5 w-full text-sm text-white rounded-lg border border-solid bg-white bg-opacity-10 border-white border-opacity-10",
        className
      )}
      {...props}
    >
      <div className="self-stretch my-auto">{children}</div>
      {icon}
    </button>
  );
};

export {
  Sidebar,
  SidebarHeader,
  SidebarNav,
  SidebarLink,
  SidebarGroup,
  SidebarSubLink,
  SidebarFooter,
  SupportButton,
};
