import {
  Banknote,
  BedDouble,
  Beer,
  Coffee,
  Dumbbell,
  Film,
  Gamepad2,
  Gift,
  Mountain,
  Music,
  PartyPopper,
  PawPrint,
  Pizza,
  Plane,
  ShoppingBag,
  Utensils,
  Briefcase,
  Car,
  GraduationCap,
  House,
  ReceiptText,
  ArrowLeftRight,
  ShoppingCart,
  Ticket,
  TreePalm,
  Users,
  UtensilsCrossed,
  Zap,
} from "lucide-react";

const GROUP_ICONS = {
  trip: TreePalm,
  home: House,
  college: GraduationCap,
  office: Briefcase,
  people: Users,
  food: Utensils,
  pizza: Pizza,
  drinks: Beer,
  coffee: Coffee,
  party: PartyPopper,
  movie: Film,
  game: Gamepad2,
  gym: Dumbbell,
  music: Music,
  flight: Plane,
  road: Car,
  camp: Mountain,
  stay: BedDouble,
  shopping: ShoppingBag,
  gift: Gift,
  bills: Zap,
  pet: PawPrint,
  money: Banknote,
};

const ACTIVITY_ICONS = {
  food: UtensilsCrossed,
  travel: Car,
  stay: BedDouble,
  shopping: ShoppingCart,
  bills: Zap,
  fun: Ticket,
  other: ReceiptText,
  settle: ArrowLeftRight,
};

const SIZES = {
  sm: "size-10 rounded-xl [&>svg]:size-5",
  md: "size-12 rounded-2xl [&>svg]:size-[22px]",
  lg: "size-14 rounded-2xl [&>svg]:size-6",
};

// Mint rounded square holding an icon.
export function IconTile({ icon: Icon, size = "md", className = "" }) {
  return (
    <span
      className={`grid shrink-0 place-items-center bg-[#dff4e4] text-brand ${SIZES[size]} ${className}`}
      aria-hidden="true"
    >
      <Icon strokeWidth={1.9} />
    </span>
  );
}

export function GroupTile({ kind = "people", ...props }) {
  return <IconTile icon={GROUP_ICONS[kind] ?? Users} {...props} />;
}

export function ActivityTile({ kind = "other", ...props }) {
  return <IconTile icon={ACTIVITY_ICONS[kind] ?? ReceiptText} {...props} />;
}
