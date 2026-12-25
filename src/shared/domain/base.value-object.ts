export abstract class BaseValueObject<TProps extends Record<string, unknown>> {
  protected readonly props: Readonly<TProps>;

  protected constructor(props: TProps) {
    this.props = Object.freeze({ ...props });
  }

  equals(other?: BaseValueObject<TProps>): boolean {
    if (!other || this.constructor !== other.constructor) {
      return false;
    }

    const keys = Object.keys(this.props);
    const otherKeys = Object.keys(other.props);
    if (keys.length !== otherKeys.length) {
      return false;
    }

    return keys.every((key) => Object.is(this.props[key], other.props[key]));
  }
}
