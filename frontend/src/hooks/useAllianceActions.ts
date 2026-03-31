import { useState, useCallback } from 'react';
import { Transaction } from '@mysten/sui/transactions';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import {
    PACKAGE_ID,
    MOD_ALLIANCE,
    CLOCK_OBJECT_ID,
} from '../lib/constants';

export function useAllianceActions() {
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();
    const account = useCurrentAccount();
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const execute = useCallback(async (
        buildTx: (tx: Transaction) => void
    ) => {
        if (!account) {
            setError('No wallet connected');
            return null;
        }

        setIsPending(true);
        setError(null);

        try {
            const tx = new Transaction();
            buildTx(tx);
            const result = await signAndExecuteTransaction({
                transaction: tx,
            });
            return result;
        } catch (err: any) {
            const msg = err?.message || String(err);
            setError(msg);
            console.error('useAllianceActions error:', err);
            return null;
        } finally {
            setIsPending(false);
        }
    }, [account, signAndExecuteTransaction]);

    // invite_member(alliance, cap, member, clock, ctx)
    const inviteMember = useCallback(async (allianceId: string, ownerCapId: string, memberAddress: string) => {
        return execute(tx => {
            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::invite_member`,
                arguments: [
                    tx.object(allianceId),
                    tx.object(ownerCapId),
                    tx.pure.address(memberAddress),
                    tx.object(CLOCK_OBJECT_ID),
                ],
            });
        });
    }, [execute]);

    // kick_member(alliance, cap, member)
    const kickMember = useCallback(async (allianceId: string, ownerCapId: string, memberAddress: string) => {
        return execute(tx => {
            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::kick_member`,
                arguments: [
                    tx.object(allianceId),
                    tx.object(ownerCapId),
                    tx.pure.address(memberAddress),
                ],
            });
        });
    }, [execute]);

    // promote_to_officer(alliance, cap, member)
    const promoteToOfficer = useCallback(async (allianceId: string, ownerCapId: string, memberAddress: string) => {
        return execute(tx => {
            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::promote_to_officer`,
                arguments: [
                    tx.object(allianceId),
                    tx.object(ownerCapId),
                    tx.pure.address(memberAddress),
                ],
            });
        });
    }, [execute]);

    // deposit(alliance, payment: Coin<SUI>)
    const deposit = useCallback(async (allianceId: string, amountSui: number) => {
        const amountMist = BigInt(Math.round(amountSui * 1_000_000_000));
        return execute(tx => {
            const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(amountMist)]);
            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::deposit`,
                arguments: [
                    tx.object(allianceId),
                    coin,
                ],
            });
        });
    }, [execute]);

    // withdraw(alliance, cap, amount, ctx) -> Coin<SUI>
    const withdraw = useCallback(async (allianceId: string, ownerCapId: string, amountSui: number) => {
        const amountMist = BigInt(Math.round(amountSui * 1_000_000_000));
        return execute(tx => {
            const coin = tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::withdraw`,
                arguments: [
                    tx.object(allianceId),
                    tx.object(ownerCapId),
                    tx.pure.u64(amountMist),
                ],
            });
            // Transfer the withdrawn coin to the sender
            tx.transferObjects([coin], tx.pure.address(account!.address));
        });
    }, [execute, account]);

    // leave_alliance(alliance, ctx)
    const leaveAlliance = useCallback(async (allianceId: string) => {
        return execute(tx => {
            tx.moveCall({
                target: `${PACKAGE_ID}::${MOD_ALLIANCE}::leave_alliance`,
                arguments: [
                    tx.object(allianceId),
                ],
            });
        });
    }, [execute]);

    return {
        inviteMember,
        kickMember,
        promoteToOfficer,
        deposit,
        withdraw,
        leaveAlliance,
        isPending,
        error,
    };
}
