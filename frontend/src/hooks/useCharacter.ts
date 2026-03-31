import { useQuery } from '@tanstack/react-query';
import { useSuiClient } from '@mysten/dapp-kit';
import { WORLD_PACKAGE_ID } from '../lib/constants';

export function useCharacter(walletAddress: string | undefined) {
    const client = useSuiClient();

    const query = useQuery({
        queryKey: ['character', walletAddress],
        queryFn: async () => {
            if (!walletAddress) return null;

            // Core API method getOwnedObjects available on SuiClient
            const response = await client.getOwnedObjects({
                owner: walletAddress,
                filter: {
                    StructType: `${WORLD_PACKAGE_ID}::character::PlayerProfile`,
                },
                options: { showContent: true },
            });

            const objects = response.data ?? [];
            if (objects.length === 0) return null;

            const profile = objects[0] as any;
            const characterId = profile?.data?.content?.fields?.character_id;

            return characterId;
        },
        enabled: !!walletAddress,
        staleTime: 120_000,
    });

    return {
        characterObjectId: query.data ?? null,
        isLoading: query.isLoading,
        error: query.error,
    };
}
