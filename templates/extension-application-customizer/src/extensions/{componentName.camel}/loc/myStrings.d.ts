declare interface I<%= componentName.pascal %>Strings {
  Title: string;
}

declare module '<%= componentName.camel %>Strings' {
  const strings: I<%= componentName.pascal %>Strings;
  export = strings;
}
