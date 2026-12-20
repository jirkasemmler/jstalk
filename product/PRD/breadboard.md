# Breadboard · PRD 0.18

[Shape Up breadboard](https://basecamp.com/shapeup/1.3-chapter-04#breadboarding) of the main flows: places (boxes), what you can do there (items), and where each action leads (arrows). Words only, no visual design.

```mermaid
flowchart LR
  subgraph CC["Control center · demo"]
    cc1["Simulate missed call"]
    cc2["Simulate answered call"]
    cc3["Simulate voicemail"]
  end

  subgraph LOGIN["Sign in"]
    l1["Email and password"]
    l2["Sign in"]
  end

  subgraph WL["Work list"]
    w1["Waiting customers: unowned first, then mine, by wait time"]
    w2["Call log vs. reality"]
    w3["Take ownership"]
    w4["Open customer"]
  end

  subgraph TL["Customer timeline"]
    t1["All calls: answered, missed, voicemail"]
    t2["Open case: owner, waiting since, promise"]
    t3["Add note"]
    t4["Log a promise"]
    t5["Hand over"]
    t6["Close case"]
  end

  subgraph PR["Log a promise"]
    p1["What I promised"]
    p2["Save"]
  end

  subgraph HO["Hand over"]
    h1["Pick colleague"]
    h2["Confirm"]
  end

  subgraph CL["Close case"]
    c1["Outcome, optional"]
    c2["Confirm the customer got an answer"]
  end

  l2 --> WL
  cc1 -->|"opens a case or joins the open one"| w1
  cc3 -->|"opens a case or joins the open one"| w1
  cc2 -->|"lands on the timeline, opens nothing"| t1
  w3 -->|"I become the owner"| w1
  w4 --> TL
  t3 -->|"note on the timeline"| t1
  t4 --> PR
  p2 -->|"opens a case if none is open, I own it"| t2
  t5 --> HO
  h2 -->|"colleague owns the case"| WL
  t6 --> CL
  c2 -->|"case closed, stays on the timeline"| WL
```
