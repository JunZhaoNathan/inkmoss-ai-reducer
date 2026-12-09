import { createHash } from 'node:crypto';

// Digests bind content. The caller must separately protect the host records;
// these hashes do not authenticate a caller or prove that an LLM read a file.
export const textDigest = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

export function proposalDigest(proposal, record) {
  return textDigest(JSON.stringify([
    record.recordId, record.documentId, record.sourceRevision, record.sourceDigest,
    proposal.id, proposal.start, proposal.end, proposal.before,
    proposal.replacement, proposal.preserve,
  ]));
}
