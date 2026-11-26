/** @vitest-environment jsdom */
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@livekit/components-react', () => ({
    LiveKitRoom: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    RoomAudioRenderer: () => null,
    useConnectionState: () => 'connected',
    useRoomContext: () => ({
        on: () => {},
        off: () => {},
        disconnect: () => {},
    }),
    useLocalParticipant: () => ({
        localParticipant: { setMicrophoneEnabled: () => {} },
        isMicrophoneEnabled: false,
    }),
}));

import { RymiProvider } from '../src';

describe('RymiProvider secret key guard', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it('throws when given a Rymi secret key as token', () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        try {
            expect(() =>
                render(
                    <RymiProvider serverUrl="wss://x" token="rymi_secret123">
                        <div />
                    </RymiProvider>
                )
            ).toThrow(/secret key/);
        } finally {
            consoleErrorSpy.mockRestore();
        }
    });

    it('renders without throwing for a JWT token', () => {
        expect(() =>
            render(
                <RymiProvider serverUrl="wss://x" token="eyJhbGciOi.jwt">
                    <div />
                </RymiProvider>
            )
        ).not.toThrow();
    });
});
