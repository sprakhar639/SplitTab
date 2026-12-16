import Logo from "./Logo";
import TopActions from "./TopActions";

// Desktop page header: title + subtitle on the left, actions + account on
// the right. Hidden on phones, where MobileTopBar and the page's own title
// block take over.
export default function PageHeader({ title, subtitle, children, bell = true }) {
  return (
    <header className="mb-6 hidden items-start justify-between gap-6 md:-mt-4 md:flex">
      <div className="min-w-0 shrink-0 pt-1">
        <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-ink">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-[13.5px] text-mute">{subtitle}</p>
        )}
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
        {children}
        <TopActions bell={bell} />
      </div>
    </header>
  );
}

// Phone header: logo on the left, optional action + bell + account on the right.
export function MobileTopBar({ children, bell = true, menu = true }) {
  return (
    <div className="-mx-4 mb-4 flex items-center justify-between border-b border-ink/10 px-4 pb-3 md:hidden">
      <Logo />

      <div className="flex items-center gap-1.5">
        {children}
        <TopActions bell={bell} menu={menu} />
      </div>
    </div>
  );
}
