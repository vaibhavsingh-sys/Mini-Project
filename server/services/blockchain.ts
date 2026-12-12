import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RPC_URL = process.env.ETH_RPC_URL || 'http://127.0.0.1:8545';
// Default funded local Hardhat Account #0
const SIGNER_PRIVATE_KEY = process.env.SIGNER_PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

let deploymentInfo: { contractAddress: string; transactionHash?: string; blockNumber?: number } = {
  contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
};

const deploymentPath = path.resolve(__dirname, '../contracts/deployed-contract.json');
if (fs.existsSync(deploymentPath)) {
  try {
    deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
  } catch (err) {
    console.warn('[BlockchainService] Could not parse deployed-contract.json', err);
  }
}

const abiPath = path.resolve(__dirname, '../contracts/ChainShieldAnchorABI.json');
let contractAbi: any[] = [];
if (fs.existsSync(abiPath)) {
  try {
    contractAbi = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
  } catch (err) {
    console.warn('[BlockchainService] Could not parse ChainShieldAnchorABI.json', err);
  }
}

export class ServerBlockchainService {
  private static provider = new ethers.JsonRpcProvider(RPC_URL);
  private static wallet = new ethers.Wallet(SIGNER_PRIVATE_KEY, this.provider);

  /**
   * Helper to format 64-char hex SHA-256 into bytes32
   */
  private static formatBytes32(hex: string): string {
    const clean = hex.replace(/^0x/, '').toLowerCase();
    if (clean.length !== 64) {
      throw new Error(`Invalid SHA-256 length for bytes32 conversion: expected 64 hex chars, got ${clean.length}`);
    }
    return '0x' + clean;
  }

  /**
   * Get Contract instance
   */
  private static getContract(withSigner: boolean = false) {
    return new ethers.Contract(
      deploymentInfo.contractAddress,
      contractAbi,
      withSigner ? this.wallet : this.provider
    );
  }

  /**
   * Queries real network status from the EVM node
   */
  static async getNetworkInfo() {
    try {
      const blockNumber = await this.provider.getBlockNumber();
      const feeData = await this.provider.getFeeData();
      const network = await this.provider.getNetwork();

      let totalAnchors = 0;
      try {
        const contract = this.getContract(false);
        const count = await contract.getTotalAnchors();
        totalAnchors = Number(count);
      } catch {}

      const gasPriceGwei = feeData.gasPrice ? Number(ethers.formatUnits(feeData.gasPrice, 'gwei')) : 1.0;

      return {
        networkName: 'Ethereum Local Testnet (Hardhat EVM)',
        networkType: 'LOCAL_TESTNET',
        chainId: Number(network.chainId),
        rpcEndpoint: RPC_URL,
        contractAddress: deploymentInfo.contractAddress,
        contractName: 'ChainShieldAnchor',
        contractVersion: 'v2.4.0',
        connectionStatus: 'CONNECTED' as const,
        latestBlock: blockNumber,
        peerCount: 1,
        gasPriceGwei: Number(gasPriceGwei.toFixed(2)),
        totalAnchors,
        signerAddress: this.wallet.address,
      };
    } catch (err: any) {
      return {
        networkName: 'Ethereum Local Testnet (Hardhat EVM)',
        networkType: 'LOCAL_TESTNET',
        chainId: 31337,
        rpcEndpoint: RPC_URL,
        contractAddress: deploymentInfo.contractAddress,
        contractName: 'ChainShieldAnchor',
        contractVersion: 'v2.4.0',
        connectionStatus: 'OFFLINE' as const,
        latestBlock: 0,
        peerCount: 0,
        gasPriceGwei: 0,
        totalAnchors: 0,
        error: err.message,
      };
    }
  }

  /**
   * Anchors evidence SHA-256 on the live Solidity smart contract
   */
  static async anchorEvidence(params: {
    evidenceId: string;
    incidentId: string;
    sha256: string;
    uploader?: string;
  }) {
    const bytes32Hash = this.formatBytes32(params.sha256);
    const contract = this.getContract(true);
    const timestamp = Math.floor(Date.now() / 1000);

    // Call Solidity anchorEvidence function
    const tx = await contract.anchorEvidence(
      params.evidenceId,
      params.incidentId,
      bytes32Hash,
      timestamp
    );

    // Wait for block mining & receipt confirmation
    const receipt = await tx.wait();

    const gasUsed = receipt.gasUsed ? Number(receipt.gasUsed) : 85000;
    const blockNumber = receipt.blockNumber;
    const txHash = receipt.hash;

    return {
      id: 'anc_' + Math.random().toString(36).substring(2, 9),
      evidenceId: params.evidenceId,
      caseNumber: params.incidentId,
      incidentId: params.incidentId,
      sha256: params.sha256.toLowerCase(),
      timestamp: new Date().toISOString(),
      uploader: params.uploader || this.wallet.address,
      transactionHash: txHash,
      blockNumber,
      contractAddress: deploymentInfo.contractAddress,
      network: 'Local Testnet (Hardhat EVM 31337)',
      gasUsed,
      confirmations: 1,
      status: 'CONFIRMED' as const,
    };
  }

  /**
   * Verifies an evidence hash against the smart contract state
   */
  static async verifyHash(evidenceId: string, currentSha256: string) {
    const contract = this.getContract(false);
    const currentBytes32 = this.formatBytes32(currentSha256);

    const [isMatch, originalBytes32, blockNumber] = await contract.verifyHash(
      evidenceId,
      currentBytes32
    );

    const originalHash = originalBytes32.replace(/^0x/, '').toLowerCase();
    const cleanCurrentHash = currentSha256.replace(/^0x/, '').toLowerCase();

    return {
      isMatch: Boolean(isMatch),
      anchoredHash: originalHash,
      currentHash: cleanCurrentHash,
      blockNumber: Number(blockNumber),
      transactionHash: `tx_${evidenceId}_verify`,
    };
  }

  /**
   * Retrieves the raw anchor record from the smart contract
   */
  static async getAnchor(evidenceId: string) {
    const contract = this.getContract(false);
    const record = await contract.getAnchor(evidenceId);

    return {
      evidenceId: record[0],
      incidentId: record[1],
      sha256Hash: record[2].replace(/^0x/, '').toLowerCase(),
      anchoredTimestamp: new Date(Number(record[3]) * 1000).toISOString(),
      anchoredBy: record[4],
      blockNumber: Number(record[5]),
    };
  }
}
