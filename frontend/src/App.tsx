import { useConnection } from "@evefrontier/dapp-kit";
import NotConnectedPage from "./components/NotConnectedPage";
import ConnectedPage from "./components/ConnectedPage";

export default function App() {
  const { isConnected } = useConnection();

  return (
    <>
      <ConnectedPage />
      {!isConnected && <NotConnectedPage />}
    </>
  );
}
