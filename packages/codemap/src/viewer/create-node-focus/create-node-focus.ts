import type { Core, NodeSingular } from "cytoscape";
import { KIND_LABELS } from "../../constants/kind-labels.constants.js";
import type { GraphNodeKindType } from "../../graph/build-graph/build-graph.type.js";
import { createElement } from "../create-element/create-element.js";

/** Lets a keyboard reach the nodes of the canvas. */
export function createNodeFocus(options: {
    core: Core;
    container: HTMLElement;
    findAddress: (nodeId: string) => string | undefined;
    open: (address: string) => void;
}): void {
    const { core, container, findAddress, open } = options;

    const layer = createElement("div", { class: "node-focus" });
    const buttons = new Map<string, HTMLButtonElement>();

    for (const node of core.nodes()) {
        const button = createElement("button", {
            type: "button",
            tabindex: "-1",
            "aria-pressed": "false",
            "aria-label": `${String(node.data("label"))}, ${
                KIND_LABELS[node.data("kind") as GraphNodeKindType]
            }`,
        });
        button.addEventListener("click", () => {
            activate(node);
        });
        button.addEventListener("keydown", (event) => {
            moveFocus(event, node.id());
        });
        button.addEventListener("focus", () => {
            bringIntoView(node);
        });
        buttons.set(node.id(), button);
        layer.append(button);
    }
    container.append(layer);

    const visibleIds = (): string[] =>
        core
            .nodes()
            .filter((node) => !node.hasClass("hidden"))
            .map((node) => node.id());

    function activate(node: NodeSingular): void {
        const address = node.selected() ? findAddress(node.id()) : undefined;
        if (address === undefined) {
            core.$(":selected").unselect();
            node.select();
        } else {
            open(address);
        }
    }

    function moveFocus(event: KeyboardEvent, from: string): void {
        const ids = visibleIds();
        const at = ids.indexOf(from);
        const target =
            event.key === "ArrowRight" || event.key === "ArrowDown"
                ? ids[Math.min(at + 1, ids.length - 1)]
                : event.key === "ArrowLeft" || event.key === "ArrowUp"
                  ? ids[Math.max(at - 1, 0)]
                  : event.key === "Home"
                    ? ids[0]
                    : event.key === "End"
                      ? ids.at(-1)
                      : undefined;
        if (target !== undefined) {
            event.preventDefault();
            makeTabStop(target);
            buttons.get(target)?.focus({ preventScroll: true });
        }
    }

    /** Puts one button in the Tab order, and takes every other out. */
    function makeTabStop(id: string | undefined): void {
        for (const [other, button] of buttons) {
            button.tabIndex = other === id ? 0 : -1;
        }
    }

    function bringIntoView(node: NodeSingular): void {
        const { x1, x2, y1, y2 } = core.extent();
        const { x, y } = node.position();
        if (x < x1 || x > x2 || y < y1 || y > y2) {
            core.center(node);
        }
    }

    function place(): void {
        for (const node of core.nodes()) {
            const button = buttons.get(node.id());
            if (button === undefined) {
                continue;
            }
            const { x, y } = node.renderedPosition();
            button.hidden = node.hasClass("hidden");
            button.style.left = `${x}px`;
            button.style.top = `${y}px`;
            button.style.width = `${node.renderedWidth()}px`;
            button.style.height = `${node.renderedHeight()}px`;
        }
    }

    function sync(): void {
        const selected = core.$("node:selected").nodes().first();
        for (const [id, button] of buttons) {
            button.setAttribute(
                "aria-pressed",
                String(!selected.empty() && selected.id() === id),
            );
        }
        const stop =
            selected.empty() || selected.hasClass("hidden")
                ? visibleIds()[0]
                : selected.id();
        makeTabStop(stop);
        place();
    }

    core.on("select unselect class", "node", sync);
    core.on("pan zoom resize", place);
    sync();
}
