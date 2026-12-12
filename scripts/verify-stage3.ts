import { ServerBlockchainService } from '../server/services/blockchain';
import { ethers } from 'ethers';

async function runStage3Verification() {
  console.log('====================================================');
  console.log('       CHAINSHIELD STAGE 3 VERIFICATION SUITE       ');
  console.log('    (Solidity Smart Contract & Local Hardhat EVM)   ');
  console.log('====================================================\n');

  let passed = 0;
  let total = 0;

  function assert(title: string, condition: boolean, extra?: string) {
    total++;
    if (condition) {
      passed++;
      console.log(`  [PASS] ${title}`);
    } else {
      console.error(`  [FAIL] ${title} - ${extra || 'Assertion failed'}`);
    }
  }

  try {
    // TEST 1: Live Hardhat Node RPC Connection
    console.log('[1] Testing JSON-RPC Connection to Local EVM Node...');
    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    const network = await provider.getNetwork();
    const currentBlock = await provider.getBlockNumber();
    assert('Connected to Hardhat EVM node', network !== null);
    assert('Chain ID is 31337 (Local EVM)', Number(network.chainId) === 31337);
    assert('Block number is >= 1', currentBlock >= 1);

    // TEST 2: Contract Deployment Verification on Chain
    console.log('\n[2] Verifying Deployed Contract Bytecode on EVM...');
    const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
    const code = await provider.getCode(contractAddress);
    assert('Contract bytecode exists on-chain at address', code !== '0x' && code.length > 50);

    // TEST 3: Network Info via ServerBlockchainService
    console.log('\n[3] Testing ServerBlockchainService.getNetworkInfo()...');
    const netInfo = await ServerBlockchainService.getNetworkInfo();
    assert('Connection status is CONNECTED', netInfo.connectionStatus === 'CONNECTED');
    assert('Contract address matches deployed contract', netInfo.contractAddress.toLowerCase() === contractAddress.toLowerCase());
    assert('Contract name is ChainShieldAnchor', netInfo.contractName === 'ChainShieldAnchor');

    // TEST 4: Real Evidence Fingerprint Anchoring via Smart Contract
    console.log('\n[4] Executing Real Smart Contract Anchor Transaction...');
    const testEvidenceId = 'evd_test_' + Date.now().toString(36);
    const testIncidentId = 'CS-2026-TEST';
    // 64-character test SHA-256
    const testSha256 = '4a8b7c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b';

    const anchorReceipt = await ServerBlockchainService.anchorEvidence({
      evidenceId: testEvidenceId,
      incidentId: testIncidentId,
      sha256: testSha256,
      uploader: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    });

    assert('Transaction hash returned with 0x prefix', anchorReceipt.transactionHash.startsWith('0x') && anchorReceipt.transactionHash.length === 66);
    assert('Transaction confirmed in mined block', anchorReceipt.blockNumber > 0);
    assert('Gas used is recorded (> 21,000 gas)', anchorReceipt.gasUsed > 21000);
    assert('Anchor status is CONFIRMED', anchorReceipt.status === 'CONFIRMED');

    // TEST 5: Retrieval of Immutable Record from Smart Contract
    console.log('\n[5] Retrieving Immutable Evidence Record from Smart Contract...');
    const onChainRecord = await ServerBlockchainService.getAnchor(testEvidenceId);
    assert('Evidence ID matches on-chain record', onChainRecord.evidenceId === testEvidenceId);
    assert('Incident ID matches on-chain record', onChainRecord.incidentId === testIncidentId);
    assert('On-chain SHA-256 matches original hash exactly', onChainRecord.sha256Hash === testSha256.toLowerCase());
    assert('Anchored block number matches receipt', onChainRecord.blockNumber === anchorReceipt.blockNumber);

    // TEST 6: Smart Contract Verification Method (MATCH Path)
    console.log('\n[6] Testing verifyHash on Smart Contract (Pristine Match)...');
    const matchVerification = await ServerBlockchainService.verifyHash(testEvidenceId, testSha256);
    assert('isMatch is TRUE for pristine evidence hash', matchVerification.isMatch === true);
    assert('Anchored hash returned from contract matches pristine hash', matchVerification.anchoredHash === testSha256.toLowerCase());

    // TEST 7: Smart Contract Verification Method (MISMATCH / TAMPER Path)
    console.log('\n[7] Testing verifyHash on Smart Contract (Tampered Mismatch)...');
    const tamperedSha256 = 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';
    const mismatchVerification = await ServerBlockchainService.verifyHash(testEvidenceId, tamperedSha256);
    assert('isMatch is FALSE for corrupted/modified hash', mismatchVerification.isMatch === false);
    assert('Contract returns original stored hash', mismatchVerification.anchoredHash === testSha256.toLowerCase());
    assert('Current evaluated hash matches modified input', mismatchVerification.currentHash === tamperedSha256);

    // TEST 8: Anti-Tampering Replay Protection (Duplicate Rejection)
    console.log('\n[8] Testing Solidity Smart Contract Duplicate Replay Protection...');
    let threwDuplicateError = false;
    try {
      await ServerBlockchainService.anchorEvidence({
        evidenceId: testEvidenceId,
        incidentId: testIncidentId,
        sha256: testSha256,
      });
    } catch (e: any) {
      threwDuplicateError = true;
    }
    assert('Solidity contract rejects duplicate evidenceId anchor', threwDuplicateError === true);

    console.log('\n====================================================');
    console.log(`  STAGE 3 VERIFICATION RESULTS: ${passed}/${total} TESTS PASSED`);
    console.log('====================================================\n');

    if (passed !== total) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Stage 3 verification crashed:', err);
    process.exit(1);
  }
}

runStage3Verification();
