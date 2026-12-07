import { Button } from "@senvenli/react/action";
import { Icon, Text } from "@senvenli/react/display";
import { Sidebar, SidebarSearch } from "@senvenli/react/navigation";
import { Command, toast, type CommandGroup } from "@senvenli/react/overlay";
import { useState } from "react";

const GROUPS: CommandGroup[] = [
  {
    id: "pages",
    title: "Pages",
    items: [
      { id: "home", label: "Home", icon: "house", kind: "page" },
      { id: "orders", label: "Orders", icon: "shopping-cart", kind: "page" },
      { id: "customers", label: "Customers", icon: "users", kind: "page" },
    ],
  },
  {
    id: "actions",
    title: "Actions",
    items: [{ id: "create-invoice", label: "Create invoice", icon: "plus", kind: "action" }],
  },
];

export default function Example() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // The palette binds ⌘K / Ctrl K itself; the row shows the keys and opens it on a press.
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  return (
    <div className="flex h-112 overflow-hidden rounded-ds-large border border-ds-border">
      <Sidebar
        logo={<Icon name="hexagon" />}
        brand="Acme"
        brandHref="#"
        currentKey="orders"
        isMobileOpen={isMenuOpen}
        onMobileOpenChange={setIsMenuOpen}
        search={<SidebarSearch label="Search…" shortcut="K" onPress={() => setIsSearchOpen(true)} />}
        items={[
          { id: "home", label: "Home", icon: "house", href: "#" },
          { id: "orders", label: "Orders", icon: "shopping-cart", href: "#" },
          { id: "customers", label: "Customers", icon: "users", href: "#" },
        ]}
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-ds-150 p-ds-300">
        <div className="lg:hidden">
          <Button variant="subtle" iconOnly iconBefore="menu" aria-label="Open menu" onPress={() => setIsMenuOpen(true)} />
        </div>
        <Text tone="subtle">Orders</Text>
      </div>
      <Command shortcut isOpen={isSearchOpen} onOpenChange={setIsSearchOpen} groups={GROUPS} onSelect={(item) => toast(`Opened ${item.label}`)} />
    </div>
  );
}
