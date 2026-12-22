import { KIND_LABELS } from "../../constants/kind-labels.constants.js";
import type {
    DetailsFieldType,
    DetailsType,
} from "../create-details/create-details.type.js";
import { createElement } from "../create-element/create-element.js";
import type { UseType } from "../list-uses/list-uses.type.js";
import { openModal } from "../open-modal/open-modal.js";
import type { ModalType } from "../open-modal/open-modal.type.js";
import { renderFieldsDialog } from "../render-fields-dialog/render-fields-dialog.js";
import { renderStaleDialog } from "../render-stale-dialog/render-stale-dialog.js";
import { renderUsesDialog } from "../render-uses-dialog/render-uses-dialog.js";

/** More than this many are in a dialog, so the sidebar stays short. */
const MAXIMUM_SHOWN_FIELDS = 6;
const MAXIMUM_SHOWN_USES = 8;

/** Builds the right sidebar's content for one node. */
export function renderDetails(
    details: DetailsType,
    options: {
        insideAddress?: string | undefined;
        findNodeAddress: (nodeId: string) => string | undefined;
    },
): HTMLElement {
    const { insideAddress, findNodeAddress } = options;
    const { fields, output } = details;
    return createElement(
        "article",
        { class: "details" },
        createElement("h2", {}, details.title),
        createElement(
            "p",
            { class: "quiet" },
            createElement("span", { class: "chip" }, details.kind),
            ...(details.location === undefined ? [] : [details.location]),
        ),
        ...renderNotice(details),
        ...(details.summary === undefined
            ? []
            : [createElement("p", {}, details.summary)]),
        ...(insideAddress === undefined
            ? []
            : [
                  createElement(
                      "a",
                      { class: "button", href: insideAddress },
                      "Go inside",
                  ),
              ]),
        ...renderSection("Address", renderCode(details.address)),
        ...renderSection("Type", renderCode(details.type)),
        ...renderSection(
            fields.heading,
            fields.items.length === 0
                ? []
                : [
                      renderFields(fields.items.slice(0, MAXIMUM_SHOWN_FIELDS)),
                      ...(fields.items.length > MAXIMUM_SHOWN_FIELDS ||
                      details.generics.length > 0
                          ? [
                                createDialogButton("Show the full table", () =>
                                    renderFieldsDialog(details),
                                ),
                            ]
                          : []),
                  ],
        ),
        ...renderSection("Returns", [
            ...renderCode(output?.type),
            ...(output?.text === undefined
                ? []
                : [createElement("p", {}, output.text)]),
        ]),
        ...renderSection(
            "Rules",
            renderList(details.rules.map((rule) => [rule])),
        ),
        ...renderSection("Uses", renderUses(details.uses, findNodeAddress)),
        ...renderSection(
            "Used by",
            details.usedBy.length === 0
                ? []
                : [
                      ...renderUses(
                          details.usedBy.slice(0, MAXIMUM_SHOWN_USES),
                          findNodeAddress,
                      ),
                      createDialogButton(
                          `Show all ${details.usedBy.length} with summaries`,
                          () => renderUsesDialog(details, findNodeAddress),
                      ),
                  ],
        ),
    );
}

/** A button that opens a dialog. */
function createDialogButton(
    text: string,
    render: () => ModalType,
): HTMLElement {
    const button = createElement(
        "button",
        { type: "button", class: "quiet-button", "aria-haspopup": "dialog" },
        text,
    );

    button.addEventListener("click", () => {
        openModal(render());
    });

    return button;
}

function renderNotice({ notice, stale }: DetailsType): HTMLElement[] {
    return notice.length === 0
        ? []
        : [
              createElement(
                  "div",
                  { class: "attention", role: "note" },
                  ...notice.map((reason) => createElement("p", {}, reason)),
                  ...(stale === undefined
                      ? []
                      : [
                            createDialogButton("Why is it stale?", () =>
                                renderStaleDialog(stale),
                            ),
                        ]),
              ),
          ];
}

function renderSection(
    heading: string,
    content: readonly HTMLElement[],
): HTMLElement[] {
    return content.length === 0
        ? []
        : [
              createElement(
                  "section",
                  {},
                  createElement("h3", {}, heading),
                  ...content,
              ),
          ];
}

function renderCode(text: string | undefined): HTMLElement[] {
    return text === undefined ? [] : [createElement("code", {}, text)];
}

function renderFields(fields: readonly DetailsFieldType[]): HTMLElement {
    return createElement(
        "table",
        {},
        createElement(
            "tbody",
            {},
            ...fields.map(({ name, type, optional, text }) =>
                createElement(
                    "tr",
                    {},
                    createElement(
                        "th",
                        { scope: "row" },
                        name,
                        ...(optional === true
                            ? [
                                  " ",
                                  createElement(
                                      "span",
                                      { class: "quiet" },
                                      "optional",
                                  ),
                              ]
                            : []),
                    ),
                    createElement(
                        "td",
                        {},
                        ...renderCode(type),
                        ...(text === undefined
                            ? []
                            : [createElement("p", {}, text)]),
                    ),
                ),
            ),
        ),
    );
}

function renderUses(
    uses: readonly UseType[],
    findNodeAddress: (nodeId: string) => string | undefined,
): HTMLElement[] {
    return renderList(
        uses.map(({ id, kind, label }) => {
            const address = findNodeAddress(id);
            return [
                address === undefined
                    ? label
                    : createElement("a", { href: address }, label),
                " ",
                createElement("span", { class: "quiet" }, KIND_LABELS[kind]),
            ];
        }),
    );
}

function renderList(
    items: ReadonlyArray<ReadonlyArray<Node | string>>,
): HTMLElement[] {
    return items.length === 0
        ? []
        : [
              createElement(
                  "ul",
                  {},
                  ...items.map((item) => createElement("li", {}, ...item)),
              ),
          ];
}
