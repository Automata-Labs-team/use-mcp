# Hello World MCP Server

This example Model Context Protocol (MCP) server demonstrates every major protocol feature end-to-end. Use it as a reference implementation when you need to explore static and dynamic resources, prompts, tools with elicitation, and stdio transports.

- **Stack**: TypeScript + Bun + `@modelcontextprotocol/sdk`
- **Server identity**: `hello-mcp` v1.0.0 (see `index.ts`)

## Features

- **Static resource** – Exposes `hello://welcome` with a fixed text payload so clients can test basic `resources/read` flows.
- **Dynamic resource template** – Generates greetings for any `hello://{name}` URI, exercising `resources/list` and template parameter resolution.
- **Prompt registry** – Adds the `say-hello` prompt to showcase prompt metadata, optional arguments, and reusable message sequences.
- **Interactive tool with elicitation** – The `hello` tool validates input via Zod and, when the `name` argument is missing, uses MCP's `elicitation/create` flow to ask the user for it at runtime.
- **Stdio transport** – Runs over the standard `StdioServerTransport`, making it easy to connect from any MCP client that supports classic stdio messaging.

## Prerequisites

- [Bun](https://bun.com) ≥ 1.2.22 (supports `bun run` and `bun install`)
- Node.js-compatible MCP client (e.g. MCP Inspector, Claude Desktop, VS Code MCP extension) that can communicate over stdio and supports elicitation

Install dependencies:

```bash
bun install
```

## Running the server (locally)

```bash
bun run index.ts
```

The entry file (`index.ts`) boots the MCP server and listens over stdio, so you can attach any MCP-aware client via a local command configuration.

## Running the server (npx)

You can also run the server directly via `npx` without cloning the repo:

```bash
npx @automatalabs/hello-world-mcp
```

## Trying the features

1. **Connect your client** – Point it at the command above (e.g. `bun run index.ts`) with stdio transport.
2. **List resources** – You should see both the static `welcome` resource and the dynamic `greeting` template. Reading `hello://welcome` returns the static text, whereas `hello://Ada` synthesizes a personalized greeting.
3. **Invoke the prompt** – Call the `say-hello` prompt with or without the optional `name` argument to observe the generated message sequence.
4. **Run the tool** – Execute the `hello` tool. If you omit `name`, the server will trigger an elicitation request; provide a value to receive the structured greeting payload.

## Extending the example

- Add additional prompt argument schemas to see how validation errors surface in each client.
- Register more tools with nested schemas or structured outputs to experiment with richer responses.
- Swap transports (e.g. `StreamableHTTPServerTransport`) to compare capabilities when streaming support is needed.

## Troubleshooting

- **No elicitation prompt appears** – Your MCP client may not support the `elicitation/create` flow yet. The server falls back to greeting `"World"` in that case.
- **Need streaming support** – Switch to `StreamableHTTPServerTransport` in `index.ts` if your client supports streaming semantics.

Feel free to fork and iterate—this repository is meant to be a playground for learning the full MCP surface area.
