import sp from "@superplane/sdk";

const slackOrigin = "https://YOUR-WORKSPACE.slack.com";
const channel = "YOUR_SUPPORT_CHANNEL_ID";

const task = await sp.tasks.getCurrent();
const originalThread = parseSlackThread(task?.origin?.url);
if (originalThread) await sendOpenPullRequests(originalThread);

async function sendOpenPullRequests(originalThread) {
  const { pull_requests: pullRequests } = await sp.pullRequests.list();
  const openPullRequests = pullRequests.filter(({ state }) => state === "open");
  if (openPullRequests.length === 0) return;

  const { artifacts } = await sp.artifacts.list({ type: "markdown" });
  const savedKeys = new Set(artifacts.map(({ key }) => key));
  const threads = savedKeys.has("support-threads") ? await loadReportThreads() : [originalThread];

  for (const pr of openPullRequests) {
    for (const thread of threads) {
      const receiptKey = `slack-pr-${pr.id}-${thread.threadTs}`;
      if (savedKeys.has(receiptKey)) continue;

      const reply = await sp.slack.sendThreadReply({
        channel,
        threadTs: thread.threadTs,
        text: `A fix is ready for review. <${pr.url}|View pull request>`,
      });
      await sp.artifacts.add({
        key: receiptKey,
        type: "markdown",
        title: "Slack PR notification",
        body: `${thread.url}\n${reply.ts}`,
      });
      savedKeys.add(receiptKey);
    }
  }
}

async function loadReportThreads() {
  const { body } = await sp.artifacts.get({ key: "support-threads" });
  return JSON.parse(body).map(({ url }) => parseSlackThread(url)).filter(Boolean);
}

function parseSlackThread(permalink) {
  if (!URL.canParse(permalink)) return undefined;
  const url = new URL(permalink);
  if (url.origin !== slackOrigin) return undefined;

  const path = /^\/archives\/([^/]+)\/p(\d+)(\d{6})$/;
  const match = path.exec(url.pathname);
  if (!match || match[1] !== channel) return undefined;

  const [, , seconds, microseconds] = match;
  return { url: url.origin + url.pathname, threadTs: `${seconds}.${microseconds}` };
}
