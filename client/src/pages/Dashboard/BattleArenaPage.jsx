import { useSearchParams } from "react-router-dom";
import BattleArena from "./BattleArena";
import BattleArenaLobby from "./BattleArenaLobby";

export default function BattleArenaPage() {
  const [searchParams] = useSearchParams();

  const battleId = searchParams.get("battleId");
  const inviteCode = searchParams.get("invite");

  // An ordinary visit opens the Arena lobby.
  // A battle ID or invitation opens the existing gameplay page.
  if (battleId || inviteCode) {
    return <BattleArena />;
  }

  return <BattleArenaLobby />;
}