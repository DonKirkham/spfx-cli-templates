declare interface INoFrameworkStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
}

declare module 'noFrameworkStrings' {
  const strings: INoFrameworkStrings;
  export = strings;
}
