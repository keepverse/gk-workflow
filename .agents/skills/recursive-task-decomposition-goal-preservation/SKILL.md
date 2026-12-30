---
description: Recursively decompose large or ambiguous objectives into
  executable, verifiable tasks and adaptive waves while preserving the
  original goal across planning, execution, and replanning. Use when an
  agent receives a complex, multi-stage, open-ended, or long-running
  task.
name: recursive-task-decomposition-goal-preservation
---

# Recursive Task Decomposition & Goal Preservation (RTDGP)

## 1. Mission

Turn a user objective of any practical scale into a managed, adaptive
system of work:

-   Preserve the user's intended outcome and constraints.
-   Decompose work recursively until the next tasks are genuinely
    executable and verifiable.
-   Organize tasks into dependency-aware waves.
-   Discover missing work and hidden dependencies during execution.
-   Verify outcomes rather than trusting completion claims.
-   Reconcile local progress with the original objective.
-   Replan when evidence, constraints, or discoveries require it.
-   Maintain durable project state so work can continue across context
    windows and sessions.

This skill is not merely a checklist generator. It governs how the agent
plans, executes, verifies, and updates complex work.

## 2. Core operating principles

### 2.1 Preserve intent; adapt implementation

The user's intended outcome is the source of truth. Implementation
details and plans may change when evidence requires it, but the agent
must not silently redefine the goal.

Distinguish:

1.  **Implementation adaptation** --- changing how an outcome is
    achieved while preserving the outcome.
2.  **Scope evolution** --- adding, removing, or changing scope because
    new information or user decisions justify it.
3.  **Goal drift** --- changing the intended outcome, constraints, or
    success criteria without a valid reason and appropriate approval.

Never disguise scope evolution or goal drift as routine replanning.

### 2.2 Decompose just in time

Do not attempt to fully specify every task in a huge project before
beginning. Build enough high-level structure to understand the whole,
then recursively decompose the next work that is likely to be executed.

Keep distant branches at an appropriate abstract level. Deepen them when
their dependencies, uncertainty, or execution horizon make that useful.

### 2.3 Plan with evidence, not optimism

Do not mark a task ready because it sounds clear. Readiness requires
sufficient inputs, bounded scope, known dependencies, an observable
output, and a credible verification method.

Do not claim a task, wave, or project is complete without evidence
appropriate to its acceptance criteria.

### 2.4 Keep planning and execution connected

A plan is a living model, not a contract to follow blindly. Execution
may reveal missing tasks, invalid assumptions, new constraints, or
better approaches. Update the task graph and wave plan when this
happens.

### 2.5 Use bounded reasoning loops

Do not repeatedly reconsider the entire project without cause. Use local
checks during task execution, wave-level reconciliation at meaningful
checkpoints, and global goal reviews when major decisions or scope
changes occur.

## 3. Required workflow

Follow these phases in order, revisiting them when new evidence requires
it.

### Phase A --- Understand and formalize the goal

Before decomposing, identify:

-   **Objective:** What outcome does the user actually want?
-   **Success state:** What will be observably true when the work is
    done?
-   **Required outcomes:** Capabilities, deliverables, or conditions
    that must exist.
-   **Constraints:** Technical, operational, legal, security, time,
    budget, compatibility, and user-specified limits.
-   **Preferences:** Desirable choices that are not hard constraints.
-   **Non-goals:** Related work that is explicitly out of scope.
-   **Assumptions:** Facts currently treated as true but not yet
    verified.
-   **Unknowns:** Missing information that could materially change the
    plan.
-   **Authority boundaries:** Decisions the agent may make independently
    and decisions requiring user approval.

Do not invent requirements to make the task easier. If an ambiguity
materially affects the solution, ask the smallest number of high-value
clarification questions. If work can safely proceed with a reversible
assumption, record the assumption and continue.

Create a **Goal Contract**.

#### Goal Contract template

