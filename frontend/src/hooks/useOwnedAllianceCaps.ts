import { useQuery } from '@tanstack/react-query';
import { useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';
import { PACKAGE_ID, MOD_ALLIANCE } from '../lib/constants';

export function useOwnedAllianceCaps() {
    const client = useSuiClient();
    const account = useCurrentAccount();

    return useQuery({
        queryKey: ['owned-alliance-caps', account?.address],
        queryFn: async () => {
            if (!account) return [];

            const response = await client.getOwnedObjects({
                owner: account.address,
                filter: {
                    StructType: `${PACKAGE_ID}::${MOD_ALLIANCE}::AllianceOwnerCap`,
                },
                options: { showContent: true },
            });

            return response.data.map((obj: any) => ({
                ownerCapId: obj.data.objectId,
                allianceId: obj.data.content?.fields?.alliance_id,
            }));
        },
        enabled: !!account,
        staleTime: 60_000,
    });
}
