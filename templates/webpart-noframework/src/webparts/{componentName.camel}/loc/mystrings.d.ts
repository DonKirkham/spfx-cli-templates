declare interface I<%= componentName.pascal %>Strings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
}

declare module '<%= componentName.camel %>Strings' {
  const strings: I<%= componentName.pascal %>Strings;
  export = strings;
}
