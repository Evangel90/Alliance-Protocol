import { useQuery } from '@tanstack/react-query';
import { SuiGrpcClient } from '@mysten/sui/grpc';
import { RPC_URL, WORLD_PACKAGE_ID } from '../lib/constants';

const grpcClient = new SuiGrpcClient({ network: 'testnet', baseUrl: RPC_URL });

export function useCharacter(walletAddress: string | undefined) {
    const query = useQuery({
        queryKey: ['character', walletAddress],
        queryFn: async () => {
            // Core API method getOwnedObjects available on 2026 SuiGrpcClient
            const response = await grpcClient.getOwnedObjects({
                owner: walletAddress!,
                filter: {
                    StructType: `${WORLD_PACKAGE_ID}::character::PlayerProfile`,
                },
                options: { showContent: true },
            });

            const objects = response.data ?? [];
            if (objects.length === 0) return null;

            const profile = objects[0];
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
