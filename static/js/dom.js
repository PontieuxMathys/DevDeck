export const byId = (id) => document.getElementById(id);

export function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
}

export function fillSelect(select, values, selected) {
    select.replaceChildren(...values.map((value) => new Option(value, value)));
    if (values.includes(selected))
        select.value = selected;
}
