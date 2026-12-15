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

## Create a task from a Slack mention

Connect Slack and GitHub to your SuperPlane organization. Select this repository in your Factory workspace. Create a bearer-authenticated workspace webhook and put its ID in [the Slack mentions automation](factory/create-slack-task.yaml). Add that automation to **Backlog**.

In a canvas, connect Slack **On Mention** for your support channel to an HTTP POST to the workspace webhook. Use a SuperPlane secret for the webhook bearer token. Send three JSON fields.

| Field | Value |
| --- | --- |
| `title` | A short task title such as `Investigate a Slack support thread` |
| `description` | The Slack mention text |
| `url` | The permalink to the original Slack thread |

The JavaScript step passes the permalink to `superplane.tasks.create` as `origin`. If the same thread already has an open task, the SDK returns it.

## Send the pull request back to Slack

In Factory, connect GitHub and Slack. Create a custom automation in **Verify**. Set the trigger to run on pull request updates. Add a **JavaScript** step and copy [the script](factory/send-pr-to-slack.mjs) into it. Replace the example Slack workspace origin and channel ID with your own.

This step expects a Slack thread permalink as the task origin. The investigation can also save related thread permalinks in the `support-threads` Markdown artifact. Its body is a JSON array of objects with a `url` field. The script saves a receipt on the task after posting each pull request link.
