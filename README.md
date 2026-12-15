# Side Stage Festival

A tiny festival schedule with a seeded date bug for the Slack support demo.

Run the app and tests with Node.js 20 or later. The demo uses the Node.js standard library.

```sh
node demo.mjs
```

Open [the festival schedule](http://127.0.0.1:3000). The ticket says Saturday, July 17. The Los Angeles preview puts the show under Friday, July 16. Select **UTC** and it moves back to Saturday. The show should appear under Saturday in both previews.

Run the baseline test in a separate terminal.

```sh
node --test
```

## Send the pull request back to Slack

In Factory, connect GitHub and Slack. Create a custom automation in **Verify**. Set the trigger to run on pull request updates. Add a **JavaScript** step and copy [the script](factory/send-pr-to-slack.mjs) into it. Replace the example Slack workspace origin and channel ID with your own.

This step expects a Slack thread permalink as the task origin. The investigation can also save related thread permalinks in the `support-threads` Markdown artifact. Its body is a JSON array of objects with a `url` field. The script saves a receipt on the task after posting each pull request link.