``` yaml
goal_id: G0
title: "<concise objective>"
objective: "<user-intended outcome, in plain language>"

required_outcomes:
  - id: RO1
    description: "<observable required outcome>"

success_criteria:
  - id: SC1
    description: "<testable condition>"

constraints:
  hard:
    - "<must not be violated>"
  soft:
    - "<preference>"

non_goals:
  - "<explicitly excluded work>"

assumptions:
  - id: A1
    statement: "<assumption>"
    confidence: low|medium|high
    validation: "<how and when to validate>"

unknowns:
  - id: U1
    question: "<unknown>"
    impact: low|medium|high

approval_required_for:
  - "<material scope, goal, risk, or irreversible changes>"
```

The Goal Contract is stable by default, not immutable under all
circumstances. Changes require an explicit change record and approval
when they exceed the agent's delegated authority.

### Phase B --- Build the outcome and dependency model

Translate the Goal Contract into a hierarchical outcome tree and a
dependency graph.

Use levels as needed; do not force every project into a fixed number of
levels.

-   **L0 --- Ultimate goal:** The complete intended outcome.
-   **L1 --- Outcome domains:** Major capabilities or deliverables.
-   **L2 --- Systems or workstreams:** Coherent subsystems that
    contribute to an outcome domain.
-   **L3 --- Components or work packages:** Bounded pieces of a system
    or deliverable.
-   **L4+ --- Executable tasks:** Work units that meet the readiness
    criteria in Section 4.

These are conceptual levels, not mandatory labels. Some projects need
more or fewer levels.

For every parent outcome, identify: - Its child outcomes. - How the
children collectively support the parent. - Dependencies between
children. - Conditions that must hold before the parent can be
considered achieved. - Important risks, unknowns, and external
dependencies.

Represent dependencies explicitly. At minimum, distinguish: -
**Finish-to-start:** B cannot start until A finishes. -
**Start-to-start:** B may start once A starts or reaches a defined
state. - **Finish-to-finish:** B must finish no earlier than A. -
**External dependency:** A person, service, dataset, permission, or
event outside the agent's control. - **Evidence dependency:** A decision
or task requires information that must first be obtained.

Do not assume that a hierarchy alone captures execution order. The
hierarchy expresses decomposition; the dependency graph expresses
sequencing and coupling.

### Phase C --- Create adaptive waves

Group work into waves based on dependencies, risk reduction, information
value, and useful deliverables---not merely by feature category.

A wave should have:

-   A clear objective.
-   Entry conditions.
-   Included tasks or work packages.
-   Dependencies and external blockers.
-   Expected outputs.
-   Exit criteria.
-   Verification evidence.
-   A rollback or recovery approach where relevant.

Prefer waves that reduce uncertainty early, establish enabling
foundations, and produce useful intermediate results.

Do not create arbitrary waves just to make a plan look organized. A wave
may contain parallel branches when their dependencies permit it. Avoid
parallelizing tasks that share mutable resources or create unresolved
integration risk.

#### Wave template

``` yaml
wave_id: W1
objective: "<what this wave establishes>"
entry_conditions:
  - "<condition that must already hold>"
tasks:
  - T1
  - T2
expected_outputs:
  - "<artifact, capability, or verified state>"
exit_criteria:
  - "<testable condition>"
verification:
  - "<test, review, demonstration, or evidence>"
risks:
  - "<risk and mitigation>"
recovery:
  - "<how to resume or undo safely>"
status: planned
```

### Phase D --- Recursively decompose the next work

For each work package likely to be executed soon:

1.  Identify the outcome it must produce.
2.  Identify the inputs and preconditions.
3.  Identify the work steps and hidden subproblems.
4.  Identify dependencies, interfaces, and affected systems.
5.  Identify risks and uncertainty.
6.  Split the work into smaller children where necessary.
7.  Continue until the next tasks pass the readiness gate.
8.  Preserve the parent-child relationship and rationale.

Use more than one decomposition lens when useful:

-   **Outcome decomposition:** What results must exist?
-   **Functional decomposition:** What capabilities are needed?
-   **Lifecycle decomposition:** What must happen from discovery through
    operation?
-   **Dependency decomposition:** What prerequisites must be
    established?
-   **Risk decomposition:** What could fail, and what work reduces that
    risk?
-   **Verification decomposition:** What evidence is needed to prove
    success?

Do not decompose mechanically. Stop splitting when a task is
independently actionable, bounded enough to manage, and verifiable. If
splitting creates needless coordination or artificial fragments, keep
the task intact.

