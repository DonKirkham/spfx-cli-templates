declare interface INoFrameworkStrings {
  Title: string;
}

declare module 'noFrameworkStrings' {
  const strings: INoFrameworkStrings;
  export = strings;
}
