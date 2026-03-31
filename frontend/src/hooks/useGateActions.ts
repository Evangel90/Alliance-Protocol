import { useState, useCallback } from 'react';
import { Transaction } from '@mysten/sui/transactions';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import {
    PACKAGE_ID,
    MOD_ALLIANCE_GATES,
    ALLIANCE_PROTOCOL_CONFIG,
    ADMIN_CAP,
} from '../lib/constants';

export function useGateActions() {
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();
    const account = useCurrentAccount();
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const setGateAllianceConfig = useCallback(async ({
        allianceId,
        expiryDurationMs,
    }: {
        allianceId: number;
        expiryDurationMs: number;
    }) => {
        if (!account) {
            setError('No wallet connected');
            return null;
        }

        setIsPending(true);
        setError(null);

        try {
            const tx = new Transaction();
            
            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE_GATES}::set_alliance_config`,
                arguments: [
                    tx.object(ALLIANCE_PROTOCOL_CONFIG),
                    tx.object(ADMIN_CAP),
                    tx.pure.u32(allianceId),
                    tx.pure.u64(expiryDurationMs),
                ],
            });

            const result = await signAndExecuteTransaction({
                transaction: tx,
            });
            return result;
        } catch (err: any) {
            const msg = err?.message || String(err);
            setError(msg);
            console.error('useGateActions error:', err);
            return null;
        } finally {
            setIsPending(false);
        }
    }, [account, signAndExecuteTransaction]);

    return {
        setGateAllianceConfig,
        isPending,
        error,
    };
}
