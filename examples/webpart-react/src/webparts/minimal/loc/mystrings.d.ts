declare interface IMinimalStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
}

declare module 'minimalStrings' {
  const strings: IMinimalStrings;
  export = strings;
}
