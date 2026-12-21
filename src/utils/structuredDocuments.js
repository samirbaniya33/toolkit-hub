import { parseDocument, stringify as stringifyYaml } from 'yaml';
import { parseDocumentXml } from './officeDocuments';

export { stringifyYaml };

export function yamlToJson(source) {
  const yaml = parseDocument(source, { stringKeys: true, uniqueKeys: true });
  if (yaml.errors.length) throw new Error(yaml.errors[0].message);
  const value = yaml.toJS({ maxAliasCount: 50 });
  const ancestors = new Set();

  function validate(node) {
    if (typeof node === 'number' && !Number.isFinite(node)) throw new Error('JSON requires finite numbers.');
    if (node === null || typeof node !== 'object') return;
    if (ancestors.has(node)) throw new Error('JSON cannot represent circular YAML aliases.');
    ancestors.add(node);
    Object.values(node).forEach(validate);
    ancestors.delete(node);
  }

  validate(value);
  return JSON.stringify(value, null, 2);
}

function encodeXmlElement(element) {
  return {
    type: 'element',
    name: element.nodeName,
    namespace: element.namespaceURI,
    attributes: Array.from(element.attributes).map(({ name, namespaceURI, value }) => ({ name, namespace: namespaceURI, value })),
    children: Array.from(element.childNodes).flatMap((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) return [encodeXmlElement(node)];
      const type = { 3: 'text', 4: 'cdata', 7: 'instruction', 8: 'comment' }[node.nodeType];
      if (!type) return [];
      return [{ type, ...(type === 'instruction' ? { name: node.target } : {}), value: node.nodeValue }];
    }),
  };
}

export function xmlToJson(source) {
  return JSON.stringify({ xml: encodeXmlElement(parseDocumentXml(source).documentElement) }, null, 2);
}

function restoreXmlElement(doc, node) {
  const element = doc.createElementNS(node.namespace ?? null, node.name);
  for (const attribute of node.attributes) element.setAttributeNS(attribute.namespace ?? null, attribute.name, attribute.value);
  for (const child of node.children) {
    const factories = {
      element: () => restoreXmlElement(doc, child),
      text: () => doc.createTextNode(child.value),
      cdata: () => doc.createCDATASection(child.value),
      comment: () => doc.createComment(child.value),
      instruction: () => doc.createProcessingInstruction(child.name, child.value),
    };
    if (!Object.hasOwn(factories, child.type)) throw new Error('Invalid XML node in the JSON input.');
    element.append(factories[child.type]());
  }
  return element;
}

function appendJsonValue(doc, element, value) {
  if (value == null) return;
  if (Array.isArray(value)) {
    for (const child of value) {
      const item = doc.createElement('item');
      appendJsonValue(doc, item, child);
      element.append(item);
    }
  } else if (typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const usableName = /^[A-Za-z_][\w.-]*$/.test(key) && !/^xml/i.test(key);
      const item = doc.createElement(usableName ? key : 'entry');
      if (!usableName) item.setAttribute('key', key);
      appendJsonValue(doc, item, child);
      element.append(item);
    }
  } else {
    element.textContent = String(value);
  }
}

export function jsonToXml(value) {
  const doc = document.implementation.createDocument(null, null);
  if (value?.xml?.type === 'element' && Array.isArray(value.xml.attributes) && Array.isArray(value.xml.children)
    && Object.keys(value).length === 1) {
    doc.append(restoreXmlElement(doc, value.xml));
  } else {
    const root = doc.createElement('root');
    appendJsonValue(doc, root, value);
    doc.append(root);
  }
  const xml = new XMLSerializer().serializeToString(doc);
  parseDocumentXml(xml);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${xml}`;
}
