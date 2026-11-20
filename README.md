# @rymi/react

React provider and hook for Rymi voice agents over WebRTC.

```bash
npm install @rymi/react
```

`react` and `react-dom` (18 or later) are peer dependencies.

## Quick start

Create a call with a `webrtc` participant ([`POST /v1/calls`](https://docs.rymi.live/api/calls)), then pass the participant's `access.url` and `access.token` to the provider:

```tsx
import { RymiProvider, useRymiAgent } from '@rymi/react';

function CallControls() {
  const { isConnected, toggleMic, disconnect, transcriptEntries } = useRymiAgent();
  return (
    <div>
      <p>{isConnected ? 'Connected' : 'Connecting…'}</p>
      <button onClick={toggleMic}>Mute or unmute</button>
      <button onClick={disconnect}>Hang up</button>
      <ul>{transcriptEntries.map((e) => <li key={e.id}>{e.role}: {e.text}</li>)}</ul>
    </div>
  );
}

export function VoiceCall({ url, token }: { url: string; token: string }) {
  return (
    <RymiProvider serverUrl={url} token={token}>
      <CallControls />
    </RymiProvider>
  );
}
```

## Two ways to connect

**Publishable key (recommended):** Call `POST /v1/calls` directly from the browser with a scoped [publishable key](https://docs.rymi.live/api/keys) (`sb_publishable_...`) and pass `participants[].access.url` and `participants[].access.token` to `RymiProvider`. Secret keys never go in browser code; the browser holds a publishable key.

**Backend proxy:** Alternatively, have your backend call `POST /v1/calls` with your secret key and pass the participant's `access.url` and `access.token` to `RymiProvider`. In both cases, `POST /v1/calls` returns `participants[].access`:

```bash
curl -X POST https://api.rymi.live/v1/calls \
  -H "Authorization: Bearer sb_publishable_..." \
  -H "Content-Type: application/json" \
  -d '{ "participants": [{ "transport": "webrtc", "identity": "browser" }] }'
```

```json
{
  "participants": [
    {
      "transport": "webrtc",
      "identity": "browser",
      "access": { "url": "wss://livekit.rymi.live", "token": "eyJ..." }
    }
  ]
}
```

## API

### `RymiProvider`

| Prop | Type | Default | Description |
|---|---|---|---|
| `serverUrl` | string | | The room URL from `participants[].access.url` |
| `token` | string | | The participant token from `participants[].access.token` |
| `connect` | boolean | `true` | Connect when the component mounts |
| `audio` | boolean | `true` | Ask for the microphone and publish it |
| `audioCaptureDefaults` | `AudioCaptureOptions` | echo cancellation, noise suppression, auto gain and voice isolation on | Microphone constraints, merged over the defaults. Pass `{ echoCancellation: false }` to opt out of echo cancellation |
| `children` | ReactNode | | Your UI |

### `useRymiAgent()`

| Field | Type | Description |
|---|---|---|
| `state` | `ConnectionState` | The room connection state. `ConnectionState` is re-exported from the package |
| `isConnected` | boolean | `true` once the connection is up |
| `isMicrophoneEnabled` | boolean | Whether the microphone is publishing |
| `toggleMic()` | `() => Promise<void>` | Mute or unmute the microphone |
| `disconnect()` | `() => void` | Leave the call |
| `transcriptEntries` | `LiveTranscriptEntry[]` | The live transcript, ready to render in order |
| `thinkingEntries` | `LiveThinkingEntry[]` | Short status lines the agent sends while it works |
| `toolActivity` | `LiveToolActivity \| null` | The tool the agent is running now (`tool`, `label`), cleared when it finishes |
| `callError` | `LiveCallError \| null` | The last call error (`code`, `message`) |
| `clearCallError()` | `() => void` | Dismiss the error |
| `clearLiveConversation()` | `() => void` | Reset the transcript, status lines, tool activity and error |

## Links

- Full reference: https://docs.rymi.live/api/sdk-react
- Quickstart: https://docs.rymi.live/guide/quickstart
- Node SDK for server-side calls: https://www.npmjs.com/package/@rymi/node
- Rymi: https://www.rymi.live