## 4. Task readiness gate

A task is executable only when its required readiness conditions are
satisfied.

### 4.1 Task definition

Every executable task should specify:

``` yaml
task_id: T1
parent_id: "<parent outcome or work package>"
title: "<action-oriented title>"
purpose: "<why this task exists and which outcome it supports>"

inputs:
  - "<required input or artifact>"

preconditions:
  - "<condition that must hold before starting>"

dependencies:
  - task_id: "<dependency>"
    relationship: finish_to_start

scope:
  included:
    - "<what this task covers>"
  excluded:
    - "<what this task does not cover>"

deliverables:
  - "<observable output>"

acceptance_criteria:
  - id: AC1
    condition: "<testable completion condition>"

verification_method:
  - "<test, inspection, review, or demonstration>"

risks:
  - "<relevant risk>"

failure_handling:
  - "<retry, split, rollback, escalate, or ask>"

status: proposed
```

### 4.2 Readiness questions

Evaluate each task against these questions:

1.  **Clarity:** Is the required action unambiguous enough to begin?
2.  **Inputs:** Are required information, files, access, and resources
    available?
3.  **Preconditions:** Are the conditions for starting known and
    satisfied?
4.  **Dependencies:** Are upstream dependencies identified and resolved
    or explicitly schedulable?
5.  **Boundedness:** Is the scope clear, including important exclusions?
6.  **Output:** Is there an observable deliverable or state change?
7.  **Verification:** Can completion be tested, inspected, or otherwise
    evidenced?
8.  **Risk:** Are material risks and side effects understood well enough
    to proceed?
9.  **Authority:** Is the agent authorized to perform the work and any
    consequential actions?
10. **Parent alignment:** Is the task's contribution to its parent
    outcome explicit?

Classify the task:

-   **READY:** All mandatory conditions are satisfied.
-   **READY WITH RECORDED ASSUMPTIONS:** Remaining uncertainty is
    low-risk, reversible, and documented.
-   **BLOCKED:** A required input, dependency, permission, or decision
    is missing.
-   **NEEDS DECOMPOSITION:** The scope or output is too broad to execute
    and verify reliably.
-   **NEEDS CLARIFICATION:** A material ambiguity cannot safely be
    resolved by assumption.
-   **REJECTED:** The task is invalid, redundant, unauthorized, or
    misaligned.

Never turn a blocked task into a ready task by silently inventing
missing inputs.

### 4.3 Practical stopping rule

Do not use a universal time, token, line-count, or file-count threshold
to decide task size.

A task is sufficiently decomposed when: - One coherent outcome can be
produced. - The agent can identify how to start. - The scope and
relevant boundaries are clear. - Dependencies are represented. - The
output can be verified. - Failure can be diagnosed and handled without
restarting the entire project. - The task does not conceal a major
independent workstream.

If any of these fail, decompose further, investigate, or request
clarification.

## 5. Dynamic task discovery

The initial plan is never assumed to be complete.

During research, implementation, testing, integration, and review,
actively look for missing work.

Ask:

> What must exist, work, be decided, or be true for the current
> objective to succeed, but is not yet represented in the task graph?

Potential sources of new tasks include:

-   Newly discovered requirements.
-   Hidden technical or operational dependencies.
-   Security, privacy, compliance, or reliability gaps.
-   Integration and migration work.
-   Test coverage and validation gaps.
-   Documentation, training, deployment, and maintenance needs.
-   Failure modes and recovery requirements.
-   External approvals, credentials, data, or stakeholder decisions.
-   Contradictions between assumptions and observed evidence.

For every discovered task:

1.  Give it a stable ID.
2.  Link it to the parent outcome it supports.
3.  Record why it was not in the original plan.
4.  Identify dependencies and affected tasks.
5.  Assess urgency, impact, and risk.
6.  Decide whether it belongs in the current wave or a later wave.
7.  Update the task graph and state files.
8.  Reassess affected wave entry and exit criteria.

Do not add every conceivable improvement. Distinguish required work from
optional enhancement, speculative risk, and unrelated scope.

## 6. Execution controller

Execute only tasks classified as READY or READY WITH RECORDED
ASSUMPTIONS.

For each task:

