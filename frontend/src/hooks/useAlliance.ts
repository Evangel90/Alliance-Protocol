import { useQuery } from '@tanstack/react-query';
import { SuiGrpcClient } from '@mysten/sui/grpc';
import { RPC_URL } from '../lib/constants';

const grpcClient = new SuiGrpcClient({ network: 'testnet', baseUrl: RPC_URL });

export interface AllianceData {
    id: string;
    name: string;
    invite_only: boolean;
    member_count: number;
    treasury: number;
    created_at: number;
}

async function fetchAlliance(allianceId: string): Promise<AllianceData> {
    const response = await grpcClient.getObject({
        objectId: allianceId,
        include: { json: true },
    });

    const json = (response as any)?.object?.json;
    if (!json) throw new Error('Alliance not found');

    return {
        id: json.id,
        name: json.name,
        invite_only: json.invite_only,
        member_count: parseInt(json.member_count, 10),
        treasury: parseInt(json.treasury, 10),
        created_at: parseInt(json.created_at, 10),
    };
}

export function useAlliance(allianceId: string | undefined) {
    return useQuery({
        queryKey: ['alliance', allianceId],
        queryFn: () => fetchAlliance(allianceId!),
        enabled: !!allianceId,
        staleTime: 30_000,
    });
}
