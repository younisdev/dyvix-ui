import React from 'react';
import './style.css';
import { highlight } from 'sugar-high';
import { createPortal } from 'react-dom';
import { DyvixCommandMenu } from 'dyvix-ui';

export interface ConfigRule {
  rule: string;
  required?: boolean;
  formats: string[];
  options?: Record<string, string | number>;
  max_val?: number;
  amount_field?: boolean;
}

interface configProps {
  utility: string;
  type:
    | 'select'
    | 'string'
    | 'color'
    | 'config'
    | 'text'
    | 'children'
    | 'boolean'
    | 'static';
  options: [];
  current: any;
  format: 'string' | 'object' | 'number' | 'boolean';
  allowNull: false;
  'config-title': string;
  'config-rules': ConfigRule[];
}

export interface wrapperProps {
  children: React.ReactElement;
  componentConfig: configProps[];
  componentCallback: Function;
  tag: string;
  imports?: string;
  debug?: Boolean;
  configSerializers?: Record<string, (value: any) => string>;
}

export default function Wrapper({
  children,
  componentConfig,
  componentCallback,
  tag,
  imports,
  debug = true,
  configSerializers
}: wrapperProps) {
  const [snippet, setSnippet] = React.useState<string>('');
  const [copied, setCopied] = React.useState<string | null>(null);
  const [activeConfig, setActive] = React.useState('');
  const [currentConfig, setConfig] = React.useState<Record<string, any>>({});
  const [amount, setAmount] = React.useState(3);
  const [showAdd, SetAdd] = React.useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(snippet);
    setCopied(snippet);
    setTimeout(() => setCopied(null), 2000);
  }
  function handleConfigAddition() {
    const currentVal = componentConfig.find(
      (ele) => ele.utility === activeConfig && ele.type === 'config'
    );

    if (!currentVal || !currentVal['config-rules']) return;
    const currentData: Record<string, any> = {
      ...currentConfig,
      amount: currentConfig.amount || amount
    };

    const isvalid: { status: number; message: string | null } = {
      status: 1,
      message: null
    };

    for (const rule of currentVal['config-rules']) {
      if (rule.required) {
        const format = rule.formats;
        const hasMultiple = format.includes('multiple');
        const data = currentData[rule.rule];

        if (hasMultiple) {
          const isMissingEntry =
            !data ||
            data.length < amount ||
            data.some((v: any) => !v || v.toString().trim() === '');

          if (isMissingEntry) {
            isvalid.status = -1;
            isvalid.message = `All ${amount} fields for "${rule.rule}" must be filled.`;
            break;
          }
        } else {
          if (!data || data.toString().trim() === '') {
            isvalid.status = -1;
            isvalid.message = `${rule.rule} is required.`;
            break;
          }
        }
      }
    }

    if (isvalid.status === -1) {
      console.error(isvalid.message);
      return;
    }

    componentCallback((prev: configProps[]) =>
      prev.map((item) =>
        item.utility === activeConfig
          ? { ...item, current: [...item.current, currentData] }
          : item
      )
    );

    setActive('');
  }

  function delconfig(index: number) {
    componentCallback((prev: configProps[]) =>
      prev.map((item) =>
        item.utility === activeConfig
          ? {
              ...item,
              current: item.current.filter((_: any, i: number) => i !== index)
            }
          : item
      )
    );
  }

  React.useEffect(() => {
    let curr = `${imports ? `${imports}\n\n` : ''}<${tag}\n`;
    for (const ele of componentConfig) {
      if (ele.utility === 'children' || ele.type === 'children') continue;
      const val =
        ele.type === 'config'
          ? (configSerializers?.[ele.utility]?.(ele.current) ??
            JSON.stringify(ele.current, null, 2))
          : ele.current;
      const formattedVal =
        ele.format === 'string' ? JSON.stringify(val ?? '') : `{${val}}`;
      if (formattedVal.includes('!/')) continue;
      curr +=
        ele.current || ele.format === 'boolean'
          ? `${ele.utility}=${formattedVal}\n`
          : '';
    }

    const children = componentConfig.find((ele) => ele.utility === 'children');
    curr += children?.current ? `>\n${children.current}\n</${tag}>` : ' />';
    setSnippet(curr);
  }, [componentConfig, configSerializers]);
  return (
    <>
      <div className="dyvix-playground-wrapper">
        <div className="dyvix-hud-overlay">
          {componentConfig.map((ele, i) => {
            let currentInput = null;
            if (ele.type === 'select') {
              currentInput = (
                <select
                  className="playground-select"
                  id={`${ele.utility}-${i}`}
                  value={ele.current}
                  onChange={(e) =>
                    componentCallback((prev: configProps[]) =>
                      prev.map((item) =>
                        item.utility === ele.utility
                          ? { ...item, current: e.target.value }
                          : item
                      )
                    )
                  }
                >
                  {ele.allowNull && <option value={''}>None</option>}
                  {Object.entries(ele.options).map(([key, value]) => (
                    <option key={key} value={value}>
                      {key}
                    </option>
                  ))}
                </select>
              );
            } else if (ele.type === 'color') {
              currentInput = (
                <input
                  type="color"
                  className="playground-color"
                  onChange={(e) =>
                    componentCallback((prev: configProps[]) =>
                      prev.map((item) =>
                        item.utility === ele.utility
                          ? { ...item, current: e.target.value }
                          : item
                      )
                    )
                  }
                  value={ele.current}
                ></input>
              );
            } else if (ele.type === 'text') {
              currentInput = (
                <input
                  type="text"
                  className="playground-text"
                  onChange={(e) =>
                    componentCallback((prev: configProps[]) =>
                      prev.map((item) =>
                        item.utility === ele.utility
                          ? { ...item, current: e.target.value }
                          : item
                      )
                    )
                  }
                  value={ele.current}
                ></input>
              );
            } else if (ele.type === 'boolean') {
              currentInput = (
                <input
                  type="checkbox"
                  className="playground-checkbox"
                  id={`${ele.utility}-${i}`}
                  checked={ele.current}
                  onChange={(e) =>
                    componentCallback((prev: configProps[]) =>
                      prev.map((item) =>
                        item.utility === ele.utility
                          ? { ...item, current: e.target.checked }
                          : item
                      )
                    )
                  }
                />
              );
            } else if (ele.type === 'config') {
              currentInput = (
                <>
                  <button
                    className="playground-config-btn"
                    onClick={() => setActive(ele.utility)}
                  >
                    {ele['config-title']}
                  </button>

                  {activeConfig === ele.utility &&
                    createPortal(
                      <div className="playground-config-container">
                        <div className="playground-item-cont">
                          {ele.current.map((val: any, j: number) => {
                            const previewText = Object.entries(val).map(
                              ([key, value]) => (
                                <span
                                  className="playgound-config-property"
                                  key={key}
                                >
                                  <span className="playgound-property-key">
                                    {key}
                                  </span>
                                  <span className="playgound-property-value">
                                    {Array.isArray(value)
                                      ? value.join(', ')
                                      : String(value)}
                                  </span>
                                </span>
                              )
                            );
                            return (
                              <span key={j} className="playground-item">
                                <span className="playgound-config-index">
                                  {j + 1}
                                </span>
                                <div className="playground-conf-content">
                                  {previewText}
                                </div>
                                <button
                                  className="playground-config-btn"
                                  onClick={() => delconfig(j)}
                                >
                                  X
                                </button>
                              </span>
                            );
                          })}
                        </div>
                        <div className="config-toolbar">
                          <button
                            className="playground-config-btn"
                            onClick={() => setActive('')}
                          >
                            X
                          </button>
                          <button
                            className="playground-config-btn"
                            onClick={() => SetAdd((prev) => !prev)}
                          >
                            +
                          </button>
                        </div>
                        {showAdd && (
                          <div className="playground-add-config">
                            {ele['config-rules'].map((rule) => {
                              const format = rule.formats;
                              const hasMultiple = format.includes('multiple');
                              const hasOptions = rule.options;
                              const isUnique = format.find(
                                (e) => e === 'unique'
                              );
                              const isAmount = ele['config-rules'].find(
                                (ele) => ele.amount_field === true
                              );
                              const type = format.find(
                                (e) =>
                                  e === 'string' ||
                                  e === 'number' ||
                                  e === 'array'
                              );

                              return (
                                <div
                                  key={rule.rule}
                                  className="config-field-group"
                                >
                                  <label>{rule.rule}</label>
                                  {type === 'number' ? (
                                    <div className="dynamic-input-list">
                                      <input
                                        type="number"
                                        placeholder={rule.rule}
                                        max={rule.max_val}
                                        min={1}
                                        className="playground-text"
                                        defaultValue={amount}
                                        onChange={(e) => {
                                          const val = Math.min(
                                            Number(e.target.value),
                                            rule.max_val ?? 100
                                          );
                                          const clamped = Math.max(val, 1);
                                          setAmount(clamped);
                                          setConfig((prev) => {
                                            const updated = {
                                              ...prev,
                                              [rule.rule]: clamped
                                            };

                                            for (const [
                                              key,
                                              val
                                            ] of Object.entries(updated)) {
                                              if (Array.isArray(val)) {
                                                updated[key] = val.slice(
                                                  0,
                                                  clamped
                                                );
                                              }
                                            }

                                            return updated;
                                          });
                                        }}
                                      ></input>
                                    </div>
                                  ) : hasOptions ? (
                                    <div className="dynamic-input-list">
                                      {[
                                        ...Array(
                                          hasMultiple ? Number(amount) : 1
                                        )
                                      ].map((_, index) => (
                                        <select
                                          key={index}
                                          className="playground-select"
                                          onChange={(e) => {
                                            const targetVal = e.target.value;
                                            let currentVal;
                                            setConfig((prev) => {
                                              if (hasMultiple) {
                                                currentVal = prev[rule.rule]
                                                  ? prev[rule.rule]
                                                  : [];
                                                currentVal[index] = targetVal;
                                              } else {
                                                currentVal = targetVal;
                                              }

                                              return {
                                                ...prev,
                                                [rule.rule]: currentVal
                                              };
                                            });
                                          }}
                                        >
                                          <option>None</option>
                                          {Object.entries(hasOptions).map(
                                            ([key, value]) => (
                                              <option key={key} value={value}>
                                                {key}
                                              </option>
                                            )
                                          )}
                                        </select>
                                      ))}
                                    </div>
                                  ) : type === 'string' ? (
                                    <div className="dynamic-input-list">
                                      {[
                                        ...Array(
                                          hasMultiple ? Number(amount) : 1
                                        )
                                      ].map((_, index) => (
                                        <input
                                          key={index}
                                          type="text"
                                          placeholder={`${rule.rule} ${index + 1}`}
                                          className="playground-text"
                                          onChange={(e) => {
                                            const targetVal = e.target.value;
                                            let currentVal;
                                            setConfig((prev) => {
                                              if (hasMultiple) {
                                                currentVal = prev[rule.rule]
                                                  ? prev[rule.rule]
                                                  : [];
                                                currentVal[index] = targetVal;
                                              } else {
                                                currentVal = targetVal;
                                              }
                                              return {
                                                ...prev,
                                                [rule.rule]: currentVal
                                              };
                                            });
                                          }}
                                        />
                                      ))}
                                    </div>
                                  ) : (
                                    <></>
                                  )}
                                </div>
                              );
                            })}
                            <button
                              className="playground-config-btn addbtn"
                              onClick={() => handleConfigAddition()}
                            >
                              Add
                            </button>
                          </div>
                        )}
                      </div>,
                      document.querySelector(
                        '.dyvix-playground-wrapper'
                      ) as Element
                    )}
                </>
              );
            }
            if (currentInput) {
              return (
                <div key={ele.utility} className="dyvix-hud-item">
                  <label htmlFor={`${ele.utility}-${i}`}>{ele.utility}</label>
                  {React.cloneElement(currentInput)}
                </div>
              );
            }

            return null;
          })}
        </div>
        {showAdd && (
          <DyvixCommandMenu
            style={{ zIndex: 10000, top: '0.5rem', left: '0.5rem' }}
          />
        )}
        <div className="dyvix-render-zone">
          <span className="dyvix-render-message">Live Preview</span>
          {React.cloneElement(children, {
            ...componentConfig.reduce(
              (acc, curr) =>
                curr.type === 'static'
                  ? acc
                  : {
                      ...acc,
                      [curr.utility]: curr.current
                    },
              {}
            )
          })}
        </div>

        <div className="dyvix-preview-snippet">
          <button onClick={handleCopy} className="dyvix-preview-button">
            {copied ? 'Copied' : 'Copy'}
          </button>
          <pre>
            <code dangerouslySetInnerHTML={{ __html: highlight(snippet) }} />
          </pre>
        </div>
      </div>
    </>
  );
}
