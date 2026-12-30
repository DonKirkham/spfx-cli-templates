declare interface IMinimalStrings {
  Title: string;
}

declare module 'minimalStrings' {
  const strings: IMinimalStrings;
  export = strings;
}
