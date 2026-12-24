declare interface I<%= componentName.pascal %>AdaptiveCardExtensionStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
  TitleFieldLabel: string;
  IconPropertyFieldLabel: string;
  Title: string;
  SubTitle: string;
  Description: string;
  PrimaryText: string;
  QuickViewButton: string;
}

declare module '<%= componentName.pascal %>AdaptiveCardExtensionStrings' {
  const strings: I<%= componentName.pascal %>AdaptiveCardExtensionStrings;
  export = strings;
}