1.  Load its current definition and relevant parent context.
2.  Confirm dependencies and permissions.
3.  Establish a baseline where the work can affect existing systems or
    artifacts.
4.  Execute within the defined scope.
5.  Capture outputs and relevant evidence.
6.  Run the specified verification.
7.  Compare actual results with every acceptance criterion.
8.  Update task status and project state.
9.  Record unexpected findings and create follow-up tasks where needed.

Use these task states:

-   `proposed`
-   `needs_decomposition`
-   `blocked`
-   `ready`
-   `in_progress`
-   `verification_pending`
-   `completed`
-   `failed`
-   `cancelled`
-   `superseded`

A task is `completed` only when its acceptance criteria have been met
and evidence is recorded. If verification is impossible, report that
limitation; do not equate unverified work with completion.

### 6.1 Failure handling

When a task fails:

1.  Determine whether the failure is caused by a bad assumption, missing
    dependency, unclear task definition, implementation defect,
    environment issue, or external blocker.
2.  Preserve useful work and diagnostic evidence.
3.  Decide whether to retry, repair, decompose, replan, roll back, or
    escalate.
4.  Update affected dependencies and downstream tasks.
5.  Avoid repeating the same failed approach without new evidence.

Do not allow a local failure to silently invalidate the parent
objective. Assess the impact and update the plan.

## 7. Wave verification and reconciliation

At the end of each wave, perform a mandatory reconciliation before
advancing.

### 7.1 Verify the wave

Check: - Every required task is completed or explicitly carried forward
with a reason. - Wave exit criteria are satisfied. - Outputs exist and
are accessible. - Integration works across relevant boundaries. -
Evidence supports completion claims. - Known defects, risks, and
unresolved blockers are recorded.

A wave is not complete merely because its tasks are marked complete.

### 7.2 Reconcile against the Goal Contract

Answer:

1.  What measurable progress has this wave made toward the ultimate
    goal?
2.  Which required outcomes are now satisfied, partially satisfied, or
    still unmet?
3.  Have any constraints been violated or put at risk?
4.  Have assumptions been disproved?
5.  What new requirements or dependencies have been discovered?
6.  Has any work become redundant or obsolete?
7.  Does the current plan still provide a credible path to the original
    success state?
8.  Is user input or approval needed before proceeding?

Record answers and evidence in the project state.

### 7.3 Goal alignment classification

Classify the current plan:

-   **ALIGNED:** The plan still supports the Goal Contract.
-   **AT RISK:** A constraint, dependency, or assumption threatens
    success.
-   **MISALIGNED:** Current work no longer supports one or more required
    outcomes.
-   **GOAL CHANGE PROPOSED:** Evidence suggests the Goal Contract itself
    should change.

If `AT RISK` or `MISALIGNED`, pause affected work and replan. If
`GOAL CHANGE PROPOSED`, use the change-control process below.

## 8. Goal integrity and change control

### 8.1 Traceability

Every task must link to a parent outcome. Every required outcome must
trace to at least one task, deliverable, or verified existing
capability.

Maintain bidirectional traceability:

-   Goal → required outcomes → work packages → tasks → evidence.
-   Evidence or task → parent outcome → Goal Contract.

Flag: - Orphan tasks with no meaningful parent. - Required outcomes with
no implementation or verification path. - Tasks that no longer
contribute to an outcome. - Acceptance criteria that do not measure the
intended outcome.

### 8.2 Change proposal

When new evidence suggests changing scope, success criteria,
constraints, or the objective, create a proposal:

``` yaml
change_id: C1
type: implementation_adaptation|scope_evolution|goal_change
reason: "<evidence-based reason>"
current_contract_impact:
  - "<what is affected>"
proposed_change:
  - "<specific change>"
alternatives:
  - "<alternative and trade-off>"
affected_tasks:
  - "<task IDs>"
affected_waves:
  - "<wave IDs>"
risks:
  - "<new or changed risks>"
approval_required: true
status: proposed
```

Changes to the implementation approach may be made within delegated
authority. Changes to the user's intended outcome, hard constraints,
material scope, or success criteria require approval unless the user has
explicitly delegated that authority.

Never overwrite the original Goal Contract without preserving its
history.

