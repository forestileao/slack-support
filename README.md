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
