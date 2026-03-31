import { useCallback } from 'react';
import { useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID, MOD_ALLIANCE_INTEL } from '../lib/constants';

export function useAllianceIntel() {
    const client = useSuiClient();
    const account = useCurrentAccount();

    /**
     * Simulates a Seal approval call.
     * In a real Seal integration, this result (or the successful dry-run)
     * would be sent to a Key Server to request a decryption key.
     */
    const verifyIntelAccess = useCallback(async (allianceId: string, resourceId: string) => {
        if (!account) return { success: false, error: 'No wallet connected' };

        try {
            const tx = new Transaction();
            
            // The resourceId is usually a hex string (bytes)
            const idBytes = resourceId.startsWith('0x') ? resourceId : `0x${resourceId}`;

            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE_INTEL}::seal_approve_intel`,
                arguments: [
                    tx.pure.vector('u8', Array.from(new Uint8Array(Buffer.from(idBytes.slice(2), 'hex')))),
                    tx.object(allianceId),
                ],
            });

            // We use devInspect to dry-run the approval.
            // If the user is NOT a member or the ID prefix is wrong, this will throw an error.
            const result = await client.devInspectTransactionBlock({
                sender: account.address,
                transactionBlock: tx,
            });

            if (result.effects.status.status === 'success') {
                console.log('Intel access verified via Seal pattern.');
                return { success: true };
            } else {
                return { success: false, error: result.effects.status.error };
            }
        } catch (err: any) {
            console.error('Seal verification failed:', err);
            return { success: false, error: err.message };
        }
    }, [client, account]);

    return { verifyIntelAccess };
}