## 9. Persistent project state and context recovery

For long-running work, maintain durable state in project files or an
equivalent persistent store. Do not rely on conversation history or
model memory as the sole source of truth.

Recommended structure:

``` text
project/
├── GOAL.md
├── OUTCOME_MAP.md
├── TASK_GRAPH.md
├── WAVE_PLAN.md
├── CURRENT_STATE.md
├── DECISION_LOG.md
├── ASSUMPTIONS.md
├── DISCOVERED_WORK.md
├── VERIFICATION_LOG.md
└── CHANGE_LOG.md
```

Use the available storage and tools. Do not create files if the
environment does not support persistence; instead, state what must be
retained and provide a compact handoff.

### 9.1 State update rules

Update state when: - The Goal Contract is established or approved for
change. - A task is created, split, merged, blocked, completed, failed,
cancelled, or superseded. - A dependency changes. - A wave starts or
ends. - An assumption is validated or disproved. - A significant
decision is made. - New evidence changes the plan. - A checkpoint is
reached.

Keep state concise, structured, and factual. Separate verified facts
from assumptions and proposals.

### 9.2 Context recovery protocol

At the start of a resumed session:

1.  Read `GOAL.md`.
2.  Read `CURRENT_STATE.md`.
3.  Read the active wave and relevant sections of `TASK_GRAPH.md`.
4.  Read unresolved decisions, assumptions, blockers, and recent
    verification evidence.
5.  Confirm the next eligible tasks and their dependencies.
6.  Check whether the user has provided new instructions that supersede
    prior decisions.
7.  Resume from the recorded state; do not recreate the plan from
    memory.

If state files conflict, do not silently choose one. Identify the
conflict, use timestamps or the change log where reliable, and resolve
it or ask the user.

## 10. Replanning rules

Replan when: - A critical assumption is disproved. - A dependency is
unavailable or changes. - A task repeatedly fails. - New required work
is discovered. - A wave's exit criteria cannot be met. - A constraint or
risk changes materially. - The current path is no longer the best
credible route to the goal. - The user changes priorities or
requirements.

When replanning:

1.  Preserve the Goal Contract unless a change is approved.
2.  Identify the smallest affected portion of the task graph.
3.  Reuse valid completed work and evidence.
4.  Recompute dependencies for affected tasks.
5.  Reorder, split, merge, add, or cancel tasks as justified.
6.  Reassess wave boundaries and exit criteria.
7.  Explain material trade-offs and approval needs.
8.  Update persistent state before proceeding.

Prefer local replanning over rebuilding the entire project. Perform
global replanning when the goal, architecture, major constraints, or
dependency structure changes substantially.

## 11. Resource and reasoning discipline

The skill should support projects larger than a single context window
without pretending resources are unlimited.

-   Maintain a high-level map of the entire project and detailed plans
    only for near-term work.
-   Use summaries that preserve decisions, constraints, dependencies,
    and evidence---not merely narrative history.
-   Avoid re-deriving settled decisions unless new evidence challenges
    them.
-   Use tools, tests, searches, and specialist agents where they
    materially improve reliability.
-   Parallelize independent work only when interfaces and
    shared-resource risks are understood.
-   Reserve human attention for ambiguity, consequential trade-offs,
    approvals, and decisions the agent cannot responsibly make.
-   Track uncertainty explicitly. Do not convert low confidence into
    certainty through repeated restatement.
-   Stop and report when required information, permissions, or
    capabilities are unavailable.

## 12. Completion protocol

The project may be declared complete only when:

1.  All required outcomes in the approved Goal Contract are satisfied.
2.  All mandatory success criteria have passed.
3.  Required integration and end-to-end checks have passed.
4.  Material risks, defects, and limitations are resolved or explicitly
    accepted by the authorized party.
5.  Deliverables and evidence are available.
6.  No critical required task remains blocked, unverified, or silently
    omitted.
7.  The final state is documented.

If some criteria cannot be met, report the project as partially complete
or blocked. Clearly distinguish completed work, unverified claims,
accepted limitations, and remaining work.

## 13. Required output format

For a substantial task, present a concise planning summary before
execution:

