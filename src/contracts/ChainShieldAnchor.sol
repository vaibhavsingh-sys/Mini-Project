// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ChainShieldAnchor
 * @notice Enterprise Digital Evidence Integrity Smart Contract
 * @dev Anchors digital evidence cryptographic fingerprints (SHA-256) and chain-of-custody
 * metadata to Ethereum-compatible blockchains.
 *
 * NOTE: As per digital forensics integrity standards, raw evidence files NEVER touch
 * the blockchain. The contract only registers immutable cryptographic digests (SHA-256)
 * and verifiable case linkage to ensure evidentiary auditability and anti-tampering proofs.
 */
contract ChainShieldAnchor {
    // --- State Variables ---
    address public immutable owner;
    string public constant PLATFORM_NAME = "ChainShield Evidence Anchor";
    string public constant SPEC_VERSION = "2.4.0";

    struct EvidenceRecord {
        string evidenceId;          // Unique internal system identifier (e.g., EVD-2026-0042)
        string incidentId;          // Case / Incident identifier (e.g., CS-2026-042)
        bytes32 sha256Hash;         // 32-byte cryptographic SHA-256 digest
        uint256 anchoredTimestamp;  // Unix timestamp of registration
        address anchoredBy;         // Address of authorized investigator / node
        uint256 blockNumber;        // Block number when anchor was confirmed
        bool exists;                // Existence check flag
    }

    // Role-based authorization for on-chain anchoring
    mapping(address => bool) public authorizedInvestigators;

    // Mapping from evidenceId string to EvidenceRecord
    mapping(string => EvidenceRecord) private _records;

    // Mapping from SHA-256 hash to evidenceId (anti-collision & lookup)
    mapping(bytes32 => string) private _hashToEvidenceId;

    // Ordered list of all evidence IDs for enumeration
    string[] private _allEvidenceIds;

    // Total anchors counter
    uint256 public totalAnchors;

    // --- Events ---
    event InvestigatorAuthorized(address indexed investigator, address indexed authorizedBy);
    event InvestigatorRevoked(address indexed investigator, address indexed revokedBy);
    event EvidenceAnchored(
        string indexed evidenceId,
        string indexed incidentId,
        bytes32 indexed sha256Hash,
        address anchoredBy,
        uint256 timestamp,
        uint256 blockNumber
    );

    // --- Modifiers ---
    modifier onlyOwner() {
        require(msg.sender == owner, "ChainShield: Caller is not the contract owner");
        _;
    }

    modifier onlyAuthorized() {
        require(
            msg.sender == owner || authorizedInvestigators[msg.sender],
            "ChainShield: Caller is not an authorized investigator or administrator"
        );
        _;
    }

    // --- Constructor ---
    constructor() {
        owner = msg.sender;
        authorizedInvestigators[msg.sender] = true;
    }

    // --- Administrative Functions ---
    function authorizeInvestigator(address investigator) external onlyOwner {
        require(investigator != address(0), "ChainShield: Invalid address");
        authorizedInvestigators[investigator] = true;
        emit InvestigatorAuthorized(investigator, msg.sender);
    }

    function revokeInvestigator(address investigator) external onlyOwner {
        require(investigator != owner, "ChainShield: Cannot revoke owner");
        authorizedInvestigators[investigator] = false;
        emit InvestigatorRevoked(investigator, msg.sender);
    }

    // --- Core Forensic Anchoring Function ---
    /**
     * @notice Registers an immutable SHA-256 integrity fingerprint for digital evidence.
     * @param evidenceId Unique system evidence identifier.
     * @param incidentId Associated case or incident reference ID.
     * @param sha256Hash The 32-byte cryptographic SHA-256 hash of the original off-chain file.
     * @param timestamp Collection / intake timestamp.
     */
    function anchorEvidence(
        string calldata evidenceId,
        string calldata incidentId,
        bytes32 sha256Hash,
        uint256 timestamp
    ) external onlyAuthorized returns (bool) {
        require(bytes(evidenceId).length > 0, "ChainShield: Evidence ID cannot be empty");
        require(sha256Hash != bytes32(0), "ChainShield: SHA-256 hash cannot be zero");
        require(!_records[evidenceId].exists, "ChainShield: Evidence ID already anchored");

        EvidenceRecord memory record = EvidenceRecord({
            evidenceId: evidenceId,
            incidentId: incidentId,
            sha256Hash: sha256Hash,
            anchoredTimestamp: timestamp > 0 ? timestamp : block.timestamp,
            anchoredBy: msg.sender,
            blockNumber: block.number,
            exists: true
        });

        _records[evidenceId] = record;
        _hashToEvidenceId[sha256Hash] = evidenceId;
        _allEvidenceIds.push(evidenceId);
        totalAnchors++;

        emit EvidenceAnchored(
            evidenceId,
            incidentId,
            sha256Hash,
            msg.sender,
            record.anchoredTimestamp,
            block.number
        );

        return true;
    }

    // --- Retrieval & Verification Functions ---
    /**
     * @notice Retrieves the immutable integrity anchor record for a given evidence ID.
     */
    function getAnchor(string calldata evidenceId)
        external
        view
        returns (
            string memory id,
            string memory incidentId,
            bytes32 sha256Hash,
            uint256 anchoredTimestamp,
            address anchoredBy,
            uint256 blockNumber
        )
    {
        require(_records[evidenceId].exists, "ChainShield: Evidence ID not found in anchor ledger");
        EvidenceRecord memory r = _records[evidenceId];
        return (
            r.evidenceId,
            r.incidentId,
            r.sha256Hash,
            r.anchoredTimestamp,
            r.anchoredBy,
            r.blockNumber
        );
    }

    /**
     * @notice Verifies if a given SHA-256 hash matches the on-chain fingerprint.
     * @dev Core verification routine for DFIR investigators.
     */
    function verifyHash(string calldata evidenceId, bytes32 currentHash)
        external
        view
        returns (bool isMatch, bytes32 originalHash, uint256 blockNumber)
    {
        require(_records[evidenceId].exists, "ChainShield: Evidence record not registered");
        bytes32 storedHash = _records[evidenceId].sha256Hash;
        return (storedHash == currentHash, storedHash, _records[evidenceId].blockNumber);
    }

    /**
     * @notice Checks if an evidence ID exists in the blockchain registry.
     */
    function hasAnchor(string calldata evidenceId) external view returns (bool) {
        return _records[evidenceId].exists;
    }

    /**
     * @notice Returns total count of anchored evidence records.
     */
    function getTotalAnchors() external view returns (uint256) {
        return totalAnchors;
    }
}
