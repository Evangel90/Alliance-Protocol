import { useQuery } from '@tanstack/react-query';
import { useSuiClient } from '@mysten/dapp-kit';

export interface MemberData {
    address: string;
    role: number; // 0=Member, 1=Officer, 2=Owner
    joined_at: number;
    invited_by: string;
}

export function useAllianceMembers(membersTableId: string | undefined) {
    const client = useSuiClient();

    return useQuery({
        queryKey: ['alliance-members', membersTableId],
        queryFn: async () => {
            if (!membersTableId) return [];

            // 1. List dynamic fields of the members table
            const response = await client.listDynamicFields({
                parentId: membersTableId,
            });

            const members: MemberData[] = [];

            // 2. Fetch each member's data
            for (const field of response.data) {
                const obj = await client.getObject({
                    objectId: field.objectId,
                    options: { showContent: true },
                });

                const content = obj.data?.content as any;
                if (content?.fields) {
                    const fields = content.fields;
                    members.push({
                        address: fields.name, // Table key is the address
                        role: fields.value.role,
                        joined_at: parseInt(fields.value.joined_at, 10),
                        invited_by: fields.value.invited_by,
                    });
                }
            }

            // Sort: Owner first, then Officers, then Members
            return members.sort((a, b) => b.role - a.role);
        },
        enabled: !!membersTableId,
        staleTime: 60_000,
    });
}
