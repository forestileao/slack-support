# Build Desk

A small build history dashboard with a seeded time zone bug for the Slack support demo.

Run the app and tests with Node.js 20 or later. The demo uses the Node.js standard library.

```sh
node demo.mjs
```

Open [the build history](http://127.0.0.1:3000). Build `#42` finished at `21:42` UTC. The **Los Angeles** view still shows `21:42`. Select **UTC** and the displayed time stays the same. The Los Angeles view should show `14:42`.

Run the baseline test in a separate terminal.

```sh
node --test
```

## Factory configuration

The [Factory manifest](.superplane/main.yml) and its [automation YAMLs](.superplane/automations) come from the workspace configuration export. Connect Slack and GitHub in SuperPlane and select this repository in your Factory workspace. Before applying the bundle, replace the examples in the exported files with your workspace values.

| Example | Replace it with |
| --- | --- |
| `your-workspace` | The subdomain from your Slack workspace URL |
| `YOUR_SUPPORT_CHANNEL_ID` | Your Slack support channel ID |
| `YOUR_SLACK_BOT_ID` | The bot ID on messages posted by your Slack integration |
| `00000000-0000-4000-8000-000000000000` | The ID of a bearer-authenticated Factory webhook |

Use a demo workspace and review the plan before applying. The manifest declares the stages and automations for the line. Applying it can remove automations omitted from the manifest.

```sh
superplane workspaces plan --workspace YOUR_WORKSPACE_KEY -f .superplane/main.yml
superplane workspaces apply --workspace YOUR_WORKSPACE_KEY -f .superplane/main.yml
```

To export your workspace with a CLI that includes the workspace commands, run this from the repository root. The default output is `.superplane/main.yml` and its referenced files.

```sh
superplane workspaces export --workspace YOUR_WORKSPACE_KEY
```

### Connect the Slack mention relay

In a canvas, connect Slack **On Mention** for your support channel to an HTTP POST to the workspace webhook. Use a SuperPlane secret for the webhook bearer token. Send three JSON fields.

| Field | Value |
| --- | --- |
| `title` | A short task title such as `Investigate a Slack support thread` |
| `description` | The Slack mention text |
| `url` | The permalink to the original Slack thread |

The separate Slack canvas and workspace connections are outside this export. The [Slack mentions automation](.superplane/automations/slack-mentions.yaml) passes the permalink to `superplane.tasks.create` as `origin`. If the same thread already has an open task, the SDK returns it.

### Send the pull request back to Slack

[Send the PR to Slack](.superplane/automations/send-the-pr-to-slack.yaml) runs in **Verify** when the pull request updates. It reads the thread from the task origin or the `support-threads` artifact. The artifact contains a JSON array of objects with a `url` field. The automation saves a receipt after posting each pull request link.
