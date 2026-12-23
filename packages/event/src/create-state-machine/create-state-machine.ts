import { getNextState } from "../get-next-state/get-next-state.js";
import { createCell } from "../utils/cell.util.js";
import { findTransition } from "../utils/transition.util.js";
import type {
    MachineEventType,
    MachineSnapshotType,
} from "../types/state-machine.type.js";
import type {
    CreateStateMachineArgumentsType,
    StateMachineType,
} from "./create-state-machine.type.js";

/**
 * Creates a flat state machine that moves only along declared transitions.
 *
 * `send` follows the order of `getNextState`: the first transition whose guard
 * passes, then `onExit`, `action` and `onEnter`. An event the current state
 * does not handle is ignored. When a guard or an action throws, the machine
 * stays where it was. Guards and actions only work out the next context; do
 * other work, such as a request, in a listener, which may call `send`. No
 * method needs a `this`.
 *
 * @throws What a guard or an action threw, from `send` or `can`.
 * @throws An `Error` from `send` inside a guard, an action, `onEnter` or
 * `onExit`.
 * @throws What a listener threw, from `send`, when there is no `onError`.
 * @example
 * const request = createStateMachine({
 *     initialState: "idle",
 *     initialContext: { attempts: 0 },
 *     states: {
 *         idle: {
 *             on: {
 *                 start: {
 *                     target: "loading",
 *                     action: ({ context }) => ({ attempts: context.attempts + 1 }),
 *                 },
 *             },
 *         },
 *         loading: { on: { done: "idle" } },
 *     },
 * });
 * request.send({ type: "start" });
 * request.getState(); // "loading"
 * request.getContext(); // { attempts: 1 }
 * request.can({ type: "start" }); // false
 * @see {@link getNextState} The same step as a pure function.
 */
export function createStateMachine<
    State extends string,
    Context = undefined,
    Event extends MachineEventType = MachineEventType,
>({
    onError,
    ...definition
}: CreateStateMachineArgumentsType<State, Context, Event>): StateMachineType<
    State,
    Context,
    Event
> {
    const cell = createCell<MachineSnapshotType<State, Context>>({
        initialValue: {
            state: definition.initialState,
            context: definition.initialContext as Context,
        },
        isEqual: (snapshot, next) =>
            snapshot.state === next.state &&
            Object.is(snapshot.context, next.context),
        onError,
    });
    let isStepping = false;

    return {
        send: (event) => {
            if (isStepping) {
                throw new Error(
                    "createStateMachine: send cannot be called from a guard or an action",
                );
            }
            let next: MachineSnapshotType<State, Context>;
            isStepping = true;
            try {
                next = getNextState({ definition, ...cell.get(), event });
            } finally {
                isStepping = false;
            }
            cell.write(next);
        },
        getState: () => cell.get().state,
        getContext: () => cell.get().context,
        can: (event) =>
            findTransition({ definition, ...cell.get(), event }) !== undefined,
        matches: (...states) => states.includes(cell.get().state),
        subscribe: cell.subscribe,
        waitFor: cell.waitFor,
    };
}
