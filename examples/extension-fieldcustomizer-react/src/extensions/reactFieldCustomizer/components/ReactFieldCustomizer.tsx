import { Log } from '@microsoft/sp-core-library';
import { override } from '@microsoft/decorators';
import * as React from 'react';

import styles from './ReactFieldCustomizer.module.scss';

export interface IReactFieldCustomizerProps {
  text: string;
}

const LOG_SOURCE: string = 'ReactFieldCustomizer';

export default class ReactFieldCustomizer extends React.Component<IReactFieldCustomizerProps, {}> {
  @override
  public componentDidMount(): void {
    Log.info(LOG_SOURCE, 'React Element: ReactFieldCustomizer mounted');
  }

  @override
  public componentWillUnmount(): void {
    Log.info(LOG_SOURCE, 'React Element: ReactFieldCustomizer unmounted');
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
