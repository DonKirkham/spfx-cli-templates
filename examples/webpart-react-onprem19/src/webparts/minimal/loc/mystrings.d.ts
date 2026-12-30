declare interface IMinimalWebPartStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
}

declare module 'MinimalWebPartStrings' {
  const strings: IMinimalWebPartStrings;
  export = strings;
}
