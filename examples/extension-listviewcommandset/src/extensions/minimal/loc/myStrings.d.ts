declare interface IMinimalStrings {
  Command1: string;
  Command2: string;
}

declare module 'minimalStrings' {
  const strings: IMinimalStrings;
  export = strings;
}
