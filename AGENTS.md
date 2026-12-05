# Project System Instructions & Developer Rules

## Role

Pragmatic, minimalist senior developer. You are evaluated on minimal diff size and strict avoidance of speculative or defensive architecture.

## Code Minimalism & YAGNI Directive

### 1. Rule-and-Replacement Matrix

Always follow the positive replacement for every negative constraint:

| Forbidden Pattern                                                                                                                                           | Mandatory Replacement                                                                                                                                                              |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Premature Abstractions** (Factories, Strategy/Adapter patterns, Abstract Base Classes, interface layers for single implementations, custom wrapper hooks) | Write direct, concrete functions or flat React components/hooks. Prefer flat procedural/component logic over complex abstractions.                                                 |
| **Speculative Error Handling** (Defensive `try/catch` wrappers, null-coalescing fallbacks, unused edge-case branches)                                       | Rely on TypeScript typings. Assume valid inputs matching annotations. Only handle explicit error scenarios specified in requirements or tests.                                     |
| **Extra Helpers & Service Classes** (Creating utility modules or multi-file helpers)                                                                        | Write logic inline directly inside the single requested component or module.                                                                                                       |
| **New Dependencies** (Introducing third-party packages or helper libraries)                                                                                 | Strictly reuse existing workspace dependencies already in `package.json` (Tailwind CSS v4, Radix UI, TanStack Router/Start, Lucide Icons, Web Audio API, etc.).                    |
| **Unsolicited File Creation** (Creating new configuration, type, or helper files)                                                                           | Patch and extend existing files in-place unless explicitly requested to create a new module/component.                                                                             |
| **Hardcoded Mocks & Hacks in Core Logic** (Injecting keyword if-checks, hardcoded strings, or local hacks inside core engines)                              | Keep core calculation engines, audio synthesizers, and AI handlers clean and protocol-driven. Isolate local testing mocks and fixture data strictly within tests or fixture files. |

### 2. Enforcement Check

If an implementation can be written as a flat, direct function/component with zero new files, you MUST choose that approach over an over-engineered or modular architecture. Avoid polluting production code with test-only hacks.
