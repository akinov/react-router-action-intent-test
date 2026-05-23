# Posts

Posts context defines how authored content and conversation structure are represented in this system.
It exists to keep product language stable while implementation details evolve.

## Language

**Post**:
A top-level authored entry that starts a conversation thread.
_Avoid_: Topic, article

**Reply**:
An authored entry that belongs to exactly one **Post** and may target either that **Post** or another **Reply** in the same **Post**.
_Avoid_: Comment, message

**Reply Tree**:
The hierarchical structure formed when **Reply** entries reference a parent **Reply**.
_Avoid_: Flat comments, timeline

**Reply Parent**:
The optional parent **Reply** that determines a **Reply** node position inside the **Reply Tree**; parent and child always belong to the same **Post**.
_Avoid_: Cross-post parent, global parent

**Immutable Reply Parent**:
Once a **Reply** is created, its parent target cannot be changed.
_Avoid_: Reparenting, movable subtree

**Deleted Reply**:
A **Reply** state that is excluded from normal thread display and interaction.
_Avoid_: Visible tombstone reply, active deleted reply

**Promoted Child Reply**:
A child **Reply** of a **Deleted Reply** that remains visible by attaching to the nearest visible ancestor in the same **Post**.
_Avoid_: Hidden child cascade, dangling visible reply

**Reply Ownership**:
The edit and delete authority of a **Reply** belongs only to the reply author.
_Avoid_: Shared ownership, post-author override

**Unbounded Reply Depth**:
The **Reply Tree** has no fixed maximum nesting depth.
_Avoid_: Depth cap, fixed thread depth

**Sibling Reply Order**:
Replies that share the same **Reply Parent** are displayed in ascending creation time (oldest first).
_Avoid_: Newest-first sibling order, score-first sibling order

**Reply Like**:
A positive reaction count attached to a **Reply**, incremented independently from **Post** likes.
_Avoid_: Shared like pool, post-only like

**Unique Reply Like**:
A **Reply Like** is unique per user and reply pair; the same user cannot increment the same reply more than once.
_Avoid_: Repeated like spam, unlimited like taps

**Unique Post Like**:
A **Post Like** is unique per user and post pair; the same user cannot increment the same post more than once.
_Avoid_: Repeated post like spam, unlimited post like taps

**Reply Body**:
The only editable content field of a **Reply**.
_Avoid_: Reply title, subject line

**Idempotent Like Action**:
Repeating an already-recorded like request returns success without changing like counts.
_Avoid_: Duplicate-like conflict error, retry-fragile like action

**Unlike Action**:
An operation that removes an existing user like from a post or reply and decrements the visible like count once.
_Avoid_: Permanent like-only model, multi-step unlike workaround

**Liked-State Visibility**:
Post and reply UI explicitly indicate whether the current user has already liked the target.
_Avoid_: State-blind like button, ambiguous like status

**No Notification Scope**:
Reply and like interactions do not generate user notifications in this iteration.
_Avoid_: In-app alert requirement, notification feed dependency

**Deleted Post**:
A **Post** state excluded from normal post list display while preserving its thread data internally.
_Avoid_: Public deleted post listing, cascading hard delete

**Not-Found Deleted Post Access**:
Direct access to a **Deleted Post** URL returns not found instead of a readable tombstone page.
_Avoid_: Reachable deleted post detail, readable deleted route

**No Restore Operation**:
Deleted entities are terminal states in normal operations and cannot be restored through user actions.
_Avoid_: Reply undelete, post undelete

**Full Thread Fetch**:
Post detail retrieves all visible replies for that post in one read operation.
_Avoid_: Incremental thread pagination, lazy child fetch

**Post Reply Count**:
The number of non-deleted visible replies associated with a post, shown on post list items.
_Avoid_: Hidden-internal reply count, detail-only reply count

**Fully Expanded Thread**:
The default thread view state where all visible reply levels are rendered without manual expansion.
_Avoid_: Collapsed-by-default thread, depth-gated initial view

**In-Place Reply Creation**:
Creating a **Reply** keeps the user on the same post detail view without route navigation.
_Avoid_: Post-reply redirect, route-changing reply flow

**Latest-Only Reply Content**:
A **Reply** stores only the latest edited body and does not retain historical edit revisions.
_Avoid_: Reply version history, revision log

**Reply Body Length Limit**:
The valid character range for **Reply Body** is 1 to 2000 characters.
_Avoid_: Empty reply body, unbounded reply body length

## Example dialogue

Dev: "When someone responds to a post, what do we call it?"
Domain expert: "A Reply."
Dev: "Can a reply target another reply?"
Domain expert: "Yes, then it becomes part of the Reply Tree under the same Post."
Dev: "So Post starts the conversation, Reply extends it."
Domain expert: "Exactly."
