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

## Send the pull request back to Slack

In Factory, connect GitHub and Slack. Create a custom automation in **Verify**. Set the trigger to run on pull request updates. Add a **JavaScript** step and copy [the script](factory/send-pr-to-slack.mjs) into it. Replace the example Slack workspace origin and channel ID with your own.

This step expects a Slack thread permalink as the task origin. The investigation can also save related thread permalinks in the `support-threads` Markdown artifact. Its body is a JSON array of objects with a `url` field. The script saves a receipt on the task after posting each pull request link.
