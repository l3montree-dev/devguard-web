# Changelog

All notable frontend changes to DevGuard Web are documented here.

For API and backend changes see the [DevGuard CHANGELOG](https://github.com/l3montree-dev/devguard/blob/main/CHANGELOG.md).

## [v1.22.0] — 2026-12-29

Upgrade the API and DevGuard Web together: the overviews and the impact search do not work with an API v1.21. See the [DevGuard CHANGELOG](https://github.com/l3montree-dev/devguard/blob/main/CHANGELOG.md)

### Added

- **Search and sorting for the artifact table** — search the artifacts on the overviews by name and sort them by open critical, known exploited, fixable and quick fix vulnerabilities
- **Unique vulnerability counts** — the overviews can count the same CVE in the same package once instead of once per artifact. Switch between "Per artifact" and "Unique" above the severity cards
- **Error page for login and account errors** — shows what went wrong, with technical details to copy into an issue

### Changed

- **Browse by group and repository** — artifacts, known exploited vulnerabilities, malicious packages and impact search results on the overviews are shown as a tree of groups, repositories, branches and tags
- **"Needs attention" comes first** — the section moved to the top of the overviews
- **VEX sources browser** — shows 40 instead of 10 entries per page

### Fixed

- **Icon URLs in the account linking message** — the login page only shows the name of the SSO provider when linking an account, no longer the URLs of its icons (thanks @whoamaiii)
- **Column widths on the dependency risks page** — selecting vulnerabilities no longer changes the column widths of the table

---

## [v1.21.2] — 2026-12-28

### Fixed

- **Endless redirect on the login page** — users who had visited the login page before the upgrade to v1.21.0 could get stuck in a redirect loop, because their browser still sent an outdated login cookie. Outdated cookies are now removed automatically, so nobody has to clear them by hand

---

## [v1.21.1] — 2026-12-28

### Fixed

- **Deeply nested groups in the header** — the header shows the top-level group and at most two subgroups, so long paths no longer overflow. The levels in between are collapsed to "..." and listed on hover (thanks @Aarpit688)

---

## [v1.21.0] — 2026-12-23

### Added

- **Teams** — create teams in the organization settings and give all members access to a group or repository at once with "Add Team"
- **Pending invitations** — invited people can be added to groups and repositories before they accept. Their invitation link can be copied again until it expires
- **Label overview** — the organization and repository overviews are now dashboards for artifacts with selected labels, and groups have a new Overview page. They show open vulnerabilities, remediation times, known exploited vulnerabilities, malicious packages and outdated artifacts
- **Impact search** — search for a CVE or package on the overviews to see which artifacts are affected and who to contact
- **Labels on artifacts** — labels (preview in v1.20.1) can be attached to artifacts, by hand or automatically with a CEL rule
- **Contact** — set a contact for organizations, groups and repositories. Groups and repositories inherit it, and the most specific one wins
- **Compliance frameworks and components** — activate BSI catalogs (e.g. Grundschutz++) and default components, or upload your own OSCAL documents. They apply to the level where they were activated and everything below
- **VEX sources browser** — the Sources tab of the VEX rules page shows upstream URLs, uploaded documents and VEX datasets (e.g. Rancher, Node.js, Aqua Security). Browse their rules, apply single ones or delete uploaded documents. Most datasets require a connection to the exploitability exchange, see the [DevGuard CHANGELOG](https://github.com/l3montree-dev/devguard/blob/main/CHANGELOG.md)
- **Accept several VEX rule recommendations at once** — select single recommendations or whole packages
- **"Enrichment" result for VEX rules** — upstream VEX statements with the status "affected" add context to a vulnerability without changing its state
- **Outgoing webhooks for repositories** — like organizations and groups already had
- **Whole-repository VEX URL** — one public VEX (CSAF) URL covers all branches, tags and artifacts of a repository
- **Branch and tag retention** — the retention policy (preview in v1.19.1) has its own settings page with a preview and new presets, e.g. "Latest tag of each major version"
- **Background job status** — the repository header shows running background jobs and offers a reload when they are done
- **Email verification status** — `EMAIL_VERIFICATION_ENABLED=true` shows a banner to users with an unverified email address (Helm: `kratos.verificationAfterSignUp.required`)
- **Proof-of-work challenge (ALTCHA)** — `ALTCHA_HMAC_SECRET` enables an [ALTCHA](https://altcha.org) challenge on login, registration, recovery and verification (Helm: `web.altcha.enabled`)
- **Theme hooks on the login page** — custom themes (`THEME_CSS_URL`) can target elements by their `theme-id` attribute
- **Repository ID** — shown in the general repository settings

### Changed

- **Breaking: GitHub App installation uses OAuth** — self-hosted GitHub Apps need `Request user authorization (OAuth) during installation` enabled, and the API needs `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. Without these, connecting an installation fails. See the [DevGuard CHANGELOG](https://github.com/l3montree-dev/devguard/blob/main/CHANGELOG.md)
- **Reporting range is a CEL rule** — a CEL rule replaces the CVSS and risk sliders for automatic ticket creation. Existing thresholds are converted
- **Automatic VEX rule recommendations (Experimental)** — a slider sets the minimum confidence for applying recommendations automatically. Uploaded VEX documents and upstream VEX URLs are now included
- **Tables grouped by package** — dependency risks, VEX rules and recommendations share one table. Selecting a package selects all of its vulnerabilities
- **Compliance postures per control** — each posture is one control and lists every framework that contains it. The OSCAL export covers one framework at a time
- **Repository setup** — the repository provider is chosen in the onboarding instead of the create dialog. Auto Setup requires a GitLab integration
- **SSO buttons** — built-in provider icons were removed. Add icons to the provider label in Ory Kratos as markdown images, e.g. `![](https://example.com/light.svg) ![](https://example.com/dark.svg) GitLab`
- **PDF report** — the download moved from the repository overview to the dependency risks page
- **Create ticket** — creates the ticket right away without a dialog
- **Integrations** — deleting a GitLab, Jira or Redmine integration asks for confirmation
- **Dependency proxy** — new configurations start empty instead of with a commented placeholder
- **Design and performance** — new login animation, a more readable risk history chart and faster dashboards

### Removed

- **Breaking: Package Search** — use the impact search instead
- **Breaking: Paranoid mode** — turn off the automatic application of VEX rule recommendations instead. This is done for repositories that had paranoid mode enabled. Disabled VEX rules are deleted during the upgrade
- **Old repository overview** — including the cards for vulnerable components, licenses, affected branches and tags, and the activity stream
- **Mapped controls** — no longer shown on compliance postures
- **External SBOM URL in the GitLab setup** — set SBOM URLs in the artifact dialog instead

### Fixed

- **VEX uploads** — a new upload no longer replaces an earlier one with a different file name
- **GitHub Actions snippet** — the generated workflow grants the `id-token: write` permission (thanks @itrich)
- **Members** — the invite buttons stay disabled until someone is selected, the table updates after an invitation, and inherited roles are read-only
- **Repository list** — reloads after an integration is added or deleted
- **Forms** — checkbox validation messages are shown on login and registration, and sliders highlight the correct side
- **Read-only CEL rules** — the text can be selected and copied
- **Styling** — fixed long names in the header, organization icons, label badges, password fields in dark mode and the spacing of GitHub App installations (thanks @nn3s)

---

## [v1.20.3] — 2026-12-04

### Added

- **Export organizations, groups and repositories** — the danger zone of the organization, group and repository settings has a new export button that downloads the organization, group or repository with all of its data as an archive that can be imported into another DevGuard instance. Only owners can export an organization. Importing an archive is only available through the `devguard-cli` for now
- **Dependency proxy cache notice** — the dependency proxy settings note that saved changes may take up to 5 minutes to apply

### Fixed

- **Access token confirmation** — the confirmation dialog for generating a token names the scope the token is created for (organization, project or repository) instead of always saying "personal access token" (thanks @sniwas)
- **Container yard animation** — an error in the 3D container yard scene no longer crashes the page

---

## [v1.20.2] — 2026-12-01

### Added

- **Additional CSP origins** — the new `CSP_ALLOW_SRC` environment variable takes a comma-separated list of origins (e.g. `https://cdn.example.com,https://*.example.com`) that are added to every directive of the Content-Security-Policy header. Hosts without a scheme default to `https://`. In the Helm chart, set it with `web.cspAllowSrc`

---

## [v1.20.1] — 2026-11-27

### Added

- **Labels (Preview)** — organizations, projects and repositories have a new labels settings page to create labels with a name, color and optional description. Labels are inherited from the parent organization and project and can only be deleted where they were created (will be further announced in an upcoming release)

### Fixed

- **Collapsed events in the risk assessment feed** — grouped events are aligned left, the count badge no longer wraps and the dotted timeline line is drawn correctly (thanks @Zayed2006)

---

## [v1.20.0] — 2026-11-25

### Added

- **Secrets** — organizations, projects and repositories have a new secrets settings page. Values are stored encrypted and cannot be viewed after saving; secrets of the parent organization and project are inherited. Reference a secret as `$name` in the dependency proxy configuration, which lists the secrets available to it
- **Multiple npm registries in the dependency proxy** — `registries.npm` accepts a list of registries, each with optional `scopes`, so scoped packages can be loaded from private registries. The entry without scopes is the fallback for all other packages
- **Upstream registry authentication** — npm and Maven registries in the dependency proxy accept an `auth` block (`token` or `basic-auth`) that references secrets
- **Redmine integration** — connect Redmine as an issue tracker, including setup in the provider guide, detection of the parent project and a configurable issue priority. Redmine shows a notice that webhooks are not supported (thanks @Xenira)
- **Public key of access tokens** — asymmetric access tokens show their public key with a copy button
- **Show/hide toggle for secret values** — the secret value field has an eye button to reveal the input

### Changed

- **Integration dialogs unified** — GitLab, Jira and Redmine share one integration dialog, and the code and dependency risk pages share one "create ticket" button
- **Report upload form unified** — the onboarding and the "identify risks" dialog use the same report upload form (thanks @nicksan222)
- **Integration combobox** — provider icons were removed from the combobox
- **Password fields** — password fields look like regular inputs and now show a focus ring

### Fixed

- **Quickfix count** — the number of fixable vulnerabilities now matches the overview
- **Return to the current page after login** — login links in the navigation, error pages, the not-found page and the invitation page bring you back to where you were (thanks @Zayed2006)
- **CEL linter** — VEX rules and the retention policy editor flag unknown properties (with a "Did you mean …?" hint for wrong casing) and suggest string methods such as `contains` and `startsWith`
- **OAuth2 error page** — fixed the double encoding of the organization slug
- **Redmine ticket button** — the create ticket button works for Redmine
- **Community driven badge** — fixed the styling of the badge

---

## [v1.19.1] — 2026-11-20

### Added

- **Asset version retention policy (Preview)** — new settings page to configure the retention policy of asset versions (will be further announced in the upcoming release)
- **"See all" link on project rows** — project rows now link to the full list
- **Withdrawn CVE notice** — the dependency risk page shows a warning with the withdrawal date when a CVE has been withdrawn

### Changed

- **Access token section** — improved the access token management UI, backed by a new reusable select card component
- **Update dialog** — the update-available dialog now takes the self-hosted check into account
- **SBOM root component option removed** — removed `keepOriginalSBOMRootComponent` from the asset vulnerability management form and the CEL linter
- **Dependency updates** — applied `npm audit fix` and refreshed the Nix npm-packages hash

### Fixed

- **Settings navigation** — fixed the highlighting of the active nav item in the settings layout
- **Risk history date** — corrected the date shown in the risk history

---

## [v1.19.0] — 2026-11-17

### Added

- **VEX rule recommendations per branch** — recommended VEX rules are now suggested per branch, and the page refreshes after a rule is created from a recommendation
- **Weaknesses in CEL rules** — weaknesses (CWEs) are exposed to CEL rules and shown on the dependency risk page, with linter and playground support
- **Artifact events in the event stream** — `detectedInArtifact` and `fixedInArtifact` events are shown in the event stream, and license risk events are now transformed correctly
- **Dependency proxy in the project menu** — the dependency proxy is now reachable from the project menu
- **Hover navigation** — the navigation bar dropdowns open on hover

### Changed

- **CEL rules UI/UX redesigned** — new design for creating and editing CEL rules
- **Affected branches tags** — the listing shows the latest minor version tags and has clearer wording
- **Settings renamed** — settings pages and titles were renamed on all levels, along with small menu renamings
- **Wording** — adjusted the wording of the onboarding and both CI/CD workflows
- **Date picker** — weeks start on Monday and the picker keeps a fixed height
- **Risk assessment dropdown** — it now looks more clearly like a button, and comments in the risk handling rows were reworked
- **Release pages removed** — the release pages, release dialog and related hooks and services were removed
- **Dependency updates** — updated Next.js to 16.4.6; refreshed the Nix package hashes
- **Cleanup** — removed unused code and regenerated the API client

### Fixed

- **Quickfix badge** — the quickfix badge is now invisible for fixed vulnerabilities
- **Risk assessment name** — the display name is now set to the id
- **SBOM upload errors** — a readable reason is shown when an SBOM upload fails (thanks @magndotcc)

---

## [v1.18.0] — 2026-11-05

### Added

- **Alpine proxy settings** — the dependency proxy settings now include Alpine (apk) configuration
- **CEL expressions for the dependency proxy** — the dependency proxy settings support the new CEL rule expressions. The previous custom code editor was removed
- **Debian proxy keyring example** — the dependency proxy settings show an example for using a custom Debian registry keyring
- **Enterprise teaser** — self-hosted instances see an enterprise teaser in the footer and the help dropdown
- **N/A risk assessment** — the risk assessment and the severity chart now show a "not applicable" state

### Changed

- **Debian proxy settings reworked**
- **Visibility settings** — the public/private setting in the organization, group and asset danger zones got a tooltip and clearer descriptions, and groups and assets show a visibility icon in the group list
- **Access token wording** — adjusted the wording in the token settings
- **Component cleanup** — removed the unused `Main` component (merged into `Page`), unused `Page` props and dead compliance page props; removed the unused `purl` dependency
- **Dependency updates** — dependencies were updated (including Next.js 16.4.2) and `npm audit` fixes were applied; the Nix package hashes were refreshed

### Fixed

- **Danger zones** — fixed the danger zone settings for organizations, groups and subgroups
- **Overview top 5** — the asset version overview now shows the correct top 5
- **Artifact selector** — fixed the artifact selector on the artifacts page
- **Hydration** — `useLocalStorage` is now hydration safe

---

## [v1.17.2] — 2026-10-28

### Changed

- **Release workflow** — the build workflow now requests the `id-token: write` permission so the provenance and manifest jobs can obtain an OIDC token for signing the SLSA build provenance

---

## [v1.17.1] — 2026-10-27

### Changed

- **Release workflow** — the GitHub release action was updated to `softprops/action-gh-release` v3.0.3

### Fixed

- **Affected branches/tags links** — links in the affected branches and tags overview now use the ref slug instead of the ref name, so refs with special characters (e.g. `feature/foo`) open the correct page

---

## [v1.17.0] — 2026-10-26

### Added

- **Self-hosted GitHub integration** — GitHub Enterprise / self-hosted GitHub instances can now be connected as an integration
- **Own registries for the dependency proxy** — the dependency proxy settings allow configuring your own registry URLs
- **Update dialog** — a "please update" dialog informs you when a newer DevGuard version is available. The latest version is fetched from the DevGuard API only and cached server-side
- **Assets with SBOM on the instance dashboard** — the instance dashboard shows the number of assets that have an SBOM
- **Jira integrations in provider setup** — Jira integrations can be viewed and deleted in the provider setup
- **Links to integrations and parent settings** — the connect-to-repository section links to the integrations page, and restricted visibility links to the parent settings

### Changed

- **Vulnerability auto-reopen and license refresh removed** — the automatic reopening of vulnerabilities and the license refresh were removed, along with the related e2e tests (those are now handled by vexrules)
- **React context cleanup**
- **Sentry v11** — migrated Sentry to v11
- **Generated API client** — re-synced the generated API types, and the generated types are now used for vulnerability types
- **Dependency updates** — all dependencies, Node.js and the Playwright image were updated; `react-hook-form` is pinned

### Fixed

- **Broken event links** — event links now point to the correct pages (advisory, dependency risks, code risks and compliance postures)
- **Silent 404 loading state** — code risks check for errors before loading instead of showing a skeleton forever
- **GitHub pipeline snippets** — working GitHub pipeline snippets are generated for all scan options
- **Branch/tag selector** — the selected state is now derived from the ref
- **Existing personal access tokens** — existing PATs are visible again
- **Name length** — input names are limited to 256 characters

---

## [v1.16.2] — 2026-10-12

### Added

- **Getting started steps** — creating the organization, the first group and the first repository now happens in one step-by-step onboarding flow with a short explanation and docs links for each step
- **Repository onboarding** — new repositories show a new guided setup: choose GitHub Actions or GitLab CI/CD, select the scans, add the DevGuard token, copy the generated pipeline, connect the issue tracker and add the webhook. Next to it you can upload an existing CycloneDX SBOM, SARIF report or VEX document (the file type is detected automatically) or pick another setup (CLI, API, Kubernetes integration)
- **Ticket sync setup from settings** — the reporting range in the vulnerability management settings has a "Set up ticket sync" button that opens the ticket integration guide

### Changed

- **Settings split into sub-pages** — organization, group, repository and user settings now have a sidebar with separate pages (e.g. members, access tokens, webhooks, configuration files, dependency proxy, logs, danger zone) instead of one long page. Members and repository settings are hidden for repositories synced from an external provider
- **Removed the lanyard** — the 3D lanyard on the organization setup page and the group structure flowchart next to the create forms were removed, along with their dependencies
- **DevGuard token card** — the token name can be copied with one click and the token field shows a "Generate token" button instead of a placeholder token
- **Next.js updated to 16.3.8** — bumped the `next` dependency and refreshed the accompanying patch-package patch
- **Generated API client** — re-synced the generated API types with the backend
- **Dependency updates**

### Fixed

- **Creating a repository without a provider** — selecting "None" as repository provider no longer fails, since the empty value is not sent to the API anymore
- **Settings navigation highlight** — the "Settings" entry in the main navigation stays highlighted on all settings sub-pages
- **Dependency search rows** — result rows in the organization and group dependency search are now valid table rows instead of links wrapped around table cells
- **Risk scanner dialog** — selecting a scanner no longer cancels the slide transition, and the back button is only shown when there is a previous slide
- **Copy button on empty inputs** — copyable inputs no longer show a copy button while they have no value

---

## [v1.16.1] — 2026-10-09

### Changed

- **Generated API types check** — CI now type-checks the generated API types instead of diffing them against the committed files

### Fixed

- **Long names in project view** — long project names in the project view title and description are now cut off after 65 characters

---

## [v1.16.0] — 2026-10-06

### Added

- **Maven, PHP (Composer) and Debian dependency proxy** — the dependency proxy settings now show the proxy URLs and setup instructions for Maven (`settings.xml` mirror), Composer (`composer.json` repository) and Debian (`debian.sources`), including warnings about the cases that bypass the proxy
- **Config examples for all proxy ecosystems** — npm (`.npmrc`, CLI, Yarn Berry), Go (`GOPROXY`, `go env -w`) and PyPI (`pip.conf`, uv) now come with config examples and warnings as well
- **Artifact link icon** — artifact table entries show a link icon

### Changed

- **Removed the dependency graph page** — only the path view in the dependency dialog is kept
- **Removed the old compliance pages** — deleted the legacy `/compliance` routes and pages, along with the components and dead code only they used
- **Consistent titles** — remaining page titles follow one style
- **Dependency updates**

### Fixed

- **Empty state provider** — adjusted the provider so a genuinely empty state is shown correctly
- **Page titles** — most pages now have a working title tag

---

## [v1.15.1] — 2026-10-01

### Changed

- **Next.js updated to 16.3.6** — bumped the `next` dependency and refreshed the accompanying patch-package patch to match

---

## [v1.15.0] — 2026-09-30

### Added

- **Instance logs / error log storage** — added log tables (organization, project, and asset level) with a detailed logs page, GitHub report button, log-level badges, and permalink redirects for log rows; added an instance logs view to the admin page
- **Org-wide dependency search** — added a page to search dependencies across an entire organization
### Fixed

- **VEX source URL overflow** — long VEX source URLs are now horizontally scrollable instead of being truncated
- **Risk history incomplete days** — risk history now includes today and skips incomplete days; adjusted risk history calculation and copy for newly created assets
- **Config file content type** — config files are now sent as a raw `text/plain` body instead of JSON
- **Dependency search** — corrected the loading state, empty state, and asset version link at the project level
- **`raw_risk_assessment` naming issue** — fixed an incorrect field reference
- **Distribution trend history** — fixed an issue with the distribution trend history calculation

### Changed

- **Removed bulk vulnerability reopen** — the bulk "reopen" action for dependency risks was removed
- **Removed content tree** — dropped the legacy content tree in favor of permalink redirects for artifacts, including support for deep links
- **Generated API client** — re-synced generated API types multiple times to stay in sync with the backend
- **Dependency search column defs** — hoisted dependency search column definitions to module scope
- **Dependency updates**

---

## [v1.14.1] — 2026-09-18

### Fixed

- **Dependency search version column** — the version column now uses its own unique column id instead of reusing the dependency PURL id
- **E2E toast interference** — added a `clearToasts` helper for specs that keep toasts visible for screenshots, so the org/group creation toast no longer covers the settings nav item

### Changed

- **Vulnerability event data** — event messages are now taken from the API's `justification` field instead of being reconstructed client-side from arbitrary event JSON; the local `EventArbitraryJsonData` and `RiskCalculationReport` types and the `eventMessages` helper were dropped
- **Generated API client** — re-synced the generated types and added an `API Client` CI job that runs `make api-client-check` on `main` to keep them consistent
- **Dependency updates**

---

## [v1.14.0] — 2026-09-17

### Added

- **Dependency proxy menu item** — added a menu entry for the dependency proxy, linking to the correct URL
- **CVE dropdown in VEX rule modal** — the VEX rule modal now shows a dropdown with a copyable CVE ID and description

### Fixed

- **Dynamic header select** — fixed a double-rendering issue in the dynamic header select
- **Git star icon** — fixed the star icon rendering on Git-related pages
- **Toast alignment** — fixed non-appearing toasts on multiple pages and aligned toast positioning; added a shared helper for input alignment and validation to reduce redundancy
- **Nested project tree on search** — the org projects tree now keeps its nested structure when a search is active
- **CEL linter multiline validation** — CEL expressions are now validated as a whole document instead of line-by-line
- **Compliance posture comments** — aligned the compliance posture comment section styling with other pages

### Changed

- **Settings menu design** — removed hardcoded colors and recreated the settings menu design using Tailwind classes; adjusted the settings menu underline

---

## [v1.13.2] — 2026-09-08

### Added

- **Predefined CEL expression for path-explosion dependency vulns** — VEX rules now offer a ready-made CEL expression for the path-explosion dependency vulnerability case
- **CVSS badge on dependency graph** — the dependency graph now shows a CVSS badge per node
- **Playwright screenshot coverage** — added an end-to-end test that captures documentation screenshots of the artifact external sources page

### Fixed

- **Registration/login card spacing** — fixed spacing issues on the Ory registration and login cards
- **Headline sizing** — adjusted an oversized headline
- **Asset overview empty states** — added an empty-state placeholder for cards on the asset overview, and for the VEX recommendations table
- **Onboarding back buttons** — back buttons are now optional via a new onboarding prop
- **Disabled buttons** — all disabled buttons now consistently show a `cursor-not-allowed` cursor
- **VEX rule path locking** — the path to a component is no longer incorrectly locked when a VEX rule applies
- **Risk history distribution diagram** — fixed rendering/alignment issues
- **Card alignment** — reworked layout for better alignment between related cards
- **Group/repo settings focus** — autofocus restored for group and repo fields; removed the redundant general settings section
- **Branch/tag sorting** — branches and tags are now sorted alphanumerically before rendering
- **Org name truncation** — long organization names are now truncated in the dropdown
- **Control ID path decoding** — fixed handling of special control ID names (e.g. containing `+`) that require path decoding
- **Dependency table tooltip** — removed a duplicated tooltip content on the dependency table
- **Nix build hash** — fixed an incorrect Nix SHA

### Changed

- **API client migration** — API access now goes through the generated client; hand-written API types were dropped and zero-warning lint is enforced
- **Code-risks and license-risk pages** — aligned styling across code-risks, license-risk, and dependency-risks pages and their states
- **E2E test sharding** — introduced sharding for the end-to-end test suite (now running across 12 shards) to speed up CI, with a first pass at Firefox coverage
- **Dependency update** — bumped `fast-uri`
- **Lint and state-effect fixes** — resolved lint warnings and `set state in effect` errors surfaced by the stricter lint config

---

## [v1.13.1] — 2026-08-31

### Added

- **VEX rule recommendations on dependency risks** — the dependency risks page now surfaces VEX rule recommendations, with a "Fixable" badge (replacing the quickfix wrench icon) and filters for direct/component-fixed status
- **VEX rules table** — the VEX rule recommendations and upstream VEX sources tables gained filtering, sorting, search, and pagination
- **Per-branch CVE rainbow** — every branch now shows its own CVE rainbow badge (moved from the branch selector to the branches page) for a clearer overview of which branches are unsecured
- **Affected branches/tags on asset overview** — the asset overview page now shows cards listing affected branches and tags
- **API version in footer** — the footer now shows the API version and was unified across pages; added a notice for the initial vulndb import

### Fixed

- **Manage artifacts** — fixed issues with the manage-artifacts flow
- **Organization overview** — fixed edge cases in the org overview, including exposure metric borders and filtering by type
- **Instance base URL** — the correct base URL is now fetched and displayed, sourced server-side via a new `useInstanceInfo`/`useConfig` hook instead of being derived client-side
- **Table alignment** — asset/branch tables were aligned and a CVSS column was added

### Changed

- **Dead-code cleanup** — removed unused constants, components, and dependencies; added ESLint rules, a knip config, and a dead-code CI check; ensured SPDX license headers across the codebase
- **CI** — removed an unused scheduled CI job
- **Naming and typing** — reworked internal naming conventions and restructured shared types

---

## [v1.13.0] — 2026-08-24

### Added

- **Per-asset exposure metrics** — exposure metrics (e.g. reachability/exposure inputs used in risk scoring) can now be configured per asset, moved from the vulnerability management settings into the security requirements form
- **Playwright docs coverage for webhooks and VEX rules** — added end-to-end tests that also regenerate the documentation screenshots for the custom webhook flow and for reopening VEX rules

### Fixed

- **`isFixed` bug** — corrected an issue with how a vulnerability's fixed status was determined/displayed
- **EUVD alias links** — EUVD aliases now link to ENISA instead of a broken/incorrect target
- **Affected component typing** — fixed incorrect typing for affected components that could cause rendering issues
- **CEL linter** — fixed issues in the CEL expression linter used for VEX rules
- **`@`-organization redirects** — redirecting to organizations prefixed with `@` now uses `%40` encoding, avoiding an unnecessary hard page refresh
- **CVSS example texts** — corrected example texts shown in the CVSS scoring helper
- **Loading states** — asset, asset-version, and project layouts are now wrapped in Suspense with proper loading fallbacks; added a missing loading page for user settings

### Changed

- **Compliance framework select** — simplified further, removing redundant logic from the compliance postures list view
- **Large dead-code cleanup** — removed a substantial amount of unused components, hooks, and utilities (including old Three.js decorative components, unused UI primitives, and unused service/helper functions), reducing bundle size and maintenance surface

---

## [v1.12.4] — 2026-08-19

### Added

- **Event feed for advisories** — advisory pages now show a combined event feed alongside risk assessment history
- **VEX rule dialog tabs** — the create-VEX-rule dialog is now split into tabs for a clearer creation flow
- **Group/project structure flowchart** — new empty-state screens for organizations and projects show an interactive flowchart explaining the group/subgroup/repository structure, with an inline create form shown only when a list is genuinely empty (not just filtered)
- **BSI Grundschutz framework support** — compliance postures list gained a mapped-framework filter (remembered and reflected in the URL), a security level column, additional BSI framework links, and control relationship icons/tooltips with links to mapped control detail pages
- **Direct scanner selection** — the scanner selection flow was reworked so choosing a scanner takes you directly through instead of an extra click
- **Quickstart documentation screenshots** — added the screenshots used in the quickstart docs (org/group/repo creation, sign-up, CLI setup)

### Fixed

- **Access tokens** — personal access tokens (PATs) were renamed to "access tokens" throughout the UI; fixed a bug where access-token hash-based scrolling/navigation to the token section didn't work, and access tokens are now shown correctly in the DevGuard CLI dialog
- **Webhook integrations** — the integrations table now fetches via SWR and uses one consistent table view; fixed a bug where an omitted webhooks array from the API broke the settings page, and unnested the webhook dialog's dropdown button
- **Danger zone placement** — the danger zone (delete/visibility settings) for groups and projects now lives at the bottom of the settings page, and failed visibility saves are now handled/surfaced instead of failing silently
- **Organization invitations** — fixed an issue with the invited-user checkup during org invitation
- **Organization title truncation** — long organization names in the org dropdown are now truncated instead of overflowing
- **Compliance posture links** — disabled broken Grundschutz++ links and links pointing to the Grundschutz compliance posture page where they shouldn't render
- **Dependency risk table navigation** — opening a dependency risk row in a new tab is preserved instead of always navigating in the current tab
- **Semver comparison** — fixed an incorrect semver comparator used for dependency/version checks
- **Sign-up flow** — fixed field ordering in the sign-up form
- **CSAF notice** — corrected the CSAF access notice text shown on advisory pages
- **User settings redirect** — user settings now redirect to login when the Kratos session is invalid, instead of showing a broken page
- **Supplier URL reload** — fixed a page reload issue after a supplier-provided URL is entered
- **DevGuard logo/favicons** — refreshed and fixed the app icons and favicons
- **Publishing UI alignment** — aligned the publishing UI elements consistently
- **Advisory pages refactor** — advisory detail and listing pages were refactored around a new `useAdvisory` hook, fixing several inconsistencies in advisory state handling along the way

### Changed

- **Advisory sidebar and dialog** — advisory pages and the underlying components were reorganized for consistency as part of the advisory refactor
- **VEX rule recommendations** — removed the "applies to amount of dependency vulnerabilities" hint from VEX rule details/recommendations, simplifying the rule UI
- **Vulnerability event model** — removed the unused `arbitraryJSONData` field from the vulnerability event model
- **Compliance postures nav** — removed the redundant compliance postures submenu from the asset overview navigation
- **Framework select** — simplified the compliance framework select to be driven purely by the query parameter

### First-time contributors

Thanks to our first-time contributors this release!

- **[@alloutflo](https://github.com/alloutflo)** — fixed access token hash-scroll navigation
- **[@fzlzjerry](https://github.com/fzlzjerry)** — fixed dependency risk row tabs not opening correctly

---

## [v1.12.3] — 2026-08-10

### Added

- **Copy button on purl tooltip** — the package purl tooltip now includes a button to copy the raw purl directly

### Fixed

- **Invitation flow for single-organization mode** — reworked the accept-invitation, login, registration, recovery, and verification pages to handle single-organization setups correctly, fixed 404s being shown as generic error pages, fixed invalid `<div>` nesting inside `<p>` tags, and unified Suspense loading state across Ory components
- **Hydration mismatch** — fixed a hydration mismatch caused by runtime environment values in the prerendered shell

### Changed

- **js-yaml** — updated to a newer patch version

---

## [v1.12.2] — 2026-08-05

### Added

- **VEX format detection in risk scanner upload** — CSAF VEX and OpenVEX files are now recognized when uploading via the risk scanner dialog

### Fixed

- **Quickfix** — simplified and improved reliability of the affected-component quickfix flow; quickfixes are now only shown when actually available, and bulk updates work correctly in the dependency risk table
- **VEX rule position and locked overlay** — fixed incorrect positioning of the VEX rule card and the quickfix locked overlay on the vulnerability detail page
- **Open vulnerabilities** — fixed CEL playground, VEX rule form, and match status handling for open vulnerabilities
- **License editor showing stale data** — the license picker on the dependencies page could show the previously-opened dependency's license after switching rows
- **Advisory affected packages not saving correctly** — editing an advisory dropped the `id` of existing affected packages, causing them to be treated as new entries instead of updates
- **Top components table** — added a link icon and truncated long names to fix overflow
- **Setup page** — fixed the Lanyard redirect and reworked the invite-copilot comment flow
- **Project settings** — guard against missing `project.webhooks`

### Changed

- **VEX rule recommendation list** — removed the inline rule-match component, as it was hard to keep in sync with live testing results

---

## [v1.12.1] — 2026-08-04

### Fixed

- **Member promotion URL** — fixed a wrong URL used when promoting an organization member
- **OpenVex and CSAF URLs** — handle a missing basePath when building these URLs
- **Top components occurrences header** — prevented the heading from wrapping
- **Organization setup** — autofocus the organization name field during setup

### First-time contributors

Thanks to our first-time contributors this release!

- **[@happykawayigt](https://github.com/happykawayigt)** — fixed the top components occurrences header wrapping

---

## [v1.12.0] — 2026-08-02

### Added

- **VEX rule recommendations** — assessments other DevGuard organizations or users already made on a vulnerability are now surfaced as a prominent recommendation card on the vulnerability detail page and the VEX rules page, based on majority vote across session and upstream sources, with a "Create VEX rule from recommendation" action and a link to the VEX sharing whitepaper
- **Shared `Purl` component** — package purls (icon, name, version, qualifiers) now render consistently across the dependency risk table, quick fix, vulnerability path graph, and VEX rule dialogs, with a hover tooltip exposing the full raw purl for copying
- **Multi-artifact path graph** — the vulnerability path graph now shows every artifact a vulnerability was found in as a shared root cluster feeding into the same first dependency, instead of a single, sometimes-misleading root node
- **Quick fix redesign** — restyled to match the VEX rule recommendation card's visual language
- **Package qualifiers in insights table**
- **Reworked markdown editor** — new GitHub-style markdown editor

### Fixed

- **Error page** — client-side rendering errors are no longer mislabeled as "500 Internal Server Error"; the boundary now tells real HTTP errors apart from rendering exceptions, and adds a "Try again" action (with a short automatic retry), a Sentry event reference, full technical details, and a prefilled "Create an Issue" link
- **VEX rule effect wording** — a rule that dismisses a vulnerability at the artifact root now reads "No artifact of X calls the vulnerable function of Y" instead of implying a single application called it
- **Markdown rendering in VEX cards**
- **Avatar fallback initials**
- **Expiry date input background**
- **MostUsedEcosystems percentage calculation**
- **API URL concatenation in group settings**
- **VEX rules tab state handling**

### Changed

- **VEX rules page** moved from asset-version level to asset level
- **Dependencies and CI** — Node 26, source map upload, Playwright test restructuring

### First-time contributors

Thanks to our first-time contributors this release!

- **[@Guflly](https://github.com/Guflly)** — fixed the expiry date input background
- **[@Rishav-Bagri](https://github.com/Rishav-Bagri)** — fixed markdown rendering in VEX cards
- **[@kudala-bharani](https://github.com/kudala-bharani)** — added the VEX recommendation whitepaper link
- **[@MNTarentula](https://github.com/MNTarentula)** — fixed user avatar fallback initials

---

## [v1.11.0] — 2026-07-24

### Added

- **Notification banner** — added a global banner to highlight important updates, contributor calls, or ongoing issues
- **CSIRT advisory display** — advisories are now shown in an expandable box below vulnerability badges, with the advisory description parsed into markdown segments and linked to the source document
- **KEV information on vulnerabilities** — Known Exploited Vulnerabilities callouts added to the vulnerability detail page and risk handling row, with a tooltip explaining the KEV data
- **Quick fix symbols** — quick fix indicators added to the dependency risk table
- **Personal access tokens** — reworked into four dedicated PAT sections, with tokens and the create flow renamed for clarity
- **Org join flow** — joining an organization added to the create-organization flow; accept-invitation flow reworked into a dialog

### Fixed

- **Reporting range** — fixed an issue with the reporting date range
- **SBOM/SARIF manual upload** — fixed the switch between SBOM and SARIF for manual uploads
- **Dependency Proxy docs** — fixed broken documentation URLs
- **Dependency vulnerability API type** — adjusted to support the `related` field
- **Compliance postures in asset menu** — added missing menu entry for compliance postures in asset menu

### Changed

- **Dependencies** — updated Next.js, Node (26.5.0), and other npm packages; removed `sbomnix`
- **Access token components** — renamed and consolidated (`RelationCard`, markdown components)

### First-time contributors

Thanks to our first-time contributors this release!

- **[@eliashaeussler](https://github.com/eliashaeussler)** — fixed broken Dependency Proxy documentation URLs

---

## [v1.10.1] — 2026-07-20

### Fixed

- **Organization navigation menu** — the "Compliance Postures" menu item is no longer shown at the organization level for external entity providers, matching the existing restriction on the "Settings" item

---

## [v1.10.0] — 2026-07-20

### Added

- **Security advisories** — new advisory feature with a top-level overview page and per-advisory detail page; advisories support draft, published, and withdrawn states with a visibility badge and a withdrawn menu option; advisory dialog reworked with `react-hook-form` and CSAF links; breadcrumb added
- **Compliance risks** — new compliance risks section wired to the real backend endpoint, with framework filtering, open/closed tabs, framework icons, and richer detail views; summary dashboard with controls-covered and last-attestation stat tiles, compliance risk distribution chart, and evidence download button; Grundschutz++ and SCF framework links added
- **OSCAL components** — new OSCAL component pages and a Download OSCAL button
- **SARIF download** — added SARIF download support
- **GitHub issue resolve** — added support for resolving GitHub issues
- **Security headers** — added security headers centrally via the Next.js server

### Fixed

- **CSAF export** — removed incorrect PURL logic from CSAF input
- **VEX reopen logic** — reopen form now disabled when a vulnerability was already handled by a VEX rule
- **Organization deletion** — fixed a redirect loop after deleting an organization
- **Organization validation** — added validation and reworked related comments
- **Dependency risks loading spinner** — fixed loading spinner behaviour
- **Dashboard 404** — fixed a broken page
- **Compliance state labels** — added missing `implemented` and `notApplicable` labels
- **Dialog centering** — improved dialog centering
- **ESLint config** — repaired broken ESLint config on Next 16
- **README SBOM links** — updated public SBOM links

### Changed

- **Dynamic header** — added dropdown support
- **CI** — added job retry in GitLab CI

### First-time contributors

Thanks to our first-time contributors this release!

- **[@Cryptoteep](https://github.com/Cryptoteep)** — fixed a redirect loop after deleting an organization

---

## [v1.9.0] — 2026-07-14

### Added

- **Invitation status** — invitation status is now displayed, with the ability to revoke pending invitations
- **Upstream VEX sync** — VEX rules page now syncs with upstream VEX data; VEX rule details dialog improved using `truncateMiddle` for long values
- **Artifact-scoped CVSS badge** — badge preview now loads from the artifact-scoped endpoint
- **Expiry date/time display** — added where relevant across the UI
- **Bulk updates for code risks** — added selection support for bulk-updating code risks
- **Asset names in downloads** — SBOM and VEX downloads now include asset names in the file name
- **Minimum release age** — corrected interface and improved frontend validation for the min-release-age setting

### Fixed

- **Admin role management** — admins can now manage other admins
- **Artifact input validation** — added input validation for artifacts
- **Dashboard long names** — names are truncated and bars aligned on the dashboard; broken badge temporarily disabled
- **VEX modal card borders** — restored upload card borders
- **VEX external reference handling** — now uses URL as the primary key
- **Auto setup / timeout** — timeout length and message improved for better UX
- **Doc page link** — added missing link to documentation page
- **Repository name in header** — long repository names are now truncated instead of overflowing
- **Dependency graph** — expanded by default
- **Copy button** — cursor now shows as a pointer
- **Double toast** — duplicate toast notification removed
- **Quick fixes** — corrected quick-fixes behaviour and reworked to a two-line view
- **Asset name settings** — corrected interface and validation issues

### Changed

- **Dependencies** — npm packages updated; Nix flake updated to Node.js 26.04; removed `js recommended` lint config
- **Cleanup** — removed stray console logs, removed the SBOM source type section

### First-time contributors

Thanks to our first-time contributors this release!

- **[@nicksan222](https://github.com/nicksan222)** (Nicholas Santi) — fixed VEX upload card borders and squashed a password-mismatch flash bug in the sign-up flow
- **[@domzoric](https://github.com/domzoric)** — fixed the CVSS badge preview to load from the artifact-scoped endpoint
- **[@khiem-nguyen-ict](https://github.com/khiem-nguyen-ict)** — fixed long repository names overflowing in the header

---

## [v1.8.0] — 2026-07-01

### Added

- **External managed entities** — assets can be flagged as externally managed; a dedicated banner is shown for these entities and IAC/SAST findings are scoped correctly
- **Release creation** — automated release creation integrated into the CI/CD pipeline, gated to main branch or tagged runs using job tokens
- **Updated integration snippets** — setup and onboarding code snippets updated to the current scanner version

### Fixed

- **Dependency risk vulnerability page** — "Create Ticket" button visibility corrected (broken ternary nesting)
- **Date-picker** — component behaviour corrected
- **Onboarding comments and GitLab onboarding** — flow issues resolved
- **Welcome modal** — tour-seen state now tracked correctly
- **Card shadows and badge/font sizes** — visual regressions corrected
- **Confirm-password check** — sign-up flow now validates matching passwords with a more reliable condition
- **Instance dashboard** — large vulnerability counts no longer overflow their tile; text size adjusted

### Changed

- **Onboarding tour reworked** — tour starts automatically on first visit; onboarding cards are directly clickable; redundant "Continue" button and unnecessary back buttons removed; asset creation modal closes and resets after successful creation
- **Average open code risks / fixing time charts** — added a legend to the open code risks chart and realigned the fixing time charts

---

## [v1.7.0] — 2026-06-19

### Added

- **Instance admin dashboard** — admin area now fully wired up: organisation creation toggle, instance settings panel, technical info, daemon trigger actions; admin requests signed in-browser using an in-memory key
- **Playwright e2e auth setup** — dedicated auth fixture; test suite reworked with updated Playwright and Ory versions

### Fixed

- **Config file editor** — filenames now match what the scanner expects
- **Admin dashboard stats** — rounded to two decimals; loading/error states corrected; login-domain warning added
- **SSE streaming** — refactored into reusable `src/lib/sse.ts`; signed request bodies enforced as strings; CRLF line endings handled correctly

### Changed

- CI pipelines migrated from `devguard-action` to `devguard-ci-component`

---

## [v1.6.1] — 2026-06-17

### Fixed

- Issue [#1873](https://github.com/l3montree-dev/devguard/issues/1873) — regression fix

---

## [v1.6.0] — 2026-06-16

### Added

- **Bearer token support** — web now accepts symmetric PAT-based bearer tokens in addition to session cookies
- **Dedicated OAuth2 error page** — routing based on HTTP 403 status instead of inline error handling
- **Theme toggler** — light/dark mode toggle

### Fixed

- **VEX button** — removed redundant continue button and unnecessary `uploadMethod`
- **Project settings** — settings no longer in a drawer; moved to top of settings page
- **Double toast notifications** — duplicate toast on certain actions eliminated
- **Sign-up password flow** — Ory flow components refactored into modular `flowcomponents`; improved contrast on fixed button
- **Group tour** — state issues resolved

---

## [v1.5.0] — 2026-05-28

### Added

- **Star banner** — GitHub star call-to-action with GitHub-matching styling
- **Umami analytics** — tracking added to help center, guided tour, and documentation links

### Fixed

- **Organisation layout error logging** — unexpected errors now logged
- **Markdown code block colors** — description code colour and link colour corrected
- **Filter buttons** — rendering issues resolved
- **Risk badge** — reworked with CVSS badge; quickfix fallback improved

### Changed

- Quickfix hidden when dependency paths are too numerous
- Risk group label no longer shows "across other branches" suffix

---

## [v1.4.2] — 2026-05-21

### Fixed

- PDF report download path
- Pipeline spinner no longer times out on slow autosetup

---

## [v1.4.1] — 2026-05-14

### Fixed

- Last active organisation redirect — centralised `lastActiveOrg` persistence; localStorage guarded with `try/catch`; SSR hydration mismatch resolved
- SBOM / SARIF tab order corrected
- Streaming JSON buffer — chunks now buffered to correctly parse newline-delimited JSON

---

## [v1.4.0] — 2026-05-07

### Added

- **Configurable organisation creation toggle** — respected in UI
- **VEX / SBOM sharing** — share actions for VEX documents and SBOMs
- **Guided tour** — ReactTour-based tour with Umami event tracking
- **Store last active org on registration**

### Fixed

- Dependency graph background in light mode
- Box shadow, license badge, list borders, skeleton loading consistency
- Welcome modal logo in white mode

---

## [v1.3.0] — 2026-04-28

### Added

- **Dependency proxy configuration UI** — rule validation and testing
- **Config file editor** — code editor for scanner config files; Checkov config added to defaults
- **Umami analytics integration**
- **Sorting** — sort by various criteria on project and organisation pages
- **SSO provider icons and settings** — `OrySsoButton` and `OrySsoSettings` with provider icon support
- **Organisation overview charts** — org-level risk aggregation visualisation

### Fixed

- CVSS badge image source
- Dependency graph background in light mode
- Ory provider button accessibility

### Changed

- Deterministic Next.js build IDs for reproducible deployments
- Breadcrumbs added to config settings pages

---

## [v1.2.0] — 2026-04-14

### Added

- **Advanced filtering** — filter component with search, clear-all, and `like` operator across risk pages
- **Billing URL handling** — payment-required errors redirect to billing URL
- **Dynamic issue tracker URL** — error handling components use the configured issue tracker

### Fixed

- Release dashboard suspense and hydration errors
- Asset version deletion redirect bug
- Average remediation time refactored to unified endpoint
- Compliance visibility toggle behaviour

---

## [v1.1.0] — 2026-03-17

### Added

- **Optimistic updates** — SBOM upload and risk page actions use optimistic UI
- **Affected component details** — PURL and qualifiers from `matchContext` displayed

### Fixed

- Login page Ory link colours
- ThreeJS scene scroll handling
- Release dashboard loading state

---

## [v1.0.1] — 2026-03-02

### Fixed

- Build environment variables corrected during Nix build

---

## [v1.0.0] — 2026-02-20

Initial stable release of the DevGuard Web frontend.

### Added

- Full organisation, project, and asset management UI
- Vulnerability risk pages with CVSS scoring and VEX workflow
- SBOM upload and dependency graph visualisation
- Guided onboarding flow
- Light/dark theme support
- Ory Kratos identity integration
