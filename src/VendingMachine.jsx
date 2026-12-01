import { useState } from "react";
import { ethers } from "ethers";
import { assertSepolia } from "./ethereum.js";

const address = "0x0d17c16bb7bd73ef868cd452a1b10d069685249f";
const abi = [
  "function symbol() view returns (string)",
  "function getVendingMachineBalance() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function purchase(uint256 amount) payable",
];

export default function VendingMachine({ provider }) {
  const [inventory, setInventory] = useState("");
  const [holder, setHolder] = useState("");
  const [held, setHeld] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState("");
  const [busy, setBusy] = useState(false);

  async function wallet() {
    if (!window.ethereum) throw new Error("Для этого действия нужен кошелёк MetaMask");
    const walletProvider = new ethers.BrowserProvider(window.ethereum);
    await assertSepolia(walletProvider);
    return walletProvider.getSigner();
  }

  async function readInventory() {
    const contract = new ethers.Contract(address, abi, provider);
    const [stock, symbol] = await Promise.all([
      contract.getVendingMachineBalance(), contract.symbol(),
    ]);
    setInventory(`${stock} ${symbol}`);
  }

  async function readHolder(account) {
    const contract = new ethers.Contract(address, abi, provider);
    setHeld((await contract.balanceOf(account)).toString());
    setHolder(account);
  }

  async function run(action) {
    setBusy(true);
    setStatus("");
    try {
      await action();
    } catch (error) {
      setStatus(error.shortMessage || error.message);
    } finally {
      setBusy(false);
    }
  }

  function purchase(event) {
    event.preventDefault();
    run(async () => {
      setTxHash("");
      if (!/^[1-9]\d*$/.test(quantity)) throw new Error("Введите целое положительное число");
      const signer = await wallet();
      const account = await signer.getAddress();
      if (account !== holder) throw new Error("Аккаунт изменился. Подключите кошелёк снова");
      const contract = new ethers.Contract(address, abi, signer);
      const tx = await contract.purchase(BigInt(quantity), {
        value: ethers.parseUnits(quantity, "gwei"),
      });
      setTxHash(tx.hash);
      setStatus("Ожидаем подтверждение транзакции");
      await tx.wait();
      setStatus("Покупка подтверждена");
      await Promise.all([readInventory(), readHolder(account)]);
    });
  }

  return <section>
    <h2>Vending Machine</h2>
    <button disabled={busy} onClick={() => run(readInventory)}>Проверить запас</button>{" "}
    <button disabled={busy} onClick={() => run(async () => {
      const signer = await wallet();
      await readHolder(await signer.getAddress());
    })}>Подключить кошелёк</button>
    {inventory && <p>В автомате: {inventory}</p>}
    {holder && <p>Аккаунт: {holder} · Куплено: {held}</p>}
    <form onSubmit={purchase}>
      <label>Количество <input value={quantity} onChange={(e) => setQuantity(e.target.value)} inputMode="numeric" /></label>
      <button disabled={busy || !holder}>Купить в Sepolia</button>
    </form>
    <p role="status">{status}</p>
    {txHash && <a href={`https://sepolia.etherscan.io/tx/${txHash}`}>Транзакция {txHash}</a>}
  </section>;
}
