import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HomeScreen } from '../../src/features/home/HomeScreen';
import { ReceiveScreen } from '../../src/features/receive/ReceiveScreen';
import { SendScreen } from '../../src/features/send/SendScreen';
import { ActivityScreen } from '../../src/features/activity/ActivityScreen';
import { ProtectionScreen } from '../../src/features/protection/ProtectionScreen';
import { OnboardingScreen } from '../../src/features/onboarding/OnboardingScreen';
import { ImportWalletFlow } from '../../src/features/onboarding/ImportWalletFlow';

beforeEach(() => {
  document.body.className = '';
  Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
});

describe('OnboardingScreen', () => {
  it('renders create and import actions', () => {
    render(<OnboardingScreen onCreate={() => {}} onImport={() => {}} />);
    expect(screen.getByRole('button', { name: /Criar cofre novo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Já tenho um cofre/i })).toBeInTheDocument();
  });
});

describe('HomeScreen', () => {
  it('renders balance and assets', () => {
    render(<HomeScreen onGo={() => {}} stealth={false} onToggleStealth={() => {}} />);
    expect(screen.getByText(/Patrimônio Total/i)).toBeInTheDocument();
    expect(screen.getByText(/Meus ativos/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Bitcoin/).length).toBeGreaterThan(0);
  });

  it('hides values when stealth is on', () => {
    render(<HomeScreen onGo={() => {}} stealth={true} onToggleStealth={() => {}} />);
    expect(screen.getAllByText(/•••••/).length).toBeGreaterThan(0);
  });
});

describe('ReceiveScreen', () => {
  it('renders address and network warning', () => {
    render(<ReceiveScreen />);
    expect(screen.getByText(/Receber Ativos/i)).toBeInTheDocument();
    expect(screen.getByText(/bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh/)).toBeInTheDocument();
    expect(screen.getByText(/Envie apenas BTC pela rede Bitcoin/i)).toBeInTheDocument();
  });

  it('copies address to clipboard', async () => {
    render(<ReceiveScreen />);
    fireEvent.click(screen.getByRole('button', { name: /Copiar endereço/i }));
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });
});

describe('SendScreen', () => {
  it('shows invalid address feedback', () => {
    render(<SendScreen />);
    const dest = screen.getByLabelText(/Endereço de destino/i);
    fireEvent.change(dest, { target: { value: 'bad-address' } });
    expect(screen.getByText(/Endereço inválido/i)).toBeInTheDocument();
  });

  it('disables review when amount is insufficient', () => {
    render(<SendScreen />);
    const qty = screen.getByLabelText(/Quantidade/i);
    fireEvent.change(qty, { target: { value: '999999' } });
    expect(screen.getByText(/Saldo insuficiente/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Revisar envio/i })).toBeDisabled();
  });
});

describe('ProtectionScreen', () => {
  it('calls stealth toggle', () => {
    const onToggle = vi.fn();
    render(<ProtectionScreen stealth={false} onToggleStealth={onToggle} />);
    fireEvent.click(screen.getByRole('switch', { name: /Modo furtivo/i }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});

describe('ActivityScreen', () => {
  it('renders history sections', () => {
    render(<ActivityScreen />);
    expect(screen.getByText(/Histórico/i)).toBeInTheDocument();
    expect(screen.getByText(/Hoje/i)).toBeInTheDocument();
    expect(screen.getByText(/Esta semana/i)).toBeInTheDocument();
  });
});


describe('ImportWalletFlow', () => {
  it('fails closed when WebCrypto subtle is unavailable', async () => {
    const original = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
    Object.defineProperty(globalThis, 'crypto', { configurable: true, value: { getRandomValues: (a: Uint32Array) => a, subtle: undefined } });
    try {
      render(<ImportWalletFlow onClose={() => {}} onPin={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: /teste/i }));
      await screen.findByText(/Não foi possível verificar o checksum/i);
      expect(screen.getByRole('button', { name: /Continuar/i })).toBeDisabled();
    } finally {
      if (original) Object.defineProperty(globalThis, 'crypto', original);
    }
  });
});
