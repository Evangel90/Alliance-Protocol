import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { EveFrontierProvider } from '@evefrontier/dapp-kit'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit'
import { SuiJsonRpcClient } from '@mysten/sui/jsonRpc'
import { SuiGrpcClient } from '@mysten/sui/grpc'
import '@mysten/dapp-kit/dist/index.css'
import './index.css'
import App from './App.tsx'

const queryClient = new QueryClient()

const rpcUrl = "https://fullnode.testnet.sui.io:443";
// Standard 2026 clients
const grpcClient = new SuiGrpcClient({ network: 'testnet', baseUrl: rpcUrl });

const networks = {
  testnet: grpcClient as any, // Cast to any because dapp-kit expects legacy SuiClient type
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networks} defaultNetwork="testnet">
        <WalletProvider autoConnect>
          <EveFrontierProvider queryClient={queryClient}>
            <App />
          </EveFrontierProvider>
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  </StrictMode>,
)
