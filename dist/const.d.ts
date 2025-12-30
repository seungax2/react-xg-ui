export declare const convertViewPointPx: (px: number, width: number, type?: "web" | "mobile") => number;
export declare const useWindowSize: () => number[];
export declare const getRenderCols: (headers: object[]) => (number | boolean | (() => IterableIterator<boolean>) | (() => {
    copyWithin: boolean;
    entries: boolean;
    fill: boolean;
    find: boolean;
    findIndex: boolean;
    keys: boolean;
    values: boolean;
}) | (() => string) | (() => string) | (() => boolean | undefined) | ((...items: boolean[]) => number) | {
    (...items: ConcatArray<boolean>[]): boolean[];
    (...items: (boolean | ConcatArray<boolean>)[]): boolean[];
} | ((separator?: string | undefined) => string) | (() => boolean[]) | (() => boolean | undefined) | ((start?: number | undefined, end?: number | undefined) => boolean[]) | ((compareFn?: ((a: boolean, b: boolean) => number) | undefined) => boolean[]) | {
    (start: number, deleteCount?: number | undefined): boolean[];
    (start: number, deleteCount: number, ...items: boolean[]): boolean[];
} | ((...items: boolean[]) => number) | ((searchElement: boolean, fromIndex?: number | undefined) => number) | ((searchElement: boolean, fromIndex?: number | undefined) => number) | {
    <S extends boolean>(predicate: (value: boolean, index: number, array: boolean[]) => value is S, thisArg?: any): this is S[];
    (predicate: (value: boolean, index: number, array: boolean[]) => unknown, thisArg?: any): boolean;
} | ((predicate: (value: boolean, index: number, array: boolean[]) => unknown, thisArg?: any) => boolean) | ((callbackfn: (value: boolean, index: number, array: boolean[]) => void, thisArg?: any) => void) | (<U>(callbackfn: (value: boolean, index: number, array: boolean[]) => U, thisArg?: any) => U[]) | {
    <S_1 extends boolean>(predicate: (value: boolean, index: number, array: boolean[]) => value is S_1, thisArg?: any): S_1[];
    (predicate: (value: boolean, index: number, array: boolean[]) => unknown, thisArg?: any): boolean[];
} | {
    (callbackfn: (previousValue: boolean, currentValue: boolean, currentIndex: number, array: boolean[]) => boolean): boolean;
    (callbackfn: (previousValue: boolean, currentValue: boolean, currentIndex: number, array: boolean[]) => boolean, initialValue: boolean): boolean;
    <U_1>(callbackfn: (previousValue: U_1, currentValue: boolean, currentIndex: number, array: boolean[]) => U_1, initialValue: U_1): U_1;
} | {
    (callbackfn: (previousValue: boolean, currentValue: boolean, currentIndex: number, array: boolean[]) => boolean): boolean;
    (callbackfn: (previousValue: boolean, currentValue: boolean, currentIndex: number, array: boolean[]) => boolean, initialValue: boolean): boolean;
    <U_2>(callbackfn: (previousValue: U_2, currentValue: boolean, currentIndex: number, array: boolean[]) => U_2, initialValue: U_2): U_2;
} | {
    <S_2 extends boolean>(predicate: (this: void, value: boolean, index: number, obj: boolean[]) => value is S_2, thisArg?: any): S_2 | undefined;
    (predicate: (value: boolean, index: number, obj: boolean[]) => unknown, thisArg?: any): boolean | undefined;
} | ((predicate: (value: boolean, index: number, obj: boolean[]) => unknown, thisArg?: any) => number) | ((value: boolean, start?: number | undefined, end?: number | undefined) => boolean[]) | ((target: number, start: number, end?: number | undefined) => boolean[]) | (() => IterableIterator<[number, boolean]>) | (() => IterableIterator<number>) | (() => IterableIterator<boolean>) | ((searchElement: boolean, fromIndex?: number | undefined) => boolean) | (<U_3, This = undefined>(callback: (this: This, value: boolean, index: number, array: boolean[]) => U_3 | readonly U_3[], thisArg?: This | undefined) => U_3[]) | (<A, D extends number = 1>(this: A, depth?: D | undefined) => FlatArray<A, D>[]) | ((index: number) => boolean | undefined))[];
