export declare const getParsed: (_fromValue: string | number, _toValue: string | number) => number[];
export declare const fillSlider: (el: HTMLInputElement, rangeDistance: number, fromPosition: number, toPosition: number) => void;
export declare const getTimes: (locale: "ko" | "en", minUnit?: number) => {
    [key: string]: any;
    name: string;
    value: any;
}[];
export declare const convertValue: (value: number, step: number, max: number, min: number) => number;
export declare const alignIndex: (el: HTMLInputElement, from: number, to: number, min: number, fromDisabled: boolean | undefined, toDisabled: boolean | undefined) => void;
