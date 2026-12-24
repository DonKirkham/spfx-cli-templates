declare interface I<%= componentName.pascal %>WebPartStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
}

declare module '<%= componentName.pascal %>WebPartStrings' {
  const strings: I<%= componentName.pascal %>WebPartStrings;
  export = strings;
}
