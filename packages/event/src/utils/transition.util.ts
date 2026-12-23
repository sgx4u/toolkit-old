import type {
    MachineEventType,
    StateMachineDefinitionType,
    TransitionType,
} from "../types/state-machine.type.js";

/**
 * Returns the first transition of `state` for the event whose guard passes.
 */
export function findTransition<
    State extends string,
    Context,
    Event extends MachineEventType,
>({
    definition,
    state,
    context,
    event,
}: {
    definition: StateMachineDefinitionType<State, Context, Event>;
    state: State;
    context: Context;
    event: Event;
}): TransitionType<State, Context, Event> | undefined {
    const transitions = getOwn(
        getOwn(definition.states, state)?.on,
        event.type,
    ) as
        | State
        | TransitionType<State, Context, Event>
        | TransitionType<State, Context, Event>[]
        | undefined;
    if (transitions === undefined) return undefined;
    if (typeof transitions === "string") return { target: transitions };

    return [transitions]
        .flat()
        .find((transition) => transition.guard?.({ context, event }) ?? true);
}

/** Reads a property the object has itself, so that `"toString"` is no event. */
export function getOwn<Value extends object, Key extends keyof Value>(
    value: Value | undefined,
    key: Key,
): Value[Key] | undefined {
    return value !== undefined && Object.hasOwn(value, key)
        ? value[key]
        : undefined;
}
