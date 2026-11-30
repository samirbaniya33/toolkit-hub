import { useEffect, useMemo, useState } from 'react';
import FinanceMiniChart from './FinanceMiniChart';

const SCENARIO_PRESETS = [
  {
    label: 'Starter',
    description: 'Lower input values for a quick baseline run.',
    amountFactor: 0.65,
    durationFactor: 0.75,
    rateFactor: 0.9,
    percentFactor: 0.85,
    ageShift: -5,
  },
  {
    label: 'Balanced',
    description: 'Mid-range example values close to common defaults.',
    amountFactor: 1,
    durationFactor: 1,
    rateFactor: 1,
    percentFactor: 1,
    ageShift: 0,
  },
  {
    label: 'Stretch',
    description: 'Higher input values to test larger projections.',
    amountFactor: 1.6,
    durationFactor: 1.35,
    rateFactor: 1.15,
    percentFactor: 1.2,
    ageShift: 5,
  },
];

const parseNumber = (valueText) => {
  if (!valueText) return null;
  const normalized = valueText.replace(/,/g, '').replace(/\s+/g, ' ');
  const match = normalized.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const number = Number(match[0]);
  return Number.isFinite(number) ? number : null;
};

const sanitizeLabel = (text, index) => {
  const cleaned = (text || '')
    .replace(/[\n\r\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || `Metric ${index + 1}`;
};

const isVisible = (node) => Boolean(node) && (node.offsetParent !== null || node.getClientRects().length > 0);

const extractMetricLabel = (node, index) => {
  const parentCard = node.closest('[class*="result"], [class*="summary"], [class*="card"], [class*="item"]');
  if (parentCard) {
    const labelEl = parentCard.querySelector('[class*="label"], .label, .title, h4, h3, strong');
    if (labelEl && labelEl !== node) {
      return sanitizeLabel(labelEl.textContent, index);
    }
  }

  const prevText = node.previousElementSibling?.textContent;
  if (prevText) {
    return sanitizeLabel(prevText, index);
  }

  return `Metric ${index + 1}`;
};

const hasNativeFinanceChart = (root) => {
  if (!root) return false;
  const nativeCharts = Array.from(
    root.querySelectorAll('.growth-chart, .waterfall-chart, .chart, canvas, svg, .finance-mini-chart')
  ).filter((el) => !el.closest('.auto-finance-fallback'));
  return nativeCharts.length > 0;
};

const hasNativeQuickExamples = (root) => {
  if (!root) return false;
  return Boolean(
    root.querySelector('.quick-examples .example-button, .quick-examples button, .examples-grid .example-button')
  );
};

const collectMetrics = (root) => {
  if (!root) return [];

  const valueNodes = Array.from(
    root.querySelectorAll(
      '.result-value, .result-amount, .result-number, .value, [class*="result"] [class*="value"], [class*="summary"] [class*="value"]'
    )
  ).filter((el) => !el.closest('.auto-finance-fallback'));

  const items = [];
  const seenLabels = new Set();

  valueNodes.forEach((node, index) => {
    const rawText = (node.textContent || '').trim();
    const numericValue = parseNumber(rawText);

    if (numericValue === null || Math.abs(numericValue) === 0) return;

    const label = extractMetricLabel(node, index);
    if (seenLabels.has(label)) return;

    seenLabels.add(label);
    items.push({
      label,
      value: Math.abs(numericValue),
      displayValue: rawText,
    });
  });

  return items.slice(0, 6);
};

const getInputLabel = (element, index) => {
  const explicitLabel =
    element.closest('.input-group')?.querySelector('label')?.textContent ||
    element.closest('.input-row')?.querySelector('label')?.textContent ||
    element.getAttribute('aria-label') ||
    element.getAttribute('name') ||
    element.getAttribute('placeholder');

  return sanitizeLabel(explicitLabel, index);
};

const collectFields = (root) => {
  if (!root) return [];

  return Array.from(root.querySelectorAll('input, select'))
    .filter((element) => {
      if (!isVisible(element) || element.disabled || element.closest('.auto-finance-fallback')) return false;
      if (element.tagName === 'INPUT') {
        const type = (element.type || 'text').toLowerCase();
        if (['hidden', 'file', 'checkbox', 'radio', 'button', 'submit'].includes(type)) return false;
      }
      return true;
    })
    .map((element, index) => {
      const options =
        element.tagName === 'SELECT'
          ? Array.from(element.options)
            .map((option) => option.value)
            .filter((value) => value !== '')
          : [];

      return {
        element,
        tagName: element.tagName.toLowerCase(),
        type: (element.type || 'text').toLowerCase(),
        label: getInputLabel(element, index),
        currentValue: element.value,
        placeholder: element.getAttribute('placeholder') || '',
        min: parseNumber(element.getAttribute('min') || ''),
        max: parseNumber(element.getAttribute('max') || ''),
        step: parseNumber(element.getAttribute('step') || ''),
        options,
      };
    });
};

const inferBaseNumericValue = (field) => {
  const current = parseNumber(field.currentValue);
  if (current !== null && current > 0) return current;

  const placeholder = parseNumber(field.placeholder);
  if (placeholder !== null && placeholder > 0) return placeholder;

  const label = field.label.toLowerCase();

  if (/(age|retire)/.test(label)) return 35;
  if (/(rate|return|interest|cagr|yield|inflation|growth)/.test(label)) return 8;
  if (/(percent|allocation|margin|tax|down payment|annuity)/.test(label)) return 25;
  if (/(year|tenure|term|duration|period)/.test(label)) return 10;
  if (/month/.test(label)) return 24;
  if (/(salary|income|investment|loan|price|cost|premium|deposit|rent|corpus|amount|value|expense|target|emi)/.test(label)) {
    return 100000;
  }

  return 10;
};

const clampAndFormat = (value, field) => {
  let nextValue = value;

  if (field.min !== null) nextValue = Math.max(nextValue, field.min);
  if (field.max !== null) nextValue = Math.min(nextValue, field.max);

  const step = field.step;
  if (step && step > 0) {
    const decimals = (step.toString().split('.')[1] || '').length;
    nextValue = Number(nextValue.toFixed(Math.min(decimals, 2)));
  } else if (Number.isInteger(nextValue)) {
    nextValue = Math.round(nextValue);
  } else {
    nextValue = Number(nextValue.toFixed(2));
  }

  return `${nextValue}`;
};

const getScenarioValue = (field, presetIndex) => {
  if (field.tagName === 'select') {
    if (field.currentValue) return field.currentValue;
    return field.options[Math.min(presetIndex, field.options.length - 1)] || '';
  }

  const baseValue = inferBaseNumericValue(field);
  const label = field.label.toLowerCase();
  const preset = SCENARIO_PRESETS[presetIndex];

  let candidate = baseValue;
  if (/(age|retire)/.test(label)) {
    candidate += preset.ageShift;
  } else if (/(rate|return|interest|cagr|yield|inflation|growth)/.test(label)) {
    candidate *= preset.rateFactor;
  } else if (/(percent|allocation|margin|tax|down payment|annuity)/.test(label)) {
    candidate *= preset.percentFactor;
  } else if (/(year|tenure|term|duration|period|month)/.test(label)) {
    candidate *= preset.durationFactor;
  } else {
    candidate *= preset.amountFactor;
  }

  if (candidate <= 0) candidate = baseValue || 1;
  return clampAndFormat(candidate, field);
};

const applyElementValue = (element, nextValue) => {
  const prototype = element.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');

  if (descriptor?.set) {
    descriptor.set.call(element, nextValue);
  } else {
    element.value = nextValue;
  }

  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
};

const clickPrimaryAction = (root) => {
  const actionButton = Array.from(root.querySelectorAll('button')).find((button) => {
    if (!isVisible(button) || button.closest('.auto-finance-fallback')) return false;
    const text = (button.textContent || '').trim().toLowerCase();
    if (!text) return false;
    return /calculate|estimate|compute|analyze|check|show results|generate/.test(text);
  });

  if (actionButton) actionButton.click();
};

const buildScenarios = (fields) => {
  if (!fields.length) return [];

  return SCENARIO_PRESETS.map((preset, presetIndex) => ({
    label: preset.label,
    description: preset.description,
    values: fields
      .map((field) => {
        const value = getScenarioValue(field, presetIndex);
        return value !== '' ? { element: field.element, value } : null;
      })
      .filter(Boolean),
  })).filter((scenario) => scenario.values.length > 0);
};

const FinanceFallbackChart = ({ enabled, selectedConversion }) => {
  const [hasNativeChart, setHasNativeChart] = useState(false);
  const [hasQuickExamples, setHasQuickExamples] = useState(false);
  const [metrics, setMetrics] = useState([]);
  const [fields, setFields] = useState([]);

  useEffect(() => {
    if (!enabled) {
      setHasNativeChart(false);
      setHasQuickExamples(false);
      setMetrics([]);
      setFields([]);
      return undefined;
    }

    const root = document.querySelector('.converter-card');
    if (!root) return undefined;

    const refresh = () => {
      setHasNativeChart(hasNativeFinanceChart(root));
      setHasQuickExamples(hasNativeQuickExamples(root));
      setMetrics(collectMetrics(root));
      setFields(collectFields(root));
    };

    refresh();

    const observer = new MutationObserver(refresh);
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });

    return () => observer.disconnect();
  }, [enabled, selectedConversion]);

  const scenarios = useMemo(() => buildScenarios(fields), [fields]);

  const handleScenarioClick = (scenario) => {
    const root = document.querySelector('.converter-card');
    if (!root) return;

    scenario.values.forEach(({ element, value }) => {
      applyElementValue(element, value);
    });

    window.requestAnimationFrame(() => clickPrimaryAction(root));
  };

  const showChart = !hasNativeChart && metrics.length > 1;
  const showEmptyState = !hasNativeChart && metrics.length <= 1;
  const showSuggestions = !hasQuickExamples && scenarios.length > 0;

  if (!enabled || (!showChart && !showEmptyState && !showSuggestions)) return null;

  return (
    <div className="auto-finance-fallback">
      {/* showChart && <FinanceMiniChart title="Result Snapshot" items={metrics} /> */}

      {showEmptyState && (
        <div className="auto-finance-empty-state">
          <h3 className="auto-finance-empty-state-title">Run a calculation to see the chart</h3>
          <p className="auto-finance-empty-state-copy">
            This calculator does not have a custom graph yet. Enter values or use a quick example below.
          </p>
        </div>
      )}

      {showSuggestions && (
        <div className="auto-finance-suggestions">
          <div className="auto-finance-suggestions-header">
            <h3>Quick examples</h3>
            <p>Fill the form with usable sample values and run the calculator immediately.</p>
          </div>
          <div className="auto-finance-suggestions-grid">
            {scenarios.map((scenario) => (
              <button
                key={scenario.label}
                type="button"
                className="auto-finance-suggestion-button"
                onClick={() => handleScenarioClick(scenario)}
              >
                <span className="auto-finance-suggestion-title">{scenario.label}</span>
                <span className="auto-finance-suggestion-copy">{scenario.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* showChart && (
        <p className="auto-finance-fallback-hint">
          Graph auto-updates from the calculated values shown above.
        </p>
      ) */}
    </div>
  );
};

export default FinanceFallbackChart;
