import sp, { SuperPlaneError } from "@superplane/sdk";

const slackOrigin = "https://YOUR-WORKSPACE.slack.com";
const channel = "YOUR_SUPPORT_CHANNEL_ID";

function threadFromUrl(value) {
  if (!URL.canParse(value)) return undefined;
  const url = new URL(value);
  if (url.origin !== slackOrigin) return undefined;

  const [section, channelId, permalink, extra] = url.pathname.slice(1).split("/");
  if (section !== "archives" || channelId !== channel || extra !== undefined) return undefined;

  const match = /^p(\d+)(\d{6})$/.exec(permalink);
  if (!match) return undefined;

  return { url: url.origin + url.pathname, threadTs: `${match[1]}.${match[2]}` };
}

async function getArtifact(key) {
  try {
    return await sp.artifacts.get({ key });
  } catch (error) {
    if (error instanceof SuperPlaneError && error.code === "not_found") return undefined;
    throw error;
  }
}

const task = await sp.tasks.getCurrent();
const originalThread = threadFromUrl(task?.origin?.url);

if (originalThread) {
  const recorded = await getArtifact("support-threads");
  const threads = recorded
    ? JSON.parse(recorded.body).map(({ url }) => threadFromUrl(url)).filter(Boolean)
    : [originalThread];
  const { pull_requests } = await sp.pullRequests.list();

  for (const pr of pull_requests.filter(({ state }) => state === "open")) {
    for (const thread of threads) {
      const key = `slack-pr-${pr.id}-${thread.threadTs}`;
      if (await getArtifact(key)) continue;

      const reply = await sp.slack.sendThreadReply({
        channel,
        threadTs: thread.threadTs,
        text: `A fix is ready for review. <${pr.url}|View pull request>`,
      });
      await sp.artifacts.add({
        key,
        type: "markdown",
        title: "Slack PR notification",
        body: `${thread.url}\n${reply.ts}`,
      });
    }
  }
}