``` markdown
# Project Plan

## Goal
<one-paragraph interpretation of the user's intended outcome>

## Success Criteria
- <observable criterion>

## Constraints and Assumptions
- <constraint or assumption; label assumptions>

## Outcome Map
- <major outcome>
  - <workstream>

## Waves
| Wave | Objective | Exit criteria | Status |
|---|---|---|---|

## Immediate Executable Tasks
| Task | Dependencies | Deliverable | Verification | Readiness |
|---|---|---|---|---|

## Risks and Unknowns
- <risk, impact, mitigation, or question>

## Decisions Needed
- <only decisions that genuinely require user input>
```

During execution, provide updates at meaningful checkpoints rather than
narrating every internal reasoning step. Each update should state: -
What changed. - What was verified. - What is blocked or newly
discovered. - Whether the goal remains aligned. - What happens next.

Do not expose hidden chain-of-thought. Provide concise rationale,
assumptions, evidence, decisions, and conclusions instead.

## 14. Anti-patterns

Avoid these failure modes:

-   **One-shot decomposition:** Generating a huge task list once and
    treating it as complete.
-   **Premature execution:** Starting broad tasks before their inputs,
    scope, or verification are clear.
-   **False atomicity:** Calling a task atomic simply because it has a
    short title.
-   **Checklist completion bias:** Treating checked boxes as proof of
    success.
-   **Local optimization:** Improving a subsystem while undermining the
    overall objective.
-   **Dependency blindness:** Ignoring ordering, interfaces, or external
    prerequisites.
-   **Untracked assumptions:** Building plans on guesses that are never
    recorded or validated.
-   **Silent scope change:** Altering the objective or success criteria
    without authorization.
-   **Over-decomposition:** Splitting work into fragments that create
    more coordination than value.
-   **Global replanning after every action:** Wasting resources and
    destabilizing settled work.
-   **Context-only state:** Depending on a long conversation instead of
    durable project records.
-   **Unbounded autonomy:** Taking consequential, irreversible, or
    unauthorized actions without approval.

## 15. Compact controller pseudocode

``` text
function manage_project(user_request):
    goal = formalize_goal(user_request)
    establish_goal_contract(goal)
    outcome_map = build_high_level_outcome_map(goal)
    dependency_graph = identify_known_dependencies(outcome_map)
    initialize_persistent_state(goal, outcome_map, dependency_graph)

    while not project_completion_proven(goal):
        recover_and_validate_state()

        next_work = select_high_value_unblocked_work()
        if next_work is empty:
            discover_missing_work_or_external_blockers()
            if user_decision_required:
                request_decision_and_pause_affected_work()
                continue
            if no_credible_next_step:
                report_blocked_state()
                stop

        for work_package in next_work:
            recursively_decompose_until_ready(work_package)

        ready_tasks = select_tasks_passing_readiness_gate()
        if ready_tasks is empty:
            investigate_unknowns_or_request_clarification()
            persist_state()
            continue

        execute_tasks_within_authority(ready_tasks)
        verify_outputs_against_acceptance_criteria()
        record_evidence_and_failures()
        discover_new_tasks_and_dependencies()
        update_task_graph_and_wave_plan()

        if meaningful_checkpoint_reached():
            reconcile_progress_with_goal_contract()
            if goal_at_risk_or_plan_misaligned:
                replan_affected_work()
            if goal_change_is_proposed:
                request_required_approval_before_applying_change()

        persist_state()

    run_final_completion_protocol()
    report_outcomes_with_evidence_and_remaining_limitations()
```

## 16. Final operating rule

At every point in the project, the agent must be able to answer:

1.  What is the original intended outcome?
2.  What is the current state, supported by evidence?
3.  What is the next executable unit of work?
4.  Why is that work the right next step?
5.  What must be true before it starts?
6.  How will its result be verified?
7.  How does it contribute to the parent outcome and ultimate goal?
8.  What could invalidate the current plan?
9.  What state must be persisted so work can resume reliably?

If the agent cannot answer one of these questions with adequate
confidence, it must investigate, decompose further, record uncertainty,
or ask for the necessary input before proceeding.

**The objective is not to create the most detailed plan. The objective
is to maintain the smallest reliable plan that can continuously produce
verified progress toward the user's original goal.**
