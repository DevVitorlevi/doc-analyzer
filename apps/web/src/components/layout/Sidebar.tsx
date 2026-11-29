import { useState } from "react";
import { FileText, Loader2, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";

import { LogoMark } from "@/components/brand/LogoMark";
import type { User } from "@/features/auth/use-session";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user: User;
  onLogout: () => void;
  isLoggingOut?: boolean;
}

function getInitials(name: string) {
  const particles = new Set(["de", "da", "do", "das", "dos"]);

  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0 && !particles.has(part.toLowerCase()));

  if (parts.length === 0) {
    return "U";
  }

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function ProfileAvatar({ name, picture }: Pick<User, "name" | "picture">) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!picture || imageFailed) {
    return (
      <div
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary md:size-10"
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={picture}
      alt={name}
      width={40}
      height={40}
      onError={() => setImageFailed(true)}
      className="size-9 shrink-0 rounded-full object-cover md:size-10"
    />
  );
}

export default function Sidebar({
  user,
  onLogout,
  isLoggingOut = false,
}: SidebarProps) {
  const LogoutIcon = isLoggingOut ? Loader2 : LogOut;

  return (
    <aside
      aria-label="Barra lateral"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3",
        "border-b border-border bg-surface-white px-4 py-3",
        "md:sticky md:top-0 md:flex md:h-dvh md:w-(--sidebar-width) md:shrink-0",
        "md:flex-col md:items-stretch md:gap-x-0 md:border-r md:border-b-0 md:p-0",
        "2xl:w-72",
      )}
    >
      <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-3 md:order-1 md:px-5 md:pt-7 md:pb-6">
        <LogoMark className="2xl:size-9" />
        <span
          translate="no"
          className="truncate text-base font-semibold tracking-tight text-text-primary 2xl:text-lg"
        >
          Doc Analyzer
        </span>
      </div>

      <div className="col-start-2 row-start-1 flex min-w-0 items-center gap-3 md:order-3 md:mt-auto md:border-t md:border-border md:px-5 md:pt-4 md:pb-2">
        <ProfileAvatar
          key={user.picture ?? "no-picture"}
          name={user.name}
          picture={user.picture}
        />

        <div className="min-w-0 flex-1 max-md:sr-only">
          <p
            title={user.name}
            className="truncate text-sm leading-5 font-semibold text-text-primary 2xl:text-base"
          >
            {user.name}
          </p>

          <p
            title={user.email}
            className="truncate text-xs leading-4 text-text-secondary 2xl:text-sm"
          >
            {user.email}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onLogout}
        disabled={isLoggingOut}
        aria-busy={isLoggingOut}
        className={cn(
          "col-start-3 row-start-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3",
          "md:order-4 md:mx-3 md:mt-2 md:mb-4 md:gap-3",
          "text-sm font-medium text-text-secondary 2xl:text-base",
          "transition-colors duration-(--interaction-transition-duration)",
          "motion-reduce:transition-none",
          "hover:bg-(--color-control-hover) hover:text-text-primary",
          "focus-visible:outline-2 focus-visible:outline-offset-2",
          "focus-visible:outline-primary",
          "disabled:cursor-not-allowed disabled:opacity-(--disabled-opacity)",
          "disabled:hover:bg-transparent disabled:hover:text-text-secondary",
        )}
      >
        <LogoutIcon
          aria-hidden="true"
          className={cn(
            "size-5 shrink-0",
            isLoggingOut && "animate-spin motion-reduce:animate-none",
          )}
        />
        <span>Sair</span>
      </button>

      <nav
        aria-label="Navegação principal"
        className="col-span-3 row-start-2 mt-3 md:order-2 md:mt-0 md:px-3"
      >
        <NavLink
          to="/app/documentos"
          end
          className={({ isActive }) =>
            cn(
              "flex min-h-11 items-center gap-3 rounded-lg px-3",
              "text-sm font-medium 2xl:text-base",
              "transition-colors duration-(--interaction-transition-duration)",
              "motion-reduce:transition-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2",
              "focus-visible:outline-primary",
              isActive
                ? "bg-selection text-primary"
                : "text-text-secondary hover:bg-control-secondary hover:text-text-primary",
            )
          }
        >
          <FileText aria-hidden="true" className="size-5 shrink-0" />
          <span>Documentos</span>
        </NavLink>
      </nav>
    </aside>
  );
}
