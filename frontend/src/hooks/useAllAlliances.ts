import { useQuery } from '@tanstack/react-query';
import { SuiJsonRpcClient } from '@mysten/sui/jsonRpc';
import { SuiGrpcClient } from '@mysten/sui/grpc';
import { PACKAGE_ID, MOD_ALLIANCE, RPC_URL } from '../lib/constants';

// 2026 Standard: Use specialized clients from their explicit paths
const jsonClient = new SuiJsonRpcClient({ network: 'testnet', url: RPC_URL });
const grpcClient = new SuiGrpcClient({ network: 'testnet', baseUrl: RPC_URL });

export interface AllianceListItem {
    id: string;
    name: string;
    owner: string;
    memberCount: number;
    inviteOnly: boolean;
}

async function fetchAllAlliances(): Promise<AllianceListItem[]> {
    const eventType = `${PACKAGE_ID}::${MOD_ALLIANCE}::AllianceCreatedEvent`;

    // queryEvents is only on the legacy/JsonRpcClient for 2026 events fallback
    const response = await jsonClient.queryEvents({
        query: { MoveEventType: eventType },
        limit: 50,
        order: 'descending',
    });

    if (!response.data) return [];

    const alliances: AllianceListItem[] = [];

    for (const event of response.data) {
        const parsed = event.parsedJson as any;
        if (!parsed) continue;

        let allianceId = typeof parsed.alliance_id === 'string' 
            ? parsed.alliance_id 
            : parsed.alliance_id?.id || parsed.alliance_id?.bytes;

        if (!allianceId) continue;
        if (!allianceId.startsWith('0x')) allianceId = `0x${allianceId}`;

        try {
            // getObject is the core standard across all 2026 clients
            const objResponse = await grpcClient.getObject({
                objectId: allianceId,
                include: { json: true },
            });

            const json = (objResponse as any)?.object?.json;
            if (json) {
                alliances.push({
                    id: allianceId,
                    name: json.name || parsed.name,
                    owner: parsed.owner,
                    memberCount: parseInt(json.member_count || '1', 10),
                    inviteOnly: json.invite_only === true,
                });
            } else {
                alliances.push({
                    id: allianceId,
                    name: parsed.name,
                    owner: parsed.owner,
                    memberCount: 1,
                    inviteOnly: false,
                });
            }
        } catch {
            alliances.push({
                id: allianceId,
                name: parsed.name,
                owner: parsed.owner,
                memberCount: 1,
                inviteOnly: false,
            });
        }
    }

    return alliances;
}

export function useAllAlliances() {
    return useQuery({
        queryKey: ['all-alliances'],
        queryFn: fetchAllAlliances,
        staleTime: 60_000,
    });
}
