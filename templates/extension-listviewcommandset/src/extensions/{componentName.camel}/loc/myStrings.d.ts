declare interface I<%= componentName.pascal %>Strings {
  Command1: string;
  Command2: string;
}

declare module '<%= componentName.camel %>Strings' {
  const strings: I<%= componentName.pascal %>Strings;
  export = strings;
}
