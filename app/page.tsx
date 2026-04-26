import { Hero } from "@/components/hero";
import { InventoryList } from "@/components/inventory-list";
import { ChatWidget } from "@/components/chat-widget";

export default function Home() {
  return (
    <>
      <Hero />
      <InventoryList />
      <ChatWidget />
    </>
  );
}
