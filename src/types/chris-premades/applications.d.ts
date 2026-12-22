type DialogButtonPreset = 'yesNo' | 'okCancel' | 'ok' | 'cancel';

interface DialogFieldOptions {
  image?: string;
  tooltip?: string;
  reference?: string;
  isChecked?: boolean;
  minAmount?: number;
  maxAmount?: number;
  currentAmount?: number;
  weight?: number;
  currentValue?: string | number | string[];
  value?: string | number | string[];
  options?: { label: string; value: string }[] | string[];
  type?: string;
}

interface DialogField {
  label: string;
  name: string;
  options?: DialogFieldOptions;
}

interface DialogInputGroupOptions {
  displayAsRows?: boolean;
  radioName?: string;
  totalMax?: number;
}

type DialogInputType =
  | 'button'
  | 'checkbox'
  | 'radio'
  | 'selectAmount'
  | 'selectMany'
  | 'selectOption'
  | 'text'
  | 'number'
  | 'filePicker';

type DialogInputRow =
  | [type: DialogInputType, fields: DialogField[]]
  | [
      type: DialogInputType,
      fields: DialogField[],
      options: DialogInputGroupOptions,
    ];

interface DialogConfig {
  id?: string;
  width?: number | 'auto';
  height?: number | 'auto';
}

type DialogOptionsTuple = [
  title?: string,
  content?: string,
  inputs?: DialogInputRow[],
  buttons?: DialogButtonPreset | string,
  config?: DialogConfig,
];

type DialogResult = Record<string, unknown> & {
  buttons?: boolean | string;
};

export class DialogApp {
  constructor(options?: DialogOptionsTuple);

  static dialog(...options: DialogOptionsTuple): Promise<DialogResult | null>;
}
