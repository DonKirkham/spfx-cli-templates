import { Log } from '@microsoft/sp-core-library';
import { override } from '@microsoft/decorators';
import * as React from 'react';

import styles from './<%= componentName.pascal %>.module.scss';

export interface I<%= componentName.pascal %>Props {
  text: string;
}

const LOG_SOURCE: string = '<%= componentName.pascal %>';

export default class <%= componentName.pascal %> extends React.Component<I<%= componentName.pascal %>Props, {}> {
  @override
  public componentDidMount(): void {
    Log.info(LOG_SOURCE, 'React Element: <%= componentName.pascal %> mounted');
  }

  @override
  public componentWillUnmount(): void {
    Log.info(LOG_SOURCE, 'React Element: <%= componentName.pascal %> unmounted');
  }

  @override
  public render(): React.ReactElement<{}> {
    return (
      <div className={styles.cell}>
        { this.props.text }
      </div>
    );
  }
}
