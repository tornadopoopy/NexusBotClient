# Nexus Bot Client — early branding branch

Nexus Bot Client is an independently installed desktop application based on [DiscordBotClient](https://github.com/aiko-chan-ai/DiscordBotClient) by aiko-chan-ai. It is **not** the Nexus Discord Canary mod.

## What's changed

- Windows package/application identity and display name use **Nexus Bot Client**, separate from the original DiscordBotClient app.
- The app's GitHub repository and packaging update destination point to [tornadopoopy/NexusBotClient](https://github.com/tornadopoopy/NexusBotClient).
- Automatic update checks are **off by default** until we publish and test our own releases. If users enable manual update checks, there may be no Nexus releases yet.
- The existing bot login, server/channel UI, and pinned Vencord integration remain upstream code.

## Building

Use **Node.js 24 or newer** and Git. From a clone (not a ZIP download):

```sh
npm run requirement
npm run typecheck
npm test
npm run build
```

The packaged Windows installer is produced under `dist/`. This change has not yet been build-tested. Do not install over existing applications until tested.

## Credits and license

This is a fork of [aiko-chan-ai/DiscordBotClient](https://github.com/aiko-chan-ai/DiscordBotClient), which itself integrates [Vencord](https://github.com/Vendicated/Vencord) and other credited projects. Preserve upstream notices and the GPL-3.0 license. Nexus Bot Client is an unofficial Discord client and is not endorsed by Discord.

Keep bot tokens private; never commit or share them in screenshots or repository files.
