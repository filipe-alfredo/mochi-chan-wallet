export type CreateWalletMode = 'create' | 'import';

export interface CreateWalletFlowApi {
  init: () => CreateWalletFlowApi;
  reset: (mode?: CreateWalletMode) => void;
  open: (mode?: CreateWalletMode) => void;
  openForImportPin: () => void;
  goToStep: (n: number) => void;
  getState: () => Record<string, unknown>;
}

export interface ImportWalletFlowApi {
  init: () => ImportWalletFlowApi;
  reset: () => void;
  open: () => void;
  getState: () => Record<string, unknown>;
}

export interface SendFlowApi {
  openSendWith: (idx: number) => void;
  init: () => void;
  recvState: { idx: number };
  state: { idx: number; spdMult: number };
}

declare global {
  interface Window {
    App?: {
      flows?: {
        createWallet?: CreateWalletFlowApi;
        importWallet?: ImportWalletFlowApi;
      };
    };
  }
}

export {};
