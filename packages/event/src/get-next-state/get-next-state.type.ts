import type {
    MachineEventType,
    StateMachineDefinitionType,
} from "../types/state-machine.type.js";

/** A definition, where the machine is, and what happened. */
export type GetNextStateArgumentsType<
    State extends string,
    Context,
    Event extends MachineEventType,
> = {
    /** The state the machine is in. */
    state: NoInfer<State>;
    /** The data the machine has. */
    context: Context;
    /** The states and transitions. */
    definition: StateMachineDefinitionType<State, Context, Event>;
    /** What happened. */
    event: NoInfer<Event>;
};
