<script lang="ts">
  // How the codebase data is collected and counted.
  import Section from "../../ui/Section.svelte";
  import { REPO } from "../../lib/site";

  const CODE = `${REPO}/tree/main/codebase`;
  const code =
    "rounded-sm bg-soft px-1 py-0.5 font-mono text-[12px] text-fg whitespace-nowrap";
</script>

<div class="max-w-3xl">
  <h1 class="text-3xl font-semibold tracking-tight">
    How the codebase study works
  </h1>
  <p class="mt-4 leading-relaxed text-muted">
    A script reads the Git repository of each open-source harness and counts its
    nonblank lines at every commit. It does not run the code, and it does not
    measure test coverage. The rules use file paths and file contents only, with
    no list per harness, so new code is classed the same way as old code.
    <a class="link" href={CODE}>See the script</a>.
  </p>
</div>

<div class="mt-10 text-sm leading-relaxed">
  <Section title="What is counted" description="Every commit, every file.">
    <ul class="list-disc space-y-2 pl-5 text-muted">
      <li>
        Every commit of the main branch, from the first one to today. A merged
        branch counts as one commit.
      </li>
      <li>
        <span class="text-fg">Lines</span> is every nonblank line of every text
        file. <span class="text-fg">Source</span> and
        <span class="text-fg">Tests</span> are code only.
      </li>
      <li>
        <span class="text-fg">Changes</span> count code only, and not a file that
        a commit moves without editing it.
      </li>
      <li>
        <span class="text-fg">Per week</span> is the mean number of commits per
        week over the last 12 weeks. <span class="text-fg">Age</span> is the days
        since the first commit.
      </li>
      <li>
        A file <span class="text-fg">over 1k lines</span> has more than 1,000 nonblank
        lines.
      </li>
    </ul>
  </Section>

  <Section
    title="How a line is classed"
    description="The first rule that matches wins."
  >
    <dl class="grid gap-x-6 gap-y-4 sm:grid-cols-[10rem_1fr]">
      <dt class="font-medium">Generated</dt>
      <dd class="text-muted">
        Files that the repository marks as generated or vendored in its
        <code class={code}>.gitattributes</code>. Files in folders such as
        <code class={code}>vendor</code> and
        <code class={code}>node_modules</code>, lock files and minified files.
        Files whose opening comment says that they are generated or not to be
        edited. Code files of 200 lines or more where 80% of the lines are only
        numbers and strings: data tables.
      </dd>
      <dt class="font-medium">Fixtures</dt>
      <dd class="text-muted">
        Files in <code class={code}>fixtures</code>,
        <code class={code}>snapshots</code> or
        <code class={code}>testdata</code>, snapshot files, and files that are
        not code in a test folder.
      </dd>
      <dt class="font-medium">Docs</dt>
      <dd class="text-muted">
        Markdown, files in a <code class={code}>docs</code> folder, and files that
        the repository marks as documentation.
      </dd>
      <dt class="font-medium">Tests</dt>
      <dd class="text-muted">
        Code files with the word <code class={code}>test</code>,
        <code class={code}>tests</code> or <code class={code}>e2e</code> in a
        folder or file name, such as <code class={code}>tests/</code>,
        <code class={code}>*.test.ts</code> or
        <code class={code}>test_*.py</code>. Also
        <code class={code}>*.spec.ts</code>
        files, and tests inside source files: Rust items marked
        <code class={code}>#[test]</code>
        or
        <code class={code}>#[cfg(test)]</code> and Zig
        <code class={code}>test</code> blocks.
      </dd>
      <dt class="font-medium">Comments</dt>
      <dd class="text-muted">
        Lines inside comments, found with a parser for Rust, TypeScript,
        JavaScript, Python, Go, Lua, Shell, C and Zig.
      </dd>
      <dt class="font-medium">Source</dt>
      <dd class="text-muted">The other lines of code files.</dd>
      <dt class="font-medium">Other</dt>
      <dd class="text-muted">
        Every other text file, such as configuration and schemas.
      </dd>
    </dl>
  </Section>

  <Section
    title="Line age"
    description="How long ago the lines that remain were last changed."
  >
    <p class="text-muted">
      <code class={code}>git blame</code> runs on the last commit before each month
      starts, and on the newest commit. Each line gets the age of the commit that
      last changed it: under 7 days, 7 to 29, 30 to 89, 90 to 364, or a year and more.
    </p>
  </Section>

  <Section title="How it runs" description="Every Monday, on GitHub.">
    <ul class="list-disc space-y-2 pl-5 text-muted">
      <li>
        A GitHub workflow runs every Monday at 03:00 UTC, one job per harness.
        It reads only the commits that are new since the last run.
      </li>
      <li>
        New data replaces the old only if it passes checks. For example, the
        last commit of the old data must still be on the branch, and past days
        must not change.
      </li>
      <li>
        If collection fails for a harness, the previous data stays in place, and
        the run reports the failure.
      </li>
      <li>
        Register the harness in <code class={code}>harnesses/</code>, then add
        its ID and branch through a file in
        <code class={code}>codebase/harnesses/</code>.
      </li>
    </ul>
  </Section>
</div>
