import { useState } from "react";
import { ethers } from "ethers";

const SWAP_ADDRESS =    "0x182C2C7d8f61E587aDBe2FAB43f67d4411123138";
const TOKEN_A_ADDRESS = "0xfaE8d918ff59dEBf534D02Eca91Efa0CF0225583";
const TOKEN_B_ADDRESS = "0xadb62DB3bE48013fA8C3C03050D8E3f15353FD32";

const SWAP_ABI = [
  "function swapAtoB(uint256 amountA) external",
  "function swapBtoA(uint256 amountB) external",
  "function rate() view returns (uint256)"
];

const TOKEN_ABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address owner) view returns (uint256)"
];

export default function App() {
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("AtoB");
  const [status, setStatus] = useState("");
  const [balanceA, setBalanceA] = useState("0");
  const [balanceB, setBalanceB] = useState("0");

  async function connectWallet() {
    if (!window.ethereum) return alert("Vui lòng cài MetaMask!");
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const network = await provider.getNetwork();
    if (network.chainId !== 11155111n) {
      alert("Vui lòng chuyển MetaMask sang mạng Sepolia!");
      return;
    }
    const signer = await provider.getSigner();
    const addr = await signer.getAddress();
    setAccount(addr);
    setStatus("✅ Đã kết nối: " + addr.slice(0,6) + "..." + addr.slice(-4));
    await loadBalances(provider, addr);
  }

  async function loadBalances(provider, addr) {
    const tA = new ethers.Contract(TOKEN_A_ADDRESS, TOKEN_ABI, provider);
    const tB = new ethers.Contract(TOKEN_B_ADDRESS, TOKEN_ABI, provider);
    const bA = await tA.balanceOf(addr);
    const bB = await tB.balanceOf(addr);
    setBalanceA(parseFloat(ethers.formatEther(bA)).toFixed(2));
    setBalanceB(parseFloat(ethers.formatEther(bB)).toFixed(2));
  }

  async function doSwap() {
    if (!account) return alert("Kết nối ví trước!");
    if (!amount || amount <= 0) return alert("Nhập số lượng!");
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const amtParsed = ethers.parseEther(amount);
      const tokenAddr = direction === "AtoB" ? TOKEN_A_ADDRESS : TOKEN_B_ADDRESS;
      const token = new ethers.Contract(tokenAddr, TOKEN_ABI, signer);
      const swap  = new ethers.Contract(SWAP_ADDRESS, SWAP_ABI, signer);

      setStatus("⏳ Đang approve token...");
      await (await token.approve(SWAP_ADDRESS, amtParsed)).wait();

      setStatus("⏳ Đang swap...");
      const tx = direction === "AtoB"
        ? await swap.swapAtoB(amtParsed)
        : await swap.swapBtoA(amtParsed);
      await tx.wait();

      setStatus("✅ Swap thành công!");
      await loadBalances(provider, account);
    } catch (err) {
      setStatus("❌ Lỗi: " + (err.reason || err.message));
    }
  }

  return (
    <div style={{
      minHeight:"100vh", background:"#0f0f1a",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontFamily:"sans-serif"
    }}>
      <div style={{
        background:"#1a1a2e", borderRadius:16, padding:32,
        width:380, boxShadow:"0 8px 32px rgba(0,0,0,0.4)",
        border:"1px solid #2a2a4a"
      }}>
        <h2 style={{color:"#fff", margin:"0 0 4px", fontSize:24}}>🔁 Token Swap</h2>
        <p style={{color:"#888", margin:"0 0 8px", fontSize:12}}>Sepolia Testnet · Rate: 1 TKA = 2 TKB</p>

        {!account ? (
          <button onClick={connectWallet} style={{
            width:"100%", padding:"12px", background:"#6c63ff",
            color:"#fff", border:"none", borderRadius:10,
            fontSize:15, cursor:"pointer", fontWeight:"bold", marginTop:8
          }}>🦊 Kết nối MetaMask</button>
        ) : (
          <div style={{background:"#0f0f1a", borderRadius:8, padding:"8px 12px", marginBottom:16}}>
            <p style={{color:"#6c63ff", margin:0, fontSize:13}}>
              {account.slice(0,6)}...{account.slice(-4)}
            </p>
            <p style={{color:"#aaa", margin:"4px 0 0", fontSize:12}}>
              TKA: <b style={{color:"#fff"}}>{balanceA}</b> &nbsp;|&nbsp;
              TKB: <b style={{color:"#fff"}}>{balanceB}</b>
            </p>
          </div>
        )}

        <div style={{marginTop:16}}>
          <label style={{color:"#aaa", fontSize:13}}>Hướng swap</label>
          <select value={direction} onChange={e => setDirection(e.target.value)} style={{
            width:"100%", padding:"10px", marginTop:6,
            background:"#0f0f1a", color:"#fff",
            border:"1px solid #2a2a4a", borderRadius:8, fontSize:14
          }}>
            <option value="AtoB">TKA → TKB</option>
            <option value="BtoA">TKB → TKA</option>
          </select>
        </div>

        <div style={{marginTop:16}}>
          <label style={{color:"#aaa", fontSize:13}}>Số lượng</label>
          <input
            type="number" placeholder="0.0" value={amount}
            onChange={e => setAmount(e.target.value)}
            style={{
              width:"100%", padding:"10px", marginTop:6,
              background:"#0f0f1a", color:"#fff",
              border:"1px solid #2a2a4a", borderRadius:8,
              fontSize:14, boxSizing:"border-box"
            }}
          />
        </div>

        <button onClick={doSwap} style={{
          width:"100%", padding:"13px", marginTop:20,
          background: account ? "#6c63ff" : "#333",
          color:"#fff", border:"none", borderRadius:10,
          fontSize:15, cursor: account ? "pointer" : "not-allowed",
          fontWeight:"bold"
        }}>Swap</button>

        {status && (
          <p style={{
            marginTop:16, padding:"10px 14px",
            background:"#0f0f1a", borderRadius:8,
            color: status.startsWith("❌") ? "#ff6b6b" : "#6c63ff",
            fontSize:13, margin:"16px 0 0"
          }}>{status}</p>
        )}
      </div>
    </div>
  );
}
