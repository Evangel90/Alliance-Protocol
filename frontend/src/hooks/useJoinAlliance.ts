import { useState, useCallback } from 'react';
import { Transaction } from '@mysten/sui/transactions';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import {
    PACKAGE_ID,
    MOD_ALLIANCE,
    CLOCK_OBJECT_ID,
} from '../lib/constants';

export function useJoinAlliance() {
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();
    const account = useCurrentAccount();
    const walletAddress = account?.address;
    
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const joinAlliance = useCallback(async ({
        allianceId,
        characterObjectId,
    }: {
        allianceId: string;
        characterObjectId: string;
    }) => {
        if (!walletAddress) {
            setError('No wallet connected');
            return null;
        }

        setIsPending(true);
        setError(null);

        try {
            const tx = new Transaction();

            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::join_alliance`,
                arguments: [
                    tx.object(allianceId),
                    tx.object(characterObjectId),
                    tx.object(CLOCK_OBJECT_ID),
                ],
            });

            const result = await signAndExecuteTransaction({
                transaction: tx,
            });

            return result;
        } catch (err: any) {
            const msg = err?.message || String(err);
            setError(msg);
            console.error('useJoinAlliance error:', err);
            return null;
        } finally {
            setIsPending(false);
        }
    }, [walletAddress, signAndExecuteTransaction]);

    return { joinAlliance, isPending, error };
}
