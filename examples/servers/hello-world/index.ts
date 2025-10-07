#!/usr/bin/env node
// server.ts — Hello World MCP server with tools, prompts, resources, and elicitation
// Run locally over stdio so you can attach with MCP Inspector / Claude / VS Code.
//
// Install:  npm i @modelcontextprotocol/sdk zod
// Run:      npx -y tsx server.ts

import { z } from 'zod'
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

// Create the MCP server
const server = new McpServer({
  name: 'hello-mcp',
  version: '1.0.0',
})

/* -------------------------------------------------------
 *  RESOURCES
 * ----------------------------------------------------- */

// 1) Static resource at a fixed URI
server.registerResource(
  'welcome',
  'hello://welcome',
  {
    title: 'Welcome (static)',
    description: 'A static hello-world resource',
    // mimeType optional for text; clients infer from text field
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        text: '👋 Hello from a static MCP resource!',
      },
    ],
  }),
)

// 2) Dynamic resource using a ResourceTemplate
server.registerResource(
  'greeting',
  new ResourceTemplate('hello://{name}', { list: undefined }),
  {
    title: 'Greeting (dynamic)',
    description: 'Generates a greeting for any name provided in the URI',
  },
  async (uri, { name }) => ({
    contents: [
      {
        uri: uri.href,
        text: `Hello, ${name}! (from a dynamic resource template)`,
      },
    ],
  }),
)

/* -------------------------------------------------------
 *  PROMPTS
 * ----------------------------------------------------- */

// A simple prompt that produces a reusable message sequence.
// NOTE: `argsSchema` uses Zod to validate prompt arguments.

server.registerPrompt(
  'say-hello',
  {
    title: 'Say Hello',
    description: 'Produces a one-line friendly greeting.',
    argsSchema: { name: z.string().optional() },
  },
  ({ name }) => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Please greet ${name ?? 'World'} in a warm, concise sentence.`,
        },
      },
    ],
  }),
)

/* -------------------------------------------------------
 *  TOOLS  (with ELICITATION)
 * ----------------------------------------------------- */

// A tool that says hello. If the 'name' argument is missing,
// we use Elicitation to ask the user for it mid-call.
server.registerTool(
  'hello',
  {
    title: 'Hello Tool',
    description: 'Greets a person by name. If no name is provided, asks the user for one using elicitation.',
    inputSchema: {
      name: z.string().describe('Name to greet').optional(),
    },
    outputSchema: {
      greeting: z.string(),
    },
  },
  async ({ name }) => {
    let actualName = name

    // If no name provided, elicit it from the user via the client.
    if (!actualName) {
      try {
        // The TS SDK exposes the protocol's `elicitation/create` as `elicitInput`.
        // It takes a message and a restricted JSON Schema for the expected fields.
        const result = await server.server.elicitInput({
          message: 'Who should I greet?',
          requestedSchema: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                title: 'Name',
                description: 'Enter the name to greet',
                minLength: 1,
              },
            },
            required: ['name'],
          },
        })

        if (result.action !== 'accept' || !result.content?.name) {
          // The user declined or cancelled. Return a neutral message.
          return {
            content: [{ type: 'text', text: '❌ Greeting cancelled.' }],
          }
        }

        actualName = String(result.content.name)
      } catch {
        // If elicitation isn't supported by the client or fails, fall back.
        actualName = 'World'
      }
    }

    const output = { greeting: `Hello, ${actualName}!` }
    return {
      content: [{ type: 'text', text: JSON.stringify(output) }],
      structuredContent: output,
    }
  },
)

/* -------------------------------------------------------
 *  TRANSPORT (STDIO)
 * ----------------------------------------------------- */

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((err) => {
  console.error('Server error:', err)
  process.exit(1)
})
