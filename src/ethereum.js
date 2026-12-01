import { ethers } from "ethers";

export const chainId = 11155111n;
export const sampleAddress = "0xaa8e23fb1079ea71e0a56f48a2aa51851d8433d0";
export const linkAddress = "0x779877A7B0D9E8603169DdbD7836e478b4624789";
export const linkAbi = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
];

export async function assertSepolia(provider) {
  const network = await provider.getNetwork();
  if (network.chainId !== chainId) throw new Error("Выберите сеть Sepolia (11155111)");
  return network;
}

export async function latestBlockNumbers(provider) {
  const latest = await provider.getBlockNumber();
  return Array.from({ length: Math.min(3, latest + 1) }, (_, index) => latest - index);
}

export async function readLink(provider, address) {
  const holder = ethers.getAddress(address.trim());
  const contract = new ethers.Contract(linkAddress, linkAbi, provider);
  const [name, symbol, decimals, supply, balance] = await Promise.all([
    contract.name(), contract.symbol(), contract.decimals(),
    contract.totalSupply(), contract.balanceOf(holder),
  ]);
  return {
    holder, name, symbol, decimals: decimals.toString(),
    supply: ethers.formatUnits(supply, decimals),
    balance: ethers.formatUnits(balance, decimals),
  };
}
