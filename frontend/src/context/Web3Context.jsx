import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";

const Web3Context = createContext(null);

export function useWeb3() {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error("useWeb3 must be used within Web3Provider");
  return ctx;
}

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [owner, setOwner] = useState(null);
  const [isWhitelisted, setIsWhitelisted] = useState(false);

  // Load contract data
  const getContractData = useCallback(async () => {
    try {
      const res = await import("../utils/contractData.json");
      return res.default || res;
    } catch {
      console.warn("Contract data not found — deploy the contract first.");
      return null;
    }
  }, []);

  const initContract = useCallback(async (signerInstance, userAddress) => {
    const data = await getContractData();
    if (!data) return null;
    const c = new ethers.Contract(data.contractAddress, data.abi, signerInstance);
    setContract(c);
    
    // Fetch owner
    try {
      const contractOwner = await c.owner();
      setOwner(contractOwner.toLowerCase());
      
      // Check if current account is whitelisted
      if (userAddress) {
        const whitelisted = await c.isWhitelisted(userAddress);
        setIsWhitelisted(whitelisted);
      }
    } catch (err) {
      console.error("Failed to fetch contract status:", err);
    }
    
    return c;
  }, [getContractData]);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask is not installed. Please install MetaMask to continue.");
      return;
    }
    setIsConnecting(true);
    setError(null);
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      const s = await browserProvider.getSigner();
      const network = await browserProvider.getNetwork();

      setProvider(browserProvider);
      setSigner(s);
      const addr = accounts[0].toLowerCase();
      setAccount(addr);
      setChainId(Number(network.chainId));
      await initContract(s, addr);
    } catch (err) {
      setError(err.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  }, [initContract]);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setContract(null);
    setChainId(null);
    setOwner(null);
  }, []);

  // Listen for MetaMask events
  useEffect(() => {
    if (!window.ethereum) return;
    const handleAccountsChanged = async (accounts) => {
      if (!accounts || accounts.length === 0) {
        disconnectWallet();
      } else {
        const addr = accounts[0].toLowerCase();
        setAccount(addr);
        if (contract) {
          const whitelisted = await contract.isWhitelisted(addr);
          setIsWhitelisted(whitelisted);
        }
      }
    };
    const handleChainChanged = () => window.location.reload();

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [disconnectWallet]);

  // Auto-connect if previously connected
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
        if (accounts.length > 0) connectWallet();
      });
    }
  }, [connectWallet]);

  const refreshWhitelisted = useCallback(async () => {
    if (contract && account) {
      try {
        const whitelisted = await contract.isWhitelisted(account);
        setIsWhitelisted(whitelisted);
        return whitelisted;
      } catch (err) {
        console.error("Error refreshing status:", err);
      }
    }
    return false;
  }, [contract, account]);

  return (
    <Web3Context.Provider value={{
      account, provider, signer, contract, chainId, owner, isWhitelisted,
      isConnecting, error, connectWallet, disconnectWallet, setIsWhitelisted,
      refreshWhitelisted
    }}>
      {children}
    </Web3Context.Provider>
  );
}
