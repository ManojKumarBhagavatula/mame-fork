<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Title metadata and media sources go through `src/services/metadata.ts` provider interfaces; UI never imports a provider directly. Why: a licensed provider must be swappable.
- Library state lives in `LibraryProvider` (`src/lib/library-store.tsx`): Cloud table when signed in, localStorage when signed out. Pure progress rules live in `src/lib/library-rules.ts` with tests. Why: one API for demo and synced modes.
- Playback quality decisions go through `selectRendition` in `src/lib/playback.ts`; low-end detection through `src/lib/device-profile.ts` (both tested). Why: one honest, testable quality policy for any future player.
