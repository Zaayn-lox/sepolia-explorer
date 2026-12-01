import { useState } from "react";
import { ethers } from "ethers";
import { assertSepolia } from "./ethereum.js";
import BalanceReader from "./BalanceReader.jsx";
import BlockExplorer from "./BlockExplorer.jsx";
import VendingMachine from "./VendingMachine.jsx";
import LinkToken from "./LinkToken.jsx";

const request = new ethers.FetchRequest(new URL("/rpc", window.location.origin).href);
request.timeout = 12000;
const provider = new ethers.JsonRpcProvider(request, undefined, { batchMaxCount: 1 });

export default function App() {
  const [status, setStatus] = useState("");
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);

  async function connect() {
    setBusy(true);
    setConnected(false);
    setStatus("Проверяем подключение…");
    try {
      const network = await assertSepolia(provider);
      setStatus(`Sepolia · Chain ID ${network.chainId}`);
      setConnected(true);
    } catch (error) {
      setStatus(`RPC недоступен или выбрана другая сеть. ${error.shortMessage || error.message}`);
    } finally {
      setBusy(false);
    }
  }

  return <main>
    <header>
      <h1>Обозреватель Sepolia</h1>
      <button onClick={connect} disabled={busy}>Проверить сеть</button>
      <p role="status">{status}</p>
    </header>
    {connected && <>
      <BalanceReader provider={provider} />
      <BlockExplorer provider={provider} />
      <VendingMachine provider={provider} />
      <LinkToken provider={provider} />
    </>}
  </main>;
}
