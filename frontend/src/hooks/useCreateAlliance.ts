import { useState, useCallback } from 'react';
import { Transaction } from '@mysten/sui/transactions';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import {
    PACKAGE_ID,
    MOD_ALLIANCE,
    CLOCK_OBJECT_ID,
} from '../lib/constants';

export function useCreateAlliance() {
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();
    const account = useCurrentAccount();
    const walletAddress = account?.address;
    
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createAlliance = useCallback(async ({
        name,
        inviteOnly,
    }: {
        name: string;
        inviteOnly: boolean;
    }) => {
        console.log('useCreateAlliance: Initiating create_alliance...', { name, inviteOnly });
        
        if (!walletAddress) {
            const msg = 'No wallet connected';
            console.error('useCreateAlliance:', msg);
            setError(msg);
            return null;
        }

        setIsPending(true);
        setError(null);

        try {
            const tx = new Transaction();
            console.log('useCreateAlliance: Building transaction...', {
                package: PACKAGE_ID,
                module: MOD_ALLIANCE,
                function: 'create_alliance'
            });

            const cap = tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::create_alliance`,
                arguments: [
                    tx.pure.string(name),
                    tx.pure.bool(inviteOnly),
                    tx.object(CLOCK_OBJECT_ID),
                ],
            });

            tx.transferObjects([cap], tx.pure.address(walletAddress));

            console.log('useCreateAlliance: Requesting signature from wallet...');
            const result = await signAndExecuteTransaction({
                transaction: tx,
            });

            console.log('useCreateAlliance: Transaction successful!', result);
            return result;
        } catch (err: any) {
            const msg = err?.message || String(err);
            console.error('useCreateAlliance: Transaction failed:', err);
            setError(msg);
            return null;
        } finally {
            setIsPending(false);
        }
    }, [walletAddress, signAndExecuteTransaction]);

    return { createAlliance, isPending, error };
}
