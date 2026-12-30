declare interface IKnockoutStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
}

declare module 'knockoutStrings' {
  const strings: IKnockoutStrings;
  export = strings;
}
